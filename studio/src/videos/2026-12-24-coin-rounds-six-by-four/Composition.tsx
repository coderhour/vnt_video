import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-24-coin-rounds-six-by-four';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary, VIO = C.violet, RED = C.red, INK = C.ink, GREY = '#9aa1b2', AMB = C.amber, BLU = C.blue, PI = Math.PI;
const RECT = '#f1f3f5';

const L = at;
const pul = (f: number, a: number, b: number) => { const x = (f - a) / (b - a); return x > 0 && x < 1 ? Math.sin(x * PI) : 0; };

// ---------------------------------------------------------------- geometry
type Geo = { cx: number; cy: number; w: number; h: number; r: number };
const G: Geo = { cx: 700, cy: 460, w: 450, h: 300, r: 75 }; // true scale, 75 px per unit
const sg = (g: Geo) => { const q = (PI * g.r) / 2; return [g.w, q, g.h, q, g.w, q, g.h, q]; };
const cum = (g: Geo) => sg(g).reduce<number[]>((a, v) => [...a, a[a.length - 1] + v], [0]);
const tot = (g: Geo) => cum(g)[8];
/** Center of the coin after walking s along its path (start: left end of the top straight, clockwise). */
const pos = (g: Geo, s: number): [number, number] => {
  const W = g.w / 2, H = g.h / 2, r = g.r, c = cum(g);
  s = Math.max(0, Math.min(c[8], s));
  let k = 0;
  while (k < 7 && s > c[k + 1]) k++;
  const d = s - c[k];
  switch (k) {
    case 0: return [g.cx - W + d, g.cy - H - r];
    case 1: return [g.cx + W + r * Math.cos(-PI / 2 + d / r), g.cy - H + r * Math.sin(-PI / 2 + d / r)];
    case 2: return [g.cx + W + r, g.cy - H + d];
    case 3: return [g.cx + W + r * Math.cos(d / r), g.cy + H + r * Math.sin(d / r)];
    case 4: return [g.cx + W - d, g.cy + H + r];
    case 5: return [g.cx - W + r * Math.cos(PI / 2 + d / r), g.cy + H + r * Math.sin(PI / 2 + d / r)];
    case 6: return [g.cx - W - r, g.cy + H - d];
    default: return [g.cx - W + r * Math.cos(PI + d / r), g.cy - H + r * Math.sin(PI + d / r)];
  }
};
const trail = (g: Geo, s0: number, s1: number) => {
  if (s1 - s0 < 0.5) return '';
  const n = Math.max(2, Math.ceil((s1 - s0) / 4));
  return Array.from({ length: n + 1 }, (_, i) => { const p = pos(g, s0 + ((s1 - s0) * i) / n); return `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`; }).join(' ');
};
const straight = (g: Geo, j: number): [number, number] => { const c = cum(g); return [c[2 * j], c[2 * j + 1]]; };
const arcS = (g: Geo, j: number): [number, number] => { const c = cum(g); return [c[2 * j + 1], c[2 * j + 2]]; };
const arcD = (cx: number, cy: number, r: number, a0: number, a1: number) =>
  Array.from({ length: 25 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / 24; return `${i ? 'L' : 'M'}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');

// ---------------------------------------------------------------- drawing pieces
const Tx: React.FC<{ x: number; y: number; t: string; size?: number; color?: string; op?: number }> = ({ x, y, t, size = 56, color = INK, op = 1 }) =>
  op <= 0 ? null : <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor="middle" dominantBaseline="central" opacity={op}>{t}</text>;

const Rect: React.FC<{ g: Geo; stroke?: string; op?: number }> = ({ g, stroke = INK, op = 1 }) => (
  <rect x={g.cx - g.w / 2} y={g.cy - g.h / 2} width={g.w} height={g.h} fill={RECT} stroke={stroke} strokeWidth={6} opacity={op} />
);

const Coin: React.FC<{ x: number; y: number; r: number; spin?: number; op?: number; pulse?: number; dot?: boolean }> = ({ x, y, r, spin = 0, op = 1, pulse = 0, dot = true }) => {
  const a = spin + 0.6;
  return (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r} fill={VIO} fillOpacity={0.25} stroke={VIO} strokeWidth={6} />
      <line x1={x} y1={y} x2={x + r * Math.cos(a)} y2={y + r * Math.sin(a)} stroke={VIO} strokeWidth={5} opacity={0.6} />
      <circle cx={x + r * 0.82 * Math.cos(a)} cy={y + r * 0.82 * Math.sin(a)} r={7} fill={VIO} opacity={0.6} />
      {dot && <circle cx={x} cy={y} r={11 + 10 * pulse} fill={AMB} stroke="#fff" strokeWidth={4} />}
    </g>
  );
};

const Pencil: React.FC<{ x: number; y: number; op: number }> = ({ x, y, op }) => (
  <g transform={`translate(${x} ${y}) rotate(40)`} opacity={op}>
    <polygon points="0,0 -16,-40 16,-40" fill="#f3d9a8" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <rect x={-16} y={-150} width={32} height={110} fill={AMB} stroke={INK} strokeWidth={4} />
    <rect x={-16} y={-176} width={32} height={26} rx={6} fill="#f48aa0" stroke={INK} strokeWidth={4} />
  </g>
);

const Cross: React.FC<{ x: number; y: number; s?: number; op?: number }> = ({ x, y, s = 60, op = 1 }) => (
  <g opacity={op} stroke={RED} strokeWidth={14} strokeLinecap="round"><line x1={x - s} y1={y - s} x2={x + s} y2={y + s} /><line x1={x + s} y1={y - s} x2={x - s} y2={y + s} /></g>
);

/** Four quarter circles of radius r, spread by d from the middle (k = 0) to one full circle (k = 1). */
const Assemble: React.FC<{ cx: number; cy: number; r: number; d: number; k: number; sw?: number; one?: string; op?: number }> = ({ cx, cy, r, d, k, sw = 16, one, op = 1 }) => {
  const col = [GRN, VIO, AMB, BLU];
  const o = d * (1 - k);
  return (
    <g opacity={op}>
      {[0, 1, 2, 3].map((j) => {
        const sx = [1, 1, -1, -1][j], sy = [-1, 1, 1, -1][j];
        return <path key={j} d={arcD(cx + sx * o, cy + sy * o, r, -PI / 2 + (j * PI) / 2, (j * PI) / 2)} stroke={one ? one : col[j]} strokeWidth={sw} fill="none" />;
      })}
    </g>
  );
};

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; end?: number }> = ({ x, y, tex, size = 64, color = INK, start, end }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 46, color = INK, w = 760, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - ease(f, start, 14)) * 20}px)` }}>{children}</div>;
};

