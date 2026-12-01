import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-arrows-to-homes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
const E = [1, 1, 3, 3, 3]; // the example function: 1->1, 2->1, 3->3, 4->3, 5->3
const CX = 560;
const CY = 470;
const RR = 225;
const GREEN = C.primary;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;

// ---------- the arrow diagram ----------

const layout = (n: number, cx: number, cy: number, R: number): Pt[] => {
  if (n === 2) return [[cx - R, cy], [cx + R, cy]];
  if (n === 4) return range(4).map((k) => { const a = ((-135 + 90 * k) * Math.PI) / 180; return [cx + R * Math.cos(a), cy + R * Math.sin(a)] as Pt; });
  return range(5).map((k) => { const a = ((-90 + 72 * k) * Math.PI) / 180; return [cx + R * Math.cos(a), cy + R * Math.sin(a)] as Pt; });
};

type Dot = { k: number; t: number; color?: string };
type DiagramProps = {
  fn: number[]; // fn[k-1] = f(k)
  cx?: number; cy?: number; R?: number; s?: number;
  arrow?: number[]; // arrow draw progress per node (default 1)
  home?: number[]; // green-ness per node (default: 1 where f(k)=k, scaled by its arrow)
  glow?: number[]; // amber glow per arrow
  dots?: Dot[];
  names?: string[]; // node labels (default 1..n, '' hides)
  houses?: boolean;
  crowns?: number[]; // node numbers (1-based)
  nodeO?: number[]; // node opacity
  o?: number;
  tipGlow?: number;
};

const Diagram: React.FC<DiagramProps> = ({ fn, cx = CX, cy = CY, R = RR, s = 1, arrow, home, glow, dots = [], names, houses, crowns = [], nodeO, o = 1, tipGlow = 0 }) => {
  const n = fn.length;
  const P = layout(n, cx, cy, R);
  const nr = 48 * s;
  const lr = 36 * s;
  const sw = 7 * Math.max(s, 0.3);
  const hs = 26 * Math.max(s, 0.3);
  const geo = P.map((p, i) => {
    const j = fn[i] - 1;
    if (j === i) {
      const ux = (p[0] - cx) / (Math.hypot(p[0] - cx, p[1] - cy) || 1);
      const uy = (p[1] - cy) / (Math.hypot(p[0] - cx, p[1] - cy) || 1);
      const th = Math.atan2(uy, ux);
      const L: Pt = [p[0] + ux * (nr + lr * 0.8), p[1] + uy * (nr + lr * 0.8)];
      const d = 0.9;
      const a0 = th + Math.PI + d;
      const a1 = th + Math.PI - d + 2 * Math.PI;
      const q = (a: number): Pt => [L[0] + lr * Math.cos(a), L[1] + lr * Math.sin(a)];
      const s0 = q(a0);
      const e1 = q(a1);
      const dir: Pt = [-Math.sin(a1), Math.cos(a1)];
      return {
        loop: true, th, path: `M ${s0[0]} ${s0[1]} A ${lr} ${lr} 0 1 1 ${e1[0]} ${e1[1]}`,
        head: { base: e1, dir }, at: (t: number): Pt => q(a0 + t * (a1 - a0)),
      };
    }
    const A = p;
    const B = P[j];
    const dx = B[0] - A[0];
    const dy = B[1] - A[1];
    const len = Math.hypot(dx, dy);
    const ctrl: Pt = [(A[0] + B[0]) / 2 - (dy / len) * len * 0.16, (A[1] + B[1]) / 2 + (dx / len) * len * 0.16];
    const d1: Pt = [ctrl[0] - A[0], ctrl[1] - A[1]];
    const l1 = Math.hypot(d1[0], d1[1]);
    const d2: Pt = [B[0] - ctrl[0], B[1] - ctrl[1]];
    const l2 = Math.hypot(d2[0], d2[1]);
    const S: Pt = [A[0] + (d1[0] / l1) * (nr + 3 * s), A[1] + (d1[1] / l1) * (nr + 3 * s)];
    const u2: Pt = [d2[0] / l2, d2[1] / l2];
    const tip: Pt = [B[0] - u2[0] * (nr + 3 * s), B[1] - u2[1] * (nr + 3 * s)];
    const base: Pt = [tip[0] - u2[0] * hs, tip[1] - u2[1] * hs];
    return {
      loop: false, th: 0, path: `M ${S[0]} ${S[1]} Q ${ctrl[0]} ${ctrl[1]} ${base[0]} ${base[1]}`,
      head: { base, dir: u2 }, at: (t: number): Pt => [(1 - t) * (1 - t) * S[0] + 2 * (1 - t) * t * ctrl[0] + t * t * base[0], (1 - t) * (1 - t) * S[1] + 2 * (1 - t) * t * ctrl[1] + t * t * base[1]],
    };
  });
  return (
    <g opacity={o}>
      {geo.map((g, i) => {
        const p = arrow ? arrow[i] : 1;
        if (p <= 0) return null;
        const hp = home ? home[i] : g.loop ? p : 0;
        const col = g.loop ? (hp > 0.5 ? GREEN : VIO) : VIO;
        const gl = glow ? glow[i] : 0;
        const hb = g.head.base;
        const hd = g.head.dir;
        const headPts = `${hb[0] + hd[0] * hs},${hb[1] + hd[1] * hs} ${hb[0] - hd[1] * hs * 0.55},${hb[1] + hd[0] * hs * 0.55} ${hb[0] + hd[1] * hs * 0.55},${hb[1] - hd[0] * hs * 0.55}`;
        const ho = clamp01((p - 0.8) / 0.2);
        const tg = tipGlow > 0 && !g.loop ? tipGlow : 0;
        return (
          <g key={i}>
            {gl > 0 && <path d={g.path} fill="none" stroke={AMB} strokeWidth={sw * 2.6} strokeLinecap="round" opacity={0.55 * gl} />}
            {gl > 0 && <polygon points={headPts} fill={AMB} stroke={AMB} strokeWidth={sw * 1.6} strokeLinejoin="round" opacity={0.55 * gl * ho} />}
            <path d={g.path} fill="none" stroke={col} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
            {tg > 0 && <circle cx={hb[0] + hd[0] * hs} cy={hb[1] + hd[1] * hs} r={(26 + 20 * tg) * s} fill="none" stroke={AMB} strokeWidth={6 * s} opacity={1 - tg * 0.5} />}
          </g>
        );
      })}
      {P.map((p, i) => {
        const hp = home ? home[i] : fn[i] === i + 1 ? (arrow ? arrow[i] : 1) : 0;
        const no = nodeO ? nodeO[i] : 1;
        const label = names ? names[i] : String(i + 1);
        const th = Math.atan2(p[1] - cy, p[0] - cx);
        const ha = th - 1.05;
        return (
          <g key={`n${i}`} opacity={no}>
            <circle cx={p[0]} cy={p[1]} r={nr} fill={C.card} stroke={C.muted} strokeWidth={sw * 0.7} />
            <circle cx={p[0]} cy={p[1]} r={nr} fill={GREEN} stroke={GREEN} strokeWidth={sw * 0.7} opacity={hp} />
            {label && (
              <text x={p[0]} y={p[1] + 2 * s} fill={hp > 0.5 ? '#fff' : C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={56 * s} textAnchor="middle" dominantBaseline="central">
                {label}
              </text>
            )}
            {houses && hp > 0 && <House x={p[0] + Math.cos(ha) * (nr + 30 * s)} y={p[1] + Math.sin(ha) * (nr + 30 * s)} size={34 * s} color={GREEN} o={hp} />}
            {crowns.includes(i + 1) && <Crown x={p[0] + Math.cos(ha + 2.25) * (nr + 26 * s)} y={p[1] + Math.sin(ha + 2.25) * (nr + 26 * s)} size={30 * s} />}
          </g>
        );
      })}
      {geo.map((g, i) => {
        const p = arrow ? arrow[i] : 1;
        if (p <= 0) return null;
        const hp = home ? home[i] : g.loop ? p : 0;
        const col = g.loop ? (hp > 0.5 ? GREEN : VIO) : VIO;
        const hb = g.head.base;
        const hd = g.head.dir;
        const headPts = `${hb[0] + hd[0] * hs},${hb[1] + hd[1] * hs} ${hb[0] - hd[1] * hs * 0.55},${hb[1] + hd[0] * hs * 0.55} ${hb[0] + hd[1] * hs * 0.55},${hb[1] - hd[0] * hs * 0.55}`;
        return <polygon key={`h${i}`} points={headPts} fill={col} stroke={col} strokeWidth={2} strokeLinejoin="round" opacity={clamp01((p - 0.8) / 0.2)} />;
      })}
      {dots.map((d, i) => {
        const pt = geo[d.k - 1].at(Math.max(0, Math.min(1, d.t)));
        return <circle key={i} cx={pt[0]} cy={pt[1]} r={14 * Math.max(s, 0.5)} fill={d.color ?? AMB} stroke="#fff" strokeWidth={4 * Math.max(s, 0.5)} />;
      })}
    </g>
  );
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const House: React.FC<{ x: number; y: number; size: number; color: string; o?: number }> = ({ x, y, size, color, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${size / 20})`} opacity={o}>
    <path d="M -17 2 L 0 -15 L 17 2 L 12 2 L 12 16 L -12 16 L -12 2 Z" fill={color} stroke="#fff" strokeWidth={2.5} strokeLinejoin="round" />
    <rect x={-4} y={6} width={8} height={10} fill="#fff" />
  </g>
);

const Crown: React.FC<{ x: number; y: number; size: number }> = ({ x, y, size }) => (
  <g transform={`translate(${x} ${y}) scale(${size / 20})`}>
    <path d="M -16 10 L -18 -8 L -8 0 L 0 -12 L 8 0 L 18 -8 L 16 10 Z" fill={AMB} stroke="#fff" strokeWidth={2.5} strokeLinejoin="round" />
  </g>
);

const hull = (pts: Pt[]): Pt[] => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cr = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: Pt[] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  const up: Pt[] = [];
  for (const q of [...p].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
};

const Blob: React.FC<{ pts: Pt[]; color: string; o: number; pad?: number }> = ({ pts, color, o, pad = 80 }) => {
  if (o <= 0) return null;
  const h = hull(pts);
  return (
    <g opacity={0.22 * o}>
      {h.length === 1 ? <circle cx={h[0][0]} cy={h[0][1]} r={pad} fill={color} /> : h.length === 2 ? <line x1={h[0][0]} y1={h[0][1]} x2={h[1][0]} y2={h[1][1]} stroke={color} strokeWidth={pad * 2} strokeLinecap="round" /> : <polygon points={h.map((q) => q.join(',')).join(' ')} fill={color} stroke={color} strokeWidth={pad * 2} strokeLinejoin="round" />}
    </g>
  );
};

// ---------- small helpers ----------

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

const Letter: React.FC<{ x: number; y: number; start: number; end?: number; ch: string; color?: string }> = ({ x, y, start, end, ch, color = RED }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 44, top: y - 44, width: 88, height: 88, borderRadius: '50%', background: color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, opacity: o }}>
      {ch}
    </div>
  );
};

const Pulse2: React.FC<{ f: number; a: number; fn: number[] }> = ({ f, a, fn }) => {
  // step 1: node k -> f(k) along its arrow; step 2: f(k) -> f(f(k)) along f(k)'s arrow (its own loop).
  const dots: Dot[] = [];
  fn.forEach((_, k) => {
    if (f >= a && f < a + 28) dots.push({ k: k + 1, t: clamp01((f - a) / 24) });
    if (f >= a + 36 && f < a + 66) dots.push({ k: fn[k], t: clamp01((f - a - 36) / 24), color: VIO });
  });
  return <Diagram fn={fn} dots={dots} houses />;
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 0, 0.1);
  const mv = ease(f, at(scene, 1, 0.05), 12);
  const dots: Dot[] = [];
  E.forEach((_, k) => {
    if (f >= a && f < a + 28) dots.push({ k: k + 1, t: clamp01((f - a) / 24) });
    if (f >= a + 36 && f < a + 66) dots.push({ k: E[k], t: clamp01((f - a - 36) / 24), color: VIO });
  });
  return (
    <>
      <Stage>
        <Diagram fn={E} houses dots={dots} glow={[0, mv, 0, mv, mv]} />
      </Stage>
      <Tx x={1050} y={290} start={3} tex="f(f(x)) = f(x)" size={92} />
      <Words x={1050} y={440} start={a} w={700} size={56} color={VIO}>step 1: one jump</Words>
      <Words x={1050} y={520} start={a + 36} w={700} size={56} color={VIO}>step 2: same place!</Words>
      <Tx x={1050} y={650} start={at(scene, 1, 0.1)} tex={'\\text{moves: }2\\to1,\\ 4\\to3,\\ 5\\to3'} size={56} color={AMB} />
    </>
  );
};

const CH = ['156', '191', '196', '225', '243'];
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cs = [at(scene, 3, 0.05), at(scene, 3, 0.55), at(scene, 4, 0.05), at(scene, 4, 0.55), at(scene, 5, 0.05)];
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 160, width: 1720, background: C.card, borderRadius: 32, padding: '36px 50px', fontSize: 58, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        How many <Mark on={at(scene, 1, 0.1)}>functions <Tex tex="f" size={60} /></Mark> from <Tex tex="\{1,2,3,4,5\}" size={60} /> to itself satisfy{' '}
        <Mark on={at(scene, 2, 0.05)}><Tex tex="f(f(x)) = f(x)" size={60} /></Mark> for every <Tex tex="x" size={60} />?
      </div>
      <div style={{ position: 'absolute', left: 100, top: 520, display: 'flex', gap: 24 }}>
        {CH.map((c, i) => (
          <div key={c} style={{ ...fadeUp(f, cs[i], 10), background: C.card, borderRadius: 20, padding: '14px 30px', fontSize: 62, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 40, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        ))}
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const all = ease(f, at(scene, 2, 0.1), 14);
  return (
    <>
      <Tx x={110} y={236} start={2} tex="x" size={64} />
      <Tx x={80} y={396} start={at(scene, 0, 0.15)} tex="f(x)" size={64} />
      {range(5).map((i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: 300 + i * 150, top: 220, width: 120, height: 110, borderRadius: 20, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, ...fadeUp(f, 4 + i * 3) }}>{i + 1}</div>
          <div style={{ position: 'absolute', left: 300 + i * 150, top: 380, width: 120, height: 110, borderRadius: 20, background: C.violetSoft, border: `4px dashed ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, color: VIO, ...fadeUp(f, at(scene, 0, 0.2) + i * 4) }}>?</div>
        </div>
      ))}
      <Words x={300} y={520} start={at(scene, 0, 0.55)} w={1400} size={50} color={C.muted}>each output is one of 1, 2, 3, 4, 5</Words>
      <div style={{ position: 'absolute', left: 280, top: 200, width: 790, height: 310, borderRadius: 30, border: `6px solid ${GREEN}`, opacity: all, boxShadow: `0 0 0 ${all * 10}px rgba(12,194,129,0.12)` }} />
      <Pill x={120} y={620} color={VIO} style={fadeUp(f, at(scene, 1, 0.1))}>f twice = f once</Pill>
      <Pill x={120} y={730} color={GREEN} style={fadeUp(f, at(scene, 2, 0.1))}>for ALL five x</Pill>
      <Pill x={660} y={730} color={C.ink} style={fadeUp(f, at(scene, 2, 0.55))}>Count the functions</Pill>
    </>
  );
};