const Pill2: React.FC<{ x: number; y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, start, end, color, children }) => {
  const f = useCurrentFrame();
  const fu = fadeUp(f, start);
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap', ...fu, opacity: Number(fu.opacity ?? 1) * (end === undefined ? 1 : 1 - ease(f, end, 10)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const CH = ['20+\\pi', '20+2\\pi', '20+4\\pi', '28+2\\pi', '28+4\\pi'];
const ChoiceRow: React.FC<{ x?: number; y?: number; start: (i: number) => number; pulse?: (i: number) => number; ok?: number; w?: number }> = ({ x = 280, y = 745, start, pulse, ok, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: w ?? 22 }}>
      {CH.map((c, i) => {
        const good = ok !== undefined && i === 1 ? ease(f, ok, 10) : 0;
        const s = 1 + 0.12 * (pulse ? pulse(i) : 0) + 0.05 * good;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'relative', background: good > 0.5 ? '#e5f8ee' : C.card, border: `4px solid ${good > 0.5 ? C.green : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `${fadeUp(f, start(i), 10).transform} scale(${s})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={44} />
            {good > 0.5 && <span style={{ color: C.green, fontSize: 52, marginLeft: 10, opacity: good }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ scene: Scene; hl?: boolean; x?: number; y?: number; w?: number; size?: number; variant?: boolean }> = ({ scene, hl = true, x = 1000, y = 110, w = 880, size = 40, variant }) => {
  const f = useCurrentFrame();
  const h = (i: number, t: number) => (hl ? L(scene, i, t) : -99);
  const start = hl ? (variant ? L(scene, 0, 0) : L(scene, 1, 0)) : -99;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 32px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {variant ? (
        <>Now a coin with <Mark on={h(0, 0.5)}>radius 2</Mark> rolls around the outside of a <Mark on={h(0, 0.8)}>10 by 3</Mark> rectangle. It goes around once, always touching. <Mark on={h(1, 0.4)}>How far does its center travel?</Mark></>
      ) : (
        <>A coin with <Mark on={h(1, 0.45)}>radius 1</Mark> rolls around the outside of a <Mark on={h(1, 0.9)}>6 by 4</Mark> rectangle, always touching it, until it returns to where it started. <Mark on={h(3, 0.15)}>How far does the center of the coin travel?</Mark></>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- off-scale figures (before the pause)
const OFF = { cx: 480, cy: 520, w: 400, h: 280, R: 120 };
const OffFig: React.FC<{ coinX?: number; spin?: number; pulse?: number; edge?: string; T?: string; v?: boolean }> = ({ coinX = OFF.cx, spin = 0, pulse = 0, edge = INK, T, v }) => {
  const w = v ? 420 : OFF.w, h = v ? 160 : OFF.h, R = v ? 110 : OFF.R;
  const g = { cx: OFF.cx, cy: v ? 520 : OFF.cy, w, h, r: 0 };
  return (
    <g transform={T}>
      <Rect g={g} stroke={edge} />
      <Coin x={coinX} y={g.cy - h / 2 - R} r={R} spin={spin} pulse={pulse} />
    </g>
  );
};
const NotScale: React.FC<{ x?: number; y?: number }> = ({ x = 690, y = 640 }) => (
  <div style={{ position: 'absolute', left: x, top: y, background: '#e9ebf3', color: C.muted, borderRadius: 999, padding: '6px 24px', fontSize: 34, fontWeight: 800 }}>Not to scale</div>
);
const OffLabels: React.FC<{ a: number; b: number; c: number; v?: boolean; size?: number }> = ({ a, b, c, v, size }) => {
  const f = useCurrentFrame();
  const [w, h, R] = v ? [420, 160, 110] : [400, 280, 120];
  const cy = v ? 520 : OFF.cy, top = cy - h / 2;
  return (
    <>
      <Tx x={OFF.cx} y={cy + h / 2 + 46} t={v ? '10' : '6'} size={size} color={GRN} op={ease(f, b, 10)} />
      <Tx x={OFF.cx + w / 2 + 44} y={cy} t={v ? '3' : '4'} size={size} color={VIO} op={ease(f, c, 10)} />
      <g opacity={ease(f, a, 10)}>
        <line x1={OFF.cx} y1={top - R} x2={OFF.cx + R} y2={top - R} stroke={INK} strokeWidth={5} strokeDasharray="10 8" />
        <Tx x={OFF.cx + R / 2} y={top - R - 34} t={v ? '2' : '1'} size={size} />
      </g>
    </>
  );
};

// ---------------------------------------------------------------- scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = scene.lines[0].frames;
  const k = ease(f, Math.round(n * 0.35), Math.round(n * 0.6));
  return (
    <Stage>
      <OffFig coinX={400 + 170 * k} spin={(170 * k) / OFF.R} pulse={0.5 + 0.5 * Math.sin(f / 5)} />
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pill = (i: number) => L(scene, 1, 0.3 + 0.12 * i);
  const pulse = (i: number) => pul(f, L(scene, 3, 0.55 + 0.1 * i), L(scene, 3, 0.55 + 0.1 * i) + 16);
  const lap = ease(f, L(scene, 2, 0.1), 30);
  const dp = pul(f, L(scene, 3, 0.1), L(scene, 3, 0.4));
  return (
    <>
      <Stage>
        <OffFig pulse={dp} />
        <OffLabels a={L(scene, 1, 0.3)} b={L(scene, 1, 0.55)} c={L(scene, 1, 0.8)} />
        <g opacity={lap}>
          <path d={arcD(OFF.cx, OFF.cy, 46, -2.4, -2.4 + 5.2 * lap)} stroke={RED} strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
      </Stage>
      <NotScale />
      <QCard scene={scene} />
      <ChoiceRow start={pill} pulse={pulse} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const grey = ease(f, L(scene, 0, 0.05), 14);
  const dp = pul(f, L(scene, 0, 0.45), L(scene, 0, 0.8)) + pul(f, L(scene, 1, 0.05), L(scene, 1, 0.3));
  const cy = OFF.cy - OFF.h / 2 - OFF.R;
  return (
    <>
      <Stage>
        <OffFig pulse={dp} edge={grey > 0.5 ? '#c3c8d4' : INK} />
        <Pencil x={OFF.cx} y={cy} op={ease(f, L(scene, 1, 0.3), 12)} />
      </Stage>
      <NotScale />
      <Pill2 x={1020} y={250} start={L(scene, 0, 0.5)} color={VIO}>the path of the center</Pill2>
    </>
  );
};

const TryScene: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    <QCard scene={scene} hl={false} x={80} y={120} w={1120} size={38} variant={variant} />
    <Stage>
      <g transform="translate(240 235) scale(0.62)">
        <OffFig v={variant} />
        <OffLabels v={variant} a={-99} b={-99} c={-99} size={80} />
      </g>
    </Stage>
    <NotScale x={860} y={variant ? 690 : 640} />
    {!variant && <ChoiceRow x={280} y={745} start={() => -99} />}
    <Countdown scene={scene} seconds={5} x={1500} y={490} tick={TICK} />
  </>
);
const Try1: SceneComponent = ({ scene }) => <TryScene scene={scene} />;
const Try2: SceneComponent = ({ scene }) => <TryScene scene={scene} variant />;

const SideLabels: React.FC<{ on: number[] }> = ({ on }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tx x={700} y={105} t="6" color={GRN} size={60} op={ease(f, on[0], 10)} />
      <Tx x={1056} y={460} t="4" color={GRN} size={60} op={ease(f, on[1], 10)} />
      <Tx x={700} y={742} t="6" color={GRN} size={60} op={ease(f, on[2], 10)} />
      <Tx x={344} y={460} t="4" color={GRN} size={60} op={ease(f, on[3], 10)} />
    </>
  );
};

const Sides: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const roll = ease(f, L(scene, 1, 0.1), Math.round(scene.lines[1].frames * 0.7));
  const s = G.w * roll;
  const [x, y] = pos(G, s);
  const lit = (j: number) => ease(f, L(scene, 2, 0.1 + 0.2 * j), 14);
  const p0 = pos(G, 0);
  return (
    <>
      <Stage>
        <Rect g={G} />
        {[1, 2, 3].map((j) => <path key={j} d={trail(G, ...straight(G, j))} stroke={GRN} strokeWidth={8} fill="none" opacity={lit(j - 1)} />)}
        {[0, 1, 2, 3].map((j) => <path key={j} d={trail(G, ...arcS(G, j))} stroke={GREY} strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" fill="none" opacity={ease(f, L(scene, 2, 0.05), 12) * 0.8} />)}
        <path d={trail(G, 0, s)} stroke={GRN} strokeWidth={8} fill="none" />
        <Coin x={x} y={y} r={G.r} spin={s / G.r} op={1 - 0.45 * ease(f, L(scene, 2, 0), 10)} />
        <g opacity={ease(f, L(scene, 0, 0.4), 10) * (1 - ease(f, L(scene, 1, 0.1), 8))}>
          <line x1={p0[0]} y1={p0[1]} x2={p0[0]} y2={p0[1] + G.r} stroke={INK} strokeWidth={6} />
          <line x1={p0[0] - 20} y1={p0[1]} x2={p0[0] + 20} y2={p0[1]} stroke={INK} strokeWidth={6} />
          <line x1={p0[0] - 20} y1={p0[1] + G.r} x2={p0[0] + 20} y2={p0[1] + G.r} stroke={INK} strokeWidth={6} />
          <Tx x={p0[0] - G.r - 34} y={p0[1] + 38} t="1" />
        </g>
        <SideLabels on={[L(scene, 1, 0.82), L(scene, 2, 0.3), L(scene, 2, 0.5), L(scene, 2, 0.7)]} />
      </Stage>
      <TexAt x={1120} y={330} tex="6+4+6+4=20" size={64} start={L(scene, 2, 0.8)} />
    </>
  );
};

const Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Z = 190, P: [number, number] = [620, 560];
  const tip = ease(f, L(scene, 1, 0.08), L(scene, 2, 0.6) - L(scene, 1, 0.08));
  const a = -PI / 2 + (PI / 2) * tip;
  const c: [number, number] = [P[0] + Z * Math.cos(a), P[1] + Z * Math.sin(a)];
  const dim = 1 - 0.75 * ease(f, L(scene, 4, 0.05), 12);
  const glow = pul(f, L(scene, 3, 0.1), L(scene, 3, 0.7));
  const k = ease(f, L(scene, 4, 0.2), L(scene, 4, 0.8) - L(scene, 4, 0.2));
  const circ = ease(f, L(scene, 4, 0.0) + 8, 10);
  const R2: [number, number] = [1450, 470];
  return (
    <>
      <Stage>
        <g opacity={dim}>
          <polygon points="330,560 620,560 620,840 330,840" fill={RECT} />
          <polyline points="330,560 620,560 620,840" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <circle cx={P[0]} cy={P[1]} r={Z} fill="none" stroke={GREY} strokeWidth={4} strokeDasharray="10 10" opacity={ease(f, L(scene, 2, 0.2), 12) * 0.8} />
          <path d={arcD(P[0], P[1], Z, -PI / 2, a)} stroke={GRN} strokeWidth={10 + 8 * glow} fill="none" />
          {glow > 0 && <path d={arcD(P[0], P[1], Z, -PI / 2, 0)} stroke={GRN} strokeWidth={34} opacity={0.25 * glow} fill="none" />}
          <Coin x={c[0]} y={c[1]} r={Z} spin={a + PI / 2} />
          <line x1={P[0]} y1={P[1]} x2={c[0]} y2={c[1]} stroke={INK} strokeWidth={6} opacity={ease(f, L(scene, 2, 0), 8)} />
          <Tx x={P[0] + (c[0] - P[0]) / 2 + 26 * Math.sin(a + PI / 2) * 0 - 34 * Math.sin(a)} y={P[1] + (c[1] - P[1]) / 2 + 34 * Math.cos(a)} t="1" op={ease(f, L(scene, 2, 0), 8)} />
          <circle cx={P[0]} cy={P[1]} r={14 + 8 * pul(f, L(scene, 0, 0.3), L(scene, 0, 0.7))} fill={INK} />
        </g>
        <g opacity={circ}>
          <Assemble cx={R2[0]} cy={R2[1]} r={Z} d={130} k={k} />
          <g opacity={ease(f, L(scene, 5, 0), 10)}>
            <line x1={R2[0]} y1={R2[1]} x2={R2[0] + Z} y2={R2[1]} stroke={INK} strokeWidth={6} />
            <Tx x={R2[0] + Z / 2} y={R2[1] - 36} t="1" />
          </g>
        </g>
      </Stage>
      <Pill2 x={1010} y={190} start={L(scene, 3, 0.2)} end={L(scene, 4, 0)} color={GRN}>a quarter of a circle</Pill2>
      <TexAt x={1190} y={700} tex="2\pi \times 1 = 2\pi" size={64} start={L(scene, 5, 0.45)} />
    </>
  );
};

const FullPath: React.FC<{ g?: Geo; k?: number; op?: number; w?: number }> = ({ g = G, k = 1, op = 1, w = 8 }) => (
  <path d={trail(g, 0, tot(g) * k)} stroke={GRN} strokeWidth={w} fill="none" opacity={op} />
);

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = 1 - ease(f, L(scene, 1, 0), 10);
  const end = L(scene, 1, 1);
  return (
    <>
      <Stage>
        <Rect g={G} />
        <FullPath />
      </Stage>
      <TexAt x={1100} y={190} tex="20" size={96} color={GRN} start={L(scene, 0, 0.2)} end={L(scene, 1, 0.05)} />
      <TexAt x={1300} y={190} tex="2\pi" size={96} color={VIO} start={L(scene, 0, 0.4)} end={L(scene, 1, 0.05)} />
      <div style={{ position: 'absolute', left: 1530, top: 175, fontSize: 130, fontWeight: 900, color: RED, opacity: ease(f, L(scene, 0, 0.7), 10) * q }}>?</div>
      <TexAt x={1100} y={190} tex="20 + 2\pi" size={96} color={GRN} start={L(scene, 1, 0.1)} />
      <Note x={1100} y={380} start={L(scene, 2, 0.35)} color={VIO}>2π: a little more than 6</Note>
      <Note x={1100} y={460} start={L(scene, 2, 0.7)} color={GRN}>total: a bit over 26</Note>
      <ChoiceRow start={() => -99} ok={end - 4} />
      <Chime start={end - 6} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const O = { cx: G.cx, cy: G.cy, w: 600, h: 450 };
  const draw = ease(f, L(scene, 2, 0.1), Math.round(scene.lines[2].frames * 0.8));
  const red = ease(f, L(scene, 3, 0.15), 14);
  const gone = ease(f, L(scene, 3, 0.65), 20);
  const piece = (x1: number, y1: number, x2: number, y2: number, k: string) => <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={red * (1 - gone)} />;
  const X0 = 400, X1 = 1000, Y0 = 235, Y1 = 685, a = 75;
  return (
    <>
      <Stage>
        <Rect g={G} />
        <rect x={X0} y={Y0} width={600} height={450} fill="none" stroke={BLU} strokeWidth={6} strokeDasharray="16 12" opacity={ease(f, L(scene, 0, 0.3), 14)} />
        <Tx x={700} y={160} t="8" color={BLU} op={ease(f, L(scene, 1, 0.3), 10)} />
        <Tx x={336} y={460} t="6" color={BLU} op={ease(f, L(scene, 1, 0.55), 10)} />
        <FullPath k={draw} />
        {[[X0, Y0, 1, 1], [X1, Y0, -1, 1], [X1, Y1, -1, -1], [X0, Y1, 1, -1]].map(([x, y, sx, sy], i) => (
          <g key={i}>{piece(x, y, x + sx * a, y, `h${i}`)}{piece(x, y, x, y + sy * a, `v${i}`)}</g>
        ))}
      </Stage>
      <TexAt x={1100} y={150} tex="2\times(8+6)=28" size={60} start={L(scene, 1, 0.7)} />
      <TexAt x={1100} y={260} tex="4\times 2=8" size={60} color={RED} start={L(scene, 3, 0.55)} />
      <TexAt x={1100} y={380} tex="28-8+2\pi" size={64} start={L(scene, 4, 0.5)} />
      <TexAt x={1100} y={490} tex="=20+2\pi" size={72} color={GRN} start={L(scene, 5, 0.3)} />
      <Pill2 x={1100} y={650} start={L(scene, 6, 0.55)} color={VIO}>shorter than 28</Pill2>
    </>
  );
};

const TCard: React.FC<{ x: number; y: number; letter: string; tex: string; start: number; end?: number; ok?: boolean; size?: number }> = ({ x, y, letter, tex, start, end, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, borderRadius: 22, padding: '8px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.1)', border: `4px solid ${RED}`, whiteSpace: 'nowrap', opacity: o, fontSize: size, fontWeight: 900 }}>
      <span style={{ color: C.muted, fontSize: size * 0.6, marginRight: 14 }}>{letter}</span>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (j: number) => (j === 0 || j === 2 ? 1 : ease(f, L(scene, 0, 0.55 + 0.1 * (j === 1 ? 0 : 1)), 14));
  const missing = 1 - ease(f, L(scene, 0, 0.5), 8);
  const stretch = ease(f, L(scene, 2, 0.55), 14) * (1 - 0);
  const grey = ease(f, L(scene, 3, 0.5), 14);
  const a = 75;
  const pcs: [number, number, number, number][] = [
    [400, 235, 475, 235], [925, 235, 1000, 235], [1000, 235, 1000, 310], [1000, 610, 1000, 685],
    [1000, 685, 925, 685], [475, 685, 400, 685], [400, 685, 400, 610], [400, 310, 400, 235],
  ];
  void a;
  return (
    <>
      <Stage>
        <Rect g={G} />
        {[0, 1, 2, 3].map((j) => <path key={`s${j}`} d={trail(G, ...straight(G, j))} stroke={GRN} strokeWidth={8} fill="none" />)}
        {[0, 1, 2, 3].map((j) => {
          const full = f < L(scene, 1, 0) ? A(j) : 1;
          return (
            <g key={`a${j}`}>
              {j % 2 === 1 && f < L(scene, 0, 0.5) + 40 && <path d={trail(G, ...arcS(G, j))} stroke={RED} strokeWidth={8} strokeDasharray="10 10" fill="none" opacity={missing} />}
              <path d={trail(G, ...arcS(G, j))} stroke={GRN} strokeWidth={8} fill="none" opacity={f < L(scene, 1, 0) ? (j % 2 === 0 ? 1 : 1 - missing) : full} />
            </g>
          );
        })}
        {pcs.map((p, i) => <line key={i} x1={p[0]} y1={p[1]} x2={p[2]} y2={p[3]} stroke={grey > 0.5 ? GREY : RED} strokeWidth={10} strokeLinecap="round" opacity={stretch * (grey > 0.5 ? 0.8 : 1)} />)}
        <Tx x={700} y={165} t="+2" color={RED} size={52} op={stretch * (1 - grey)} />
        <Tx x={1050} y={460} t="+2" color={RED} size={52} op={stretch * (1 - grey)} />
        <Tx x={700} y={742} t="+2" color={RED} size={52} op={stretch * (1 - grey)} />
        <Tx x={350} y={460} t="+2" color={RED} size={52} op={stretch * (1 - grey)} />
        {/* C: a second circle */}
        <g opacity={ease(f, L(scene, 1, 0.45), 12) * (1 - ease(f, L(scene, 2, 0), 10))}>
          <circle cx={1300} cy={480} r={110} fill="none" stroke={GRN} strokeWidth={12} />
          <circle cx={1580} cy={480} r={110} fill="none" stroke={RED} strokeWidth={12} />
          <Cross x={1580} y={480} s={70} op={ease(f, L(scene, 1, 0.75), 10)} />
        </g>
      </Stage>
      <TCard x={1150} y={110} letter="A" tex="20+\pi" start={L(scene, 0, 0)} end={L(scene, 1, 0)} />
      <Note x={1130} y={260} start={L(scene, 0, 0.25)} end={L(scene, 1, 0)} w={740}>only half a circle</Note>
      <Note x={1130} y={340} start={L(scene, 0, 0.7)} end={L(scene, 1, 0)} w={740} color={GRN}>4 quarters = a whole circle</Note>
      <TCard x={1150} y={110} letter="C" tex="20+4\pi" start={L(scene, 1, 0)} end={L(scene, 2, 0)} />
      <Note x={1130} y={650} start={L(scene, 1, 0.8)} end={L(scene, 2, 0)} w={740} color={RED}>2 full circles: one too many</Note>
      <TCard x={1150} y={110} letter="D" tex="28+2\pi" start={L(scene, 2, 0)} end={L(scene, 4, 0)} />
      <TexAt x={1150} y={290} tex="20+8=28" size={64} color={RED} start={L(scene, 3, 0.1)} end={L(scene, 4, 0)} />
      <Note x={1130} y={420} start={L(scene, 3, 0.6)} end={L(scene, 4, 0)} w={740}>the center is already turning</Note>
      <TCard x={1150} y={110} letter="E" tex="28+4\pi" start={L(scene, 4, 0.05)} />
      <TCard x={1150} y={300} letter="C" tex="20+4\pi" start={L(scene, 4, 0.2)} size={52} />
      <TCard x={1150} y={420} letter="D" tex="28+2\pi" start={L(scene, 4, 0.4)} size={52} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Stage>
        <OffFig v />
        <OffLabels v a={L(scene, 0, 0.5)} b={L(scene, 0, 0.8)} c={L(scene, 0, 0.9)} />
      </Stage>
      <NotScale y={690} />
      <QCard scene={scene} variant x={1000} y={120} w={880} />
    </>
  );
};

const VG: Geo = { cx: 560, cy: 500, w: 400, h: 120, r: 80 }; // 40 px per unit (variant, true scale)
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sOn = (j: number) => ease(f, L(scene, 0, 0.35 + 0.12 * j), 14);
  const k = ease(f, L(scene, 1, 0.1), L(scene, 1, 0.45) - L(scene, 1, 0.1));
  const R2: [number, number] = [1640, 540];
  const lastOn = L(scene, 4, 0);
  const two = ease(f, lastOn, 14);
  const main = 1 - two;
  const top = VG.cy - VG.h / 2;
  return (
    <>
      <Stage>
        <g opacity={main}>
          <Rect g={VG} />
          {[0, 1, 2, 3].map((j) => <path key={j} d={trail(VG, ...straight(VG, j))} stroke={GRN} strokeWidth={8} fill="none" opacity={sOn(j)} />)}
          <Tx x={VG.cx} y={top - VG.r - 40} t="10" color={GRN} op={sOn(0)} />
          <Tx x={VG.cx + VG.w / 2 + VG.r + 44} y={VG.cy} t="3" color={GRN} op={sOn(1)} />
          <Tx x={VG.cx} y={VG.cy + VG.h / 2 + VG.r + 44} t="10" color={GRN} op={sOn(2)} />
          <Tx x={VG.cx - VG.w / 2 - VG.r - 44} y={VG.cy} t="3" color={GRN} op={sOn(3)} />
          <g opacity={ease(f, L(scene, 1, 0.05), 10)}>
            {[0, 1, 2, 3].map((j) => <path key={j} d={trail(VG, ...arcS(VG, j))} stroke={GREY} strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" fill="none" />)}
          </g>
        </g>
        <g opacity={ease(f, L(scene, 1, 0.1), 10) * main}>
          <Assemble cx={R2[0]} cy={R2[1]} r={80} d={80} k={k} sw={14} />
        </g>
        {/* last line: a small and a wide coin on the same sides */}
        <g opacity={two}>
          <Rect g={VG} />
          <line x1={VG.cx - VG.w / 2} y1={top - 40} x2={VG.cx + VG.w / 2} y2={top - 40} stroke={GRN} strokeWidth={8} />
          <line x1={VG.cx - VG.w / 2} y1={top - 80} x2={VG.cx + VG.w / 2} y2={top - 80} stroke={VIO} strokeWidth={8} />
          <Coin x={VG.cx - VG.w / 2} y={top - 40} r={40} spin={0} />
          <Coin x={VG.cx + VG.w / 2} y={top - 80} r={80} spin={0.5} />
          <Tx x={VG.cx} y={top - 140} t="10" color={GRN} />
        </g>
      </Stage>
      <TexAt x={1000} y={150} tex="10+3+10+3=26" size={60} start={L(scene, 0, 0.75)} end={lastOn} />
      <TexAt x={1000} y={250} tex="2\pi\times 2=4\pi" size={60} start={L(scene, 1, 0.6)} end={lastOn} />
      <div style={{ position: 'absolute', left: 1050, top: 340, fontSize: 130, fontWeight: 900, color: RED, opacity: ease(f, L(scene, 2, 0.3), 10) * (1 - ease(f, L(scene, 3, 0), 8)) * main }}>?</div>
      <TexAt x={1000} y={380} tex="26+4\pi" size={88} color={GRN} start={L(scene, 3, 0.15)} end={lastOn} />
      <Note x={880} y={150} start={lastOn + 8} w={900} size={46}>same sides, same straight parts</Note>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ss = (j: number) => ease(f, L(scene, 0, 0.1 + 0.1 * j), 14);
  const k = ease(f, L(scene, 0, 0.6), L(scene, 0, 0.95) - L(scene, 0, 0.6));
  const mid = 1 - ease(f, L(scene, 2, 0), 10);
  const P: [number, number] = [1400, 560], Z = 150;
  const a = -PI / 4;
  const c: [number, number] = [P[0] + Z * Math.cos(a), P[1] + Z * Math.sin(a)];
  const sw = ease(f, L(scene, 1, 0.1), 14);
  return (
    <>
      <Stage>
        <g opacity={mid}>
          <g opacity={1 - 0.7 * ease(f, L(scene, 1, 0), 10)}>
            <Rect g={G} />
            {[0, 1, 2, 3].map((j) => <path key={j} d={trail(G, ...straight(G, j))} stroke={GRN} strokeWidth={8} fill="none" opacity={ss(j)} />)}
            {[0, 1, 2, 3].map((j) => <path key={j} d={trail(G, ...arcS(G, j))} stroke={VIO} strokeWidth={8} fill="none" opacity={ease(f, L(scene, 0, 0.55), 12) * (1 - k)} />)}
          </g>
          <g opacity={ease(f, L(scene, 0, 0.6), 10) * (1 - ease(f, L(scene, 1, 0), 10))}>
            <Assemble cx={1440} cy={460} r={150} d={110} k={k} sw={14} />
          </g>
          <g opacity={sw}>
            <polygon points="1130,560 1400,560 1400,830 1130,830" fill={RECT} />
            <polyline points="1130,560 1400,560 1400,830" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d={arcD(P[0], P[1], Z, -PI / 2, 0)} stroke={GRN} strokeWidth={10} fill="none" />
            <Coin x={c[0]} y={c[1]} r={Z} spin={a + PI / 2} />
            <line x1={P[0]} y1={P[1]} x2={c[0]} y2={c[1]} stroke={INK} strokeWidth={6} />
            <circle cx={P[0]} cy={P[1]} r={13} fill={INK} />
            <Tx x={P[0] + 70 * Math.cos(a) - 28} y={P[1] + 70 * Math.sin(a) - 30} t="1" />
          </g>
        </g>
      </Stage>
      <Chime start={L(scene, 3, 1) - 6} />
      <SignOff start={L(scene, 2, 0.1)} text="See you on the next lap!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-sides': Sides,
  'sol1-corners': Corners,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Thumb: off-scale rectangle, the coin on top with its center dot; labels 6, 4, 1. No path, no arcs, no choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Follow the', <span key="a" style={{ color: RED }}>Dot?</span>]}>
    <svg width={640} height={640} viewBox="0 0 620 640">
      <rect x={110} y={330} width={400} height={240} fill={RECT} stroke={INK} strokeWidth={8} />
      <circle cx={310} cy={210} r={120} fill={VIO} fillOpacity={0.25} stroke={VIO} strokeWidth={8} />
      <line x1={310} y1={210} x2={430} y2={210} stroke={INK} strokeWidth={6} strokeDasharray="10 8" />
      <circle cx={310} cy={210} r={22} fill={AMB} stroke="#fff" strokeWidth={6} />
      <Tx x={372} y={170} t="1" size={60} />
      <Tx x={310} y={610} t="6" size={64} color={GRN} />
      <Tx x={565} y={450} t="4" size={64} color={VIO} />
    </svg>
  </ThumbFrame>
);