const makePause = (seconds: number, text: React.ReactNode, n: 5 | 4): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 260, width: 820, background: C.card, borderRadius: 32, padding: '36px 44px', fontSize: 56, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        {text}
      </div>
      <Stage>{n === 4 ? <Diagram fn={[1, 1, 3, 3]} cx={510} cy={690} R={120} s={0.5} o={0} /> : null}</Stage>
      <Countdown scene={scene} seconds={seconds} x={1380} y={480} tick={TICK} />
    </>
  );
};

const Sol1Arrows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const arrow = range(5).map((k) => ease(f, at(scene, 0, 0.14 + 0.16 * k), 18));
  return (
    <>
      <Stage>
        <Diagram fn={E} arrow={arrow} houses />
      </Stage>
      <Words x={1050} y={250} start={at(scene, 0, 0.1)} size={52} w={800}>one arrow from each number</Words>
      <Words x={1050} y={330} start={at(scene, 1, 0.0)} size={52} w={800} color={VIO}>each number: 5 choices</Words>
      <Tx x={1050} y={450} start={at(scene, 1, 0.12)} tex={'5\\times5\\times5\\times5\\times5 = 5^5'} size={62} />
      <Tx x={1050} y={570} start={at(scene, 1, 0.5)} tex={'= 3125'} size={90} color={VIO} />
    </>
  );
};

const Sol1Key: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gen = 1 - ease(f, at(scene, 4, 0), 10);
  const homeY = ease(f, at(scene, 2, 0.1), 18);
  const t3 = at(scene, 3, 0.12);
  const ring = clamp01((f - t3) / 26);
  const hp = pop(f, t3);
  const tip = f >= at(scene, 4, 0.1) ? clamp01((f - at(scene, 4, 0.1)) / 40) : 0;
  const pulseA = at(scene, 6, 0.1);
  const dots: Dot[] = [];
  E.forEach((_, k) => {
    if (f >= pulseA && f < pulseA + 28) dots.push({ k: k + 1, t: clamp01((f - pulseA) / 24) });
    if (f >= pulseA + 36 && f < pulseA + 66) dots.push({ k: E[k], t: clamp01((f - pulseA - 36) / 24), color: VIO });
  });
  const eo = ease(f, at(scene, 4, 0), 10);
  const mid = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));
  void mid;
  return (
    <>
      <Stage>
        {gen > 0 && (
          <g opacity={gen}>
            <Diagram fn={[2, 2]} cx={530} cy={440} R={235} s={1.25} names={['x', 'y']} arrow={[ease(f, at(scene, 0, 0.35), 18), homeY]} home={[0, homeY]} />
            {ring > 0 && ring < 1 && <circle cx={765} cy={440} r={75 + ring * 90} fill="none" stroke={GREEN} strokeWidth={10} opacity={1 - ring} />}
            {f >= t3 && (
              <g transform={`translate(765 262) scale(${hp})`}>
                <House x={0} y={0} size={70} color={GREEN} />
              </g>
            )}
            {f >= t3 && <text x={765} y={160} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={80} fill={GREEN} opacity={ease(f, t3, 8)} transform={`translate(0 ${(1 - hp) * 30})`}>home</text>}
          </g>
        )}
        {eo > 0 && <Diagram fn={E} o={eo} houses tipGlow={tip > 0 && tip < 1 ? tip : 0} dots={dots} glow={[0, 0, 0, 0, 0]} />}
      </Stage>
      <Words x={90} y={600} start={at(scene, 0, 0.3)} end={at(scene, 4, 0)} size={52} w={900} color={VIO}>f sends x to y</Words>
      <Tx x={1050} y={190} start={at(scene, 1, 0.08)} end={at(scene, 4, 0.05)} tex={'f(y) = f(f(x))'} size={66} />
      <Tx x={1050} y={290} start={at(scene, 1, 0.45)} end={at(scene, 4, 0.05)} tex={'\\phantom{f(y)} = f(x)'} size={66} />
      <Words x={1540} y={312} start={at(scene, 1, 0.5)} end={at(scene, 4, 0.05)} size={40} weight={700} color={C.muted} w={340}>the rule</Words>
      <Tx x={1050} y={390} start={at(scene, 1, 0.8)} end={at(scene, 4, 0.05)} tex={'\\phantom{f(y)} = y'} size={66} />
      <Tx x={1050} y={520} start={at(scene, 2, 0.35)} end={at(scene, 4, 0.05)} tex={'f(y) = y'} size={84} color={GREEN} />
      <Words x={1050} y={650} start={at(scene, 3, 0.3)} end={at(scene, 4, 0.05)} size={50} w={820} color={GREEN}>points to itself = home</Words>
      <Words x={1050} y={250} start={at(scene, 4, 0.15)} end={at(scene, 5, 0)} size={62} w={820} color={VIO}>every arrow lands on a home</Words>
      <Card x={1030} y={230} w={850} h={300} start={at(scene, 5, 0.1)} end={at(scene, 6, 0)} border={GREEN} />
      <Words x={1070} y={255} start={at(scene, 5, 0.15)} end={at(scene, 6, 0)} size={58} w={780}>each number is:</Words>
      <Words x={1070} y={345} start={at(scene, 5, 0.5)} end={at(scene, 6, 0)} size={58} w={780} color={GREEN}>a home, or</Words>
      <Words x={1070} y={425} start={at(scene, 5, 0.7)} end={at(scene, 6, 0)} size={58} w={780} color={VIO}>an arrow to a home</Words>
      <Words x={1050} y={250} start={pulseA} size={54} w={820} color={VIO}>step 1: reach a home</Words>
      <Words x={1050} y={340} start={pulseA + 36} size={54} w={820} color={GREEN}>step 2: stay put</Words>
      <Check x={1050} y={450} start={at(scene, 6, 0.6)}>it works every time</Check>
    </>
  );
};

const Sol1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [
    { fn: [1, 1, 1, 1, 1], pick: '5', oth: '1', cnt: '5', t: [1, 0.05, 0.4, 0.75] },
    { fn: [1, 1, 3, 3, 3], pick: '10', oth: '2\\times2\\times2 = 8', cnt: '10\\times8 = 80', t: [2, 0.1, 3, 0.1, 3, 0.55] },
    { fn: [1, 2, 3, 2, 3], pick: '10', oth: '3\\times3 = 9', cnt: '10\\times9 = 90', t: [4, 0.05, 0.45, 0.8] },
    { fn: [1, 2, 3, 4, 4], pick: '5', oth: '4', cnt: '5\\times4 = 20', t: [5, 0.05, 0.4, 0.75] },
    { fn: [1, 2, 3, 4, 5], pick: '1', oth: '-', cnt: '1', t: [6, 0.05, 0.4, 0.75] },
  ];
  const top = (i: number) => 190 + i * 104;
  const hdr = ease(f, at(scene, 0, 0.3), 12);
  const sum = at(scene, 7, 0.15);
  const eq = at(scene, 8, 0.3);
  return (
    <>
      <div style={{ opacity: hdr }}>
        {[['homes', 255], ['ways to pick', 450], ['the others pick', 740], ['count', 1190]].map(([t, x]) => (
          <div key={t as string} style={{ position: 'absolute', left: x as number, top: 125, fontSize: 40, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{t}</div>
        ))}
      </div>
      {rows.map((r, i) => {
        const [li, a, b, c] = r.t.length === 4 ? [r.t[0], r.t[1], r.t[2], r.t[3]] : [0, 0, 0, 0];
        const st = r.t.length === 4 ? [at(scene, li, a), at(scene, li, b), at(scene, li, c)] : [at(scene, 2, 0.1), at(scene, 3, 0.1), at(scene, 3, 0.55)];
        const y = top(i);
        return (
          <div key={i}>
            <Card x={100} y={y - 4} w={1400} h={102} start={st[0] - 4} />
            <Stage>
              <g opacity={ease(f, st[0], 10)}>
                <Diagram fn={r.fn} cx={185} cy={y + 52} R={34} s={0.22} names={['', '', '', '', '']} />
              </g>
            </Stage>
            <Tx x={295} y={y + 8} start={st[0]} tex={String(i + 1)} size={62} />
            <Tx x={450} y={y + 10} start={st[0]} tex={r.pick} size={54} />
            <Tx x={740} y={y + 10} start={st[1]} tex={r.oth} size={54} />
            <Tx x={1190} y={y + 10} start={st[2]} tex={r.cnt} size={54} color={VIO} />
          </div>
        );
      })}
      <Tx x={320} y={730} start={sum} tex={'5 + 80 + 90 + 20 + 1'} size={66} />
      <Tx x={1080} y={730} start={eq} tex={'= 196'} size={78} color={GREEN} />
      <Answer x={1700} y={560} value="C" start={at(scene, 8, 1) - 14} chime={CHIME} />
    </>
  );
};

const Sol2Teams: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = layout(5, CX, CY, RR);
  const b1 = ease(f, at(scene, 0, 0.2), 20);
  const b2 = ease(f, at(scene, 0, 0.5), 20);
  const cr = (at(scene, 1, 0.3));
  return (
    <>
      <Stage>
        <Blob pts={[P[0], P[1]]} color={AMB} o={b1} pad={78} />
        <Blob pts={[P[2], P[3], P[4]]} color={C.blue} o={b2} pad={78} />
        <Diagram fn={E} houses crowns={f >= cr ? [1, 3] : []} />
      </Stage>
      <Words x={1050} y={250} start={at(scene, 0, 0.2)} size={52} w={820} color={AMB}>team</Words>
      <Tx x={1210} y={246} start={at(scene, 0, 0.25)} tex={'\\{1,2\\}'} size={58} />
      <Words x={1050} y={340} start={at(scene, 0, 0.5)} size={52} w={820} color={C.blue}>team</Words>
      <Tx x={1210} y={336} start={at(scene, 0, 0.55)} tex={'\\{3,4,5\\}'} size={58} />
      <Words x={1050} y={450} start={at(scene, 1, 0.3)} size={52} w={820} color={GREEN}>home = captain</Words>
      <Words x={1050} y={560} start={at(scene, 2, 0.1)} size={54} w={820}>1. split into teams</Words>
      <Words x={1050} y={650} start={at(scene, 2, 0.5)} size={54} w={820}>2. pick a captain</Words>
    </>
  );
};

const Sol2List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: { shape: string; split: string; cap: string; cnt: string; line: number }[] = [
    { shape: '5', split: '1', cap: '5', cnt: '5', line: 0 },
    { shape: '4+1', split: '5', cap: '4', cnt: '20', line: 1 },
    { shape: '3+2', split: '10', cap: '3\\times2', cnt: '60', line: 2 },
    { shape: '3+1+1', split: '10', cap: '3', cnt: '30', line: 3 },
    { shape: '2+2+1', split: '5\\times3 = 15', cap: '2\\times2', cnt: '60', line: 4 },
    { shape: '2+1+1+1', split: '10', cap: '2', cnt: '20', line: 6 },
    { shape: '1+1+1+1+1', split: '1', cap: '1', cnt: '1', line: 7 },
  ];
  const top = (i: number) => 185 + i * 78;
  const out = at(scene, 9, 0);
  const hdr = ease(f, 6, 12) * (1 - ease(f, out, 10));
  const pairs: { tex: string; lines: [number, number][] }[] = [
    { tex: '12\\,|\\,34', lines: [[0, 1], [2, 3]] },
    { tex: '13\\,|\\,24', lines: [[0, 2], [1, 3]] },
    { tex: '14\\,|\\,23', lines: [[0, 3], [1, 2]] },
  ];
  const sq: Pt[] = [[0, 0], [90, 0], [0, 90], [90, 90]];
  return (
    <>
      <div style={{ opacity: hdr }}>
        {[['shape', 130], ['splits', 690], ['captains', 1080], ['count', 1340]].map(([t, x]) => (
          <div key={t as string} style={{ position: 'absolute', left: x as number, top: 122, fontSize: 40, fontWeight: 800, color: C.muted }}>{t}</div>
        ))}
      </div>
      {rows.map((r, i) => {
        const sTimes = r.line === 4 ? [at(scene, 4, 0.1), at(scene, 4, 0.35), at(scene, 5, 0.3), at(scene, 5, 0.65)] : [at(scene, r.line, 0.1), at(scene, r.line, 0.3), at(scene, r.line, 0.5), at(scene, r.line, 0.8)];
        const y = top(i);
        const o = 1 - ease(f, out, 10);
        const splitTex = r.line === 4 ? (f >= at(scene, 5, 0.1) ? '5\\times3 = 15' : '5\\times3') : r.split;
        return (
          <div key={i} style={{ opacity: o }}>
            <Card x={100} y={y - 4} w={1400} h={74} start={sTimes[0] - 4} />
            <Tx x={130} y={y + 2} start={sTimes[0]} tex={r.shape} size={52} />
            <Tx x={690} y={y + 2} start={sTimes[1]} tex={splitTex} size={52} />
            <Tx x={1080} y={y + 2} start={sTimes[2]} tex={r.cap} size={52} />
            <Tx x={1340} y={y + 2} start={sTimes[3]} tex={r.cnt} size={52} color={VIO} />
          </div>
        );
      })}
      {pairs.map((p, i) => {
        const y0 = 190 + i * 150;
        const st = at(scene, 4, 0.5 + i * 0.12);
        const o = ease(f, st, 10) * (1 - ease(f, at(scene, 6, 0), 10));
        return (
          <div key={i}>
            <Stage>
              <g opacity={o} transform={`translate(1560 ${y0})`}>
                {p.lines.map((l, j) => <line key={j} x1={sq[l[0]][0]} y1={sq[l[0]][1]} x2={sq[l[1]][0]} y2={sq[l[1]][1]} stroke={j ? C.blue : AMB} strokeWidth={9} strokeLinecap="round" />)}
                {sq.map((q, j) => <circle key={j} cx={q[0]} cy={q[1]} r={14} fill={C.ink} />)}
              </g>
            </Stage>
            <div style={{ opacity: o }}>
              <Tx x={1690} y={y0 + 10} start={st} tex={p.tex} size={50} />
            </div>
          </div>
        );
      })}
      <Words x={1530} y={650} start={at(scene, 4, 0.2)} end={at(scene, 6, 0)} size={44} w={340} color={C.muted}>5 is the loner</Words>
      <Tx x={130} y={745} start={at(scene, 8, 0.2)} end={out} tex={'5 + 20 + 60 + 30 + 60 + 20 + 1 = 196'} size={62} color={GREEN} />
      <Card x={160} y={190} w={1500} h={130} start={at(scene, 9, 0.1)} border={GREEN} />
      <Words x={200} y={206} start={at(scene, 9, 0.2)} size={66} w={1400} color={GREEN} weight={900}>Homes: faster</Words>
      <Card x={160} y={380} w={1500} h={220} start={at(scene, 10, 0.1)} border={VIO} />
      <Words x={200} y={405} start={at(scene, 10, 0.2)} size={66} w={1400} color={VIO} weight={900}>Teams: double-check</Words>
      <Words x={200} y={510} start={at(scene, 10, 0.35)} size={54} w={1400}>groups with leaders</Words>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tB = at(scene, 0, 0.05);
  const outB = at(scene, 2, 0);
  const outA = at(scene, 5, 0);
  const strike = f >= at(scene, 3, 0.15);
  return (
    <>
      {/* B */}
      <Letter x={150} y={200} start={tB} end={outB} ch="B" />
      <Tx x={250} y={160} start={tB + 4} end={outB} tex={'191 = 196 - 5'} size={84} color={RED} />
      <Stage>
        {range(5).map((h) => (
          <g key={h} opacity={ease(f, at(scene, 0, 0.45 + h * 0.07), 10) * (1 - ease(f, outB, 10))}>
            <Diagram fn={[h + 1, h + 1, h + 1, h + 1, h + 1].map((v) => v)} cx={230 + h * 205} cy={490} R={72} s={0.42} names={['', '', '', '', '']} />
          </g>
        ))}
      </Stage>
      <Words x={110} y={680} start={at(scene, 0, 0.85)} end={outB} size={52} w={700} color={RED}>left out: 5 functions</Words>
      <Words x={110} y={760} start={at(scene, 1, 0.3)} end={outB} size={48} w={1200} color={C.muted}>all numbers to one place</Words>
      {/* A */}
      <Letter x={150} y={200} start={at(scene, 2, 0.05)} end={outA} ch="A" />
      {!strike && <Tx x={250} y={170} start={at(scene, 2, 0.1)} end={outA} tex={'156 = 5 + 40 + 90 + 20 + 1'} size={68} color={RED} />}
      {strike && <Tx x={250} y={170} start={at(scene, 3, 0.15)} end={outA} tex={'156 = 5 + {\\color{#ef4343}\\cancel{40}} + 90 + 20 + 1'} size={68} color={RED} />}
      <Tx x={250} y={330} start={at(scene, 3, 0.45)} end={outA} tex={'{\\color{#ef4343}\\cancel{10 \\times 2 \\times 2 = 40}}'} size={66} />
      <Tx x={250} y={470} start={at(scene, 4, 0.2)} end={outA} tex={'10 \\times 2 \\times 2 \\times 2 = 80'} size={66} color={GREEN} />
      <div style={{ opacity: 1 - ease(f, outA, 10) }}><Check x={250} y={610} start={at(scene, 4, 0.6)}>ten pairs of homes, all three others choose</Check></div>
      {/* D, E */}
      <Letter x={150} y={210} start={at(scene, 5, 0.25)} ch="D" />
      <Tx x={250} y={175} start={at(scene, 5, 0.3)} tex={'225 > 196'} size={78} color={RED} />
      <Letter x={150} y={350} start={at(scene, 5, 0.5)} ch="E" />
      <Tx x={250} y={315} start={at(scene, 5, 0.55)} tex={'243 > 196'} size={78} color={RED} />
      <Words x={760} y={235} start={at(scene, 5, 0.7)} size={56} w={900} color={RED}>too many!</Words>
      <Card x={110} y={470} w={1700} h={230} start={at(scene, 6, 0.15)} border={GREEN} />
      <Words x={150} y={490} start={at(scene, 6, 0.2)} size={58} w={1620} color={GREEN} weight={900}>Each function has exactly one set of homes:</Words>
      <Words x={150} y={580} start={at(scene, 6, 0.5)} size={58} w={1620}>no overlap, no gaps</Words>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Diagram fn={[1, 1, 3, 3]} cx={CX} cy={CY} R={240} houses arrow={range(4).map((k) => ease(f, 10 + k * 8, 14))} />
      </Stage>
      <Words x={1050} y={250} start={4} size={58} w={820} color={VIO}>same rule</Words>
      <Tx x={1050} y={350} start={at(scene, 0, 0.35)} tex={'f:\\{1,2,3,4\\}\\to\\{1,2,3,4\\}'} size={58} />
      <Tx x={1050} y={470} start={at(scene, 0, 0.5)} tex={'f(f(x)) = f(x)'} size={64} />
      <Words x={1050} y={600} start={at(scene, 0, 0.75)} size={58} w={820} color={GREEN}>How many functions?</Words>
    </>
  );
};

const VariantAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [
    { lab: '1 home', tex: '4', c: [at(scene, 0, 0.1), 0], fn: [1, 1, 1, 1] },
    { lab: '2 homes', tex: '6\\times2\\times2 = 24', c: [at(scene, 0, 0.5), 1], fn: [1, 1, 3, 3] },
    { lab: '3 homes', tex: '4\\times3 = 12', c: [at(scene, 1, 0.05), 2], fn: [1, 2, 3, 2] },
    { lab: '4 homes', tex: '1', c: [at(scene, 1, 0.6), 3], fn: [1, 2, 3, 4] },
  ];
  const cur = rows.reduce((a, r, i) => (f >= r.c[0] ? i : a), 0);
  return (
    <>
      {rows.map((r, i) => (
        <div key={i}>
          <Card x={100} y={170 + i * 110} w={1000} h={96} start={r.c[0] - 3} />
          <Words x={130} y={186 + i * 110} start={r.c[0]} size={46} w={260} color={C.muted}>{r.lab}</Words>
          <Tx x={400} y={184 + i * 110} start={r.c[0]} tex={r.tex} size={56} color={VIO} />
        </div>
      ))}
      <Stage>
        {rows.map((r, i) => (
          <g key={i} opacity={i === cur ? ease(f, r.c[0], 8) : 0}>
            <Diagram fn={r.fn} cx={1400} cy={340} R={170} s={0.9} names={['1', '2', '3', '4']} houses />
          </g>
        ))}
      </Stage>
      <Tx x={130} y={640} start={at(scene, 2, 0.1)} tex={'4 + 24 + 12 + 1 = 41'} size={72} color={GREEN} />
      <Answer x={1700} y={705} value="41" start={at(scene, 2, 1) - 14} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const so = at(scene, 2, 0.1);
  return (
    <>
      <Stage>
        <Diagram fn={E} houses />
      </Stage>
      <Card x={1030} y={200} w={850} h={290} start={4} border={VIO} />
      <Tx x={1070} y={225} start={at(scene, 0, 0.1)} tex={'f(f(x)) = f(x)'} size={70} />
      <Tx x={1070} y={330} start={at(scene, 0, 0.45)} tex={'\\Rightarrow'} size={64} color={VIO} />
      <Words x={1170} y={335} start={at(scene, 0, 0.5)} size={52} w={700} color={GREEN} weight={900}>every output is a home</Words>
      <Card x={1030} y={560} w={850} h={190} start={at(scene, 1, 0.1)} border={GREEN} />
      <Words x={1060} y={585} start={at(scene, 1, 0.2)} size={52} w={800}>pick the homes,</Words>
      <Words x={1060} y={665} start={at(scene, 1, 0.5)} size={52} w={800} color={VIO}>send the rest to a home</Words>
      <SignOff start={so} text="Happy solving!" />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, <>How many functions on <Tex tex="\{1,2,3,4,5\}" size={56} /> have <Tex tex="f(f(x)) = f(x)" size={56} />?</>, 5),
  'sol1-arrows': Sol1Arrows,
  'sol1-key': Sol1Key,
  'sol1-list': Sol1List,
  'sol2-teams': Sol2Teams,
  'sol2-list': Sol2List,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, <>Same rule on <Tex tex="\{1,2,3,4\}" size={56} />: how many functions?</>, 5),
  'variant-ans': VariantAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: diagram E, big, with the rule. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Nothing', <span style={{ color: VIO }}>Changes?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: 520 }}>
        <Diagram fn={E} cx={340} cy={310} R={190} s={0.88} houses />
      </svg>
      <Tex tex="f(f(x)) = f(x)" size={64} />
    </div>
  </ThumbFrame>
);

export type { Scene };
