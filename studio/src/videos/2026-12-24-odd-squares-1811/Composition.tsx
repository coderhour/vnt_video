import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, at as atLine, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Choices, Mark } from '../../lib/ui';

export const SLUG = '2026-12-24-odd-squares-1811';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281'; // tiles
const GRN2 = '#5ad8ab';
const ORG = '#f59e0b'; // leftover / centre tile
const PUR = '#7b61ff';
const PUR2 = '#cfc6ff';
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const T = String.raw;
const col = (c: string, t: string) => T`{\color{${c}}${t}}`;

// ---------- helpers ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>
  );
};
const Sv: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);
/** Fading group inside an <svg> (H is a div and can't go there). */
const G: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return q <= 0 ? null : <g opacity={q}>{children}</g>;
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 60, color = INK, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const TxH: React.FC<{ x: number; y: number; tex: string; t?: number; out?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, t = 0, out, size, color, center }) => (
  <H t={t} out={out}>
    <Tx x={x} y={y} tex={tex} size={size} color={color} center={center} />
  </H>
);
const Tag: React.FC<{ x: number; y: number; t?: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t = 0, out, color = INK, size = 52, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number; center?: boolean }> = ({ x, y, w, children, border, size = 50, t = 0, out, center }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '18px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Pill: React.FC<{ x: number; y: number; t: number; color: string; size?: number; out?: number; children: React.ReactNode }> = ({ x, y, t, color, size = 48, out, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '2px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);
const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);
const MkAt: React.FC<{ x: number; y: number; ok: boolean; t: number; size?: number; out?: number }> = ({ x, y, ok, t, size, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y }}>
      <Mk ok={ok} size={size} />
    </div>
  </H>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- patios (tile squares) ----------
const SIDES = [1, 3, 5, 7, 9];
const PX = (i: number) => 430 + SIDES.slice(0, i).reduce((a, s) => a + s * 36, 0) + 40 * i;
const PCX = (i: number) => PX(i) + (SIDES[i] * 36) / 2;
/** One square of tiles, bottom-aligned at yb. Tile j appears at t0 + j*per (t0 < -500: all there). */
const TileSq: React.FC<{ side: number; cell: number; x: number; yb: number; t0?: number; per?: number; fill?: string }> = ({ side, cell, x, yb, t0 = -1000, per = 0.9, fill = GRN }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(side * side).map((j) => {
        const p = ease(f, t0 + j * per, 6);
        if (p <= 0) return null;
        const r = Math.floor(j / side);
        const c = j % side;
        const s = cell - 2;
        return <rect key={j} x={x + c * cell + (1 - p) * (s / 2)} y={yb - side * cell + r * cell + (1 - p) * (s / 2)} width={s * p} height={s * p} rx={3} fill={fill} />;
      })}
    </>
  );
};
const Patios: React.FC<{ t0?: number; lift?: Record<number, number>; opacity?: number }> = ({ t0 = -1000, lift = {}, opacity = 1 }) => (
  <Sv>
    <g opacity={opacity}>
      {SIDES.map((s, i) => (
        <g key={i} transform={`translate(0 ${-(lift[i] ?? 0)})`}>
          <TileSq side={s} cell={36} x={PX(i)} yb={700} t0={t0 + i * 8} />
        </g>
      ))}
    </g>
  </Sv>
);

// ---------- to-scale bar ----------
const BX = (t: number) => 110 + 0.7 * t;
const cum = (n: number) => (n * (2 * n - 1) * (2 * n + 1)) / 3; // 1 + 9 + ... + (2n-1)^2
/** Segment i = the square of odd number 2i+1, from cum(i) to cum(i+1). */
const BarSeg: React.FC<{ i: number; y: number; h: number; t: number; red?: boolean; out?: number }> = ({ i, y, h, t, red, out }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (p <= 0) return null;
  const x0 = BX(cum(i));
  const w = BX(cum(i + 1)) - x0;
  return <rect x={x0} y={y - (1 - p) * 70} width={Math.max(0.6, w - 1.2)} height={h} fill={red ? RED : i % 2 ? GRN2 : GRN} opacity={p} />;
};
const Target: React.FC<{ y1: number; y2: number; t?: number }> = ({ y1, y2, t = 0 }) => {
  const f = useCurrentFrame();
  return <line x1={BX(1811)} x2={BX(1811)} y1={y1} y2={y2} stroke={INK} strokeWidth={4} strokeDasharray="10 8" opacity={ease(f, t, 10)} />;
};

// ---------- pinwheel ----------
type Cell = [number, number];
/** The 8 staircases of a (2m+1) square, in "going round" order (matches verify.py's pinwheel(m)). */
const pinwheel = (m: number): Cell[][] => {
  const sets = [false, true].map((flip) => {
    let cells: Cell[] = [];
    for (let r = 0; r < m; r++) for (let c = 0; c <= m; c++) if (c > r === flip) cells.push([r, c]);
    const out: Cell[][] = [];
    for (let k = 0; k < 4; k++) {
      out.push(cells);
      cells = cells.map(([r, c]): Cell => [c, 2 * m - r]);
    }
    return out;
  });
  return [0, 1, 2, 3].flatMap((k) => [sets[0][k], sets[1][k]]);
};
const Pinwheel: React.FC<{ m: number; cell: number; x: number; y: number; centerT: number; stairT: (k: number) => number; opacity?: number }> = ({ m, cell, x, y, centerT, stairT, opacity = 1 }) => {
  const f = useCurrentFrame();
  const n = 2 * m + 1;
  const st = pinwheel(m);
  const who = new Map<string, number>();
  st.forEach((cs, k) => cs.forEach(([r, c]) => who.set(`${r},${c}`, k)));
  return (
    <Sv>
      <g opacity={opacity}>
        {range(n).flatMap((r) =>
          range(n).map((c) => {
            const k = who.get(`${r},${c}`);
            const center = r === m && c === m;
            const p = center ? ease(f, centerT, 8) : k === undefined ? 0 : ease(f, stairT(k), 10);
            const top = center ? ORG : k !== undefined && k % 2 ? PUR2 : PUR;
            return (
              <g key={`${r}-${c}`}>
                <rect x={x + c * cell} y={y + r * cell} width={cell - 2} height={cell - 2} rx={4} fill={GRN} />
                {p > 0 && <rect x={x + c * cell} y={y + r * cell} width={cell - 2} height={cell - 2} rx={4} fill={top} opacity={p} />}
              </g>
            );
          }),
        )}
      </g>
    </Sv>
  );
};
const Stair: React.FC<{ m: number; cell: number; x: number; yb: number; color: string }> = ({ m, cell, x, yb, color }) => (
  <>
    {range(m).flatMap((r) =>
      range(r + 1).map((c) => <rect key={`${r}-${c}`} x={x + c * cell} y={yb - m * cell + r * cell} width={cell - 2} height={cell - 2} rx={3} fill={color} />),
    )}
  </>
);

// ---------- question card ----------
const QCard: React.FC<{ scene: Scene; marks?: boolean; choices?: boolean; variant?: boolean }> = ({ scene, marks = true, choices = true, variant }) => {
  const f = useCurrentFrame();
  // pause cards have a single line: everything is already on screen
  const at = (s: Scene, i: number, t: number) => (s.kind === 'pause' ? 0 : atLine(s, i, t));
  const m = (on: number, children: React.ReactNode) => (marks ? <Mark on={on}>{children}</Mark> : <>{children}</>);
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 140, width: 1640, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 50px', fontSize: 56, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: ease(f, 0, 10) }}>
        What is the {m(at(scene, 0, 0.55), 'largest number')} of {m(at(scene, 0, 0.7), 'different')} {m(at(scene, 0, 0.85), 'odd')} positive integers whose {m(at(scene, 1, 0.45), variant ? 'squares add up to 1410' : 'squares add up to 1811')}?
      </div>
      {choices && <Choices x={608} y={430} start={(i) => at(scene, 2, 0.1 + i * 0.16)} items={['3', '7', '9', '10', '11'].map((v) => <span key={v}>{v}</span>)} />}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sideT = (i: number) => at(scene, 1, 0.1 + i * 0.15);
  return (
    <>
      <Patios t0={0} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 140, textAlign: 'center', fontSize: 110, fontWeight: 900, ...fadeUp(f, 0) }}>
        <span style={{ color: GRN }}>1811</span> tiles
      </div>
      {SIDES.map((s, i) => (
        <TxH key={i} x={PCX(i)} y={716} tex={String(s)} t={sideT(i)} size={60} center />
      ))}
      <Tag x={1560} y={620} t={at(scene, 1, 0.8)} size={90}>…</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => <QCard scene={scene} />;

const Asked: SceneComponent = ({ scene }) => {
  const lbl = ['1^2 = 1', '3^2 = 9', '5^2 = 25', '7^2 = 49', '9^2 = 81'];
  return (
    <>
      <H t={0} out={at(scene, 2, 0)}>
        <PatiosLifted scene={scene} lbl={lbl} />
      </H>
      <Tag x={960} y={170} t={at(scene, 0, 0.6)} out={at(scene, 1, 0)} center size={56}>each one used once</Tag>
      <TxH x={960} y={210} tex={T`9 + 25 = 34`} t={at(scene, 1, 0.45)} out={at(scene, 2, 0)} size={84} center />
      <Pill x={1240} y={222} t={at(scene, 1, 0.75)} out={at(scene, 2, 0)} color={PUR}>
        2 squares
      </Pill>
      <TxH x={960} y={300} tex={T`\square + \square + \cdots + \square = ${col(GRN, '1811')}`} t={at(scene, 2, 0.1)} size={88} center />
      <Tag x={1390} y={230} t={at(scene, 2, 0.35)} color={GRN} center size={52}>exactly</Tag>
      <Tag x={780} y={430} t={at(scene, 2, 0.65)} color={PUR} center size={52}>as many as possible</Tag>
    </>
  );
};
/** Asked scene's patios: all five (so never exactly three) with the 9 and 25 patios lifting on L1. */
const PatiosLifted: React.FC<{ scene: Scene; lbl: string[] }> = ({ scene, lbl }) => {
  const f = useCurrentFrame();
  const l = 60 * ease(f, at(scene, 1, 0.1), 14);
  return (
    <>
      <Patios lift={{ 1: l, 2: l }} />
      {lbl.map((s, i) => (
        <Tx key={i} x={PCX(i)} y={i % 2 ? 782 : 716} tex={s} size={48} center />
      ))}
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} />
    <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.6)', transformOrigin: '0 0' }}>
      <Countdown scene={scene} seconds={5} x={1600} y={1160} tick={TICK} />
    </div>
  </>
);

const Sol1Fit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const BY = 430;
  const BH = 90;
  const tS = (i: number) => {
    if (i < 9) return at(scene, 0, 0.1 + (i / 9) * 0.7);
    if (i === 9) return at(scene, 1, 0.2);
    if (i === 10) return at(scene, 1, 0.65);
    return at(scene, 2, 0.35);
  };
  const n = range(11).filter((i) => f >= tS(i) + 6).length;
  const dimOut = at(scene, 3, 0);
  const lensT = at(scene, 3, 0.3);
  const L = 1060; // lens left
  const lx = (t: number) => L + (t - 1730) * 4.2;
  return (
    <>
      <Sv>
        {range(11).map((i) => (
          <BarSeg key={i} i={i} y={BY} h={BH} t={tS(i)} />
        ))}
        <BarSeg i={11} y={BY} h={BH} t={at(scene, 2, 0.3)} red out={at(scene, 2, 0.9)} />
        <Target y1={BY - 60} y2={BY + BH + 10} />
        <G t={lensT}>
          <line x1={BX(1771)} y1={BY + BH} x2={lx(1771)} y2={640} stroke={C.muted} strokeWidth={3} strokeDasharray="8 6" />
          <line x1={BX(1811)} y1={BY + BH} x2={lx(1811)} y2={640} stroke={C.muted} strokeWidth={3} strokeDasharray="8 6" />
          <rect x={L} y={640} width={600} height={110} rx={14} fill={C.card} stroke={C.line} strokeWidth={4} />
          <rect x={L + 4} y={655} width={lx(1771) - L - 4} height={80} fill={GRN2} />
          <rect x={lx(1771)} y={655} width={lx(1811) - lx(1771)} height={80} fill={ORG} />
          <line x1={lx(1811)} y1={635} x2={lx(1811)} y2={755} stroke={INK} strokeWidth={5} strokeDasharray="10 8" />
        </G>
      </Sv>
      <Tag x={110} y={240} size={62}>
        {n} squares <span style={{ color: C.muted, fontSize: 48 }}>· total {cum(n)}</span>
      </Tag>
      <TxH x={BX(1811)} y={BY - 130} tex={T`1811`} size={56} center />
      <TxH x={BX(1330)} y={BY + 105} tex={T`1330`} t={at(scene, 1, 0.3)} out={dimOut} size={54} center />
      <TxH x={BX(1771)} y={BY + 105} tex={T`1771`} t={at(scene, 1, 0.8)} out={dimOut} size={54} center color={GRN} />
      <TxH x={BX(2300)} y={BY + 105} tex={T`2300`} t={at(scene, 2, 0.4)} out={at(scene, 2, 0.9)} size={54} center color={RED} />
      <MkAt x={BX(2300) - 90} y={BY + 20} ok={false} t={at(scene, 2, 0.5)} out={at(scene, 2, 0.9)} />
      <Pill x={1000} y={235} t={at(scene, 2, 0.75)} out={dimOut} color={PUR}>
        at most 11
      </Pill>
      <TxH x={900} y={150} tex={T`1811 - 1771 = ${col(ORG, '40')}`} t={at(scene, 3, 0.1)} size={64} />
      <TxH x={lx(1790)} y={760} tex={T`40`} t={lensT} size={56} center color={ORG} />
    </>
  );
};

const Sol1Eleven: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drop = ease(f, at(scene, 0, 0.45), 16);
  const chipX = (i: number) => 110 + i * 88;
  const barY = 620;
  const arcT = at(scene, 2, 0.6);
  return (
    <>
      <Tag x={110} y={160} size={48} color={C.muted}>
        11 squares
      </Tag>
      <MkAt x={400} y={160} ok={false} t={at(scene, 2, 0.85)} size={50} />
      <H t={0}>
        {range(11).map((i) => {
          const v = 2 * i + 1;
          const t = at(scene, 0, 0.05 + i * 0.03);
          const q = ease(f, t, 10);
          const isLast = i === 10;
          return (
            <div key={i} style={{ position: 'absolute', left: chipX(i), top: 250 + (isLast ? drop * 110 : 0), width: 80, height: 80, borderRadius: 18, background: GRN, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: q * (isLast ? 1 - drop : 1), transform: `scale(${0.6 + 0.4 * q})` }}>
              {v}
            </div>
          );
        })}
      </H>
      <H t={at(scene, 0, 0.6)}>
        <div style={{ position: 'absolute', left: chipX(10), top: 250, width: 330, height: 80, boxSizing: 'border-box', borderRadius: 18, border: `5px dashed ${PUR}`, color: PUR, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>23 or more</div>
      </H>
      <TxH x={chipX(10) + 165} y={345} tex={T`23^2 = 529`} t={at(scene, 1, 0.1)} size={60} center />
      <H t={at(scene, 1, 0.5)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M110 345 Q110 365 130 365 L ${chipX(5) + 40 - 20} 365 Q ${chipX(5) + 40} 365 ${chipX(5) + 40} 380 Q ${chipX(5) + 40} 365 ${chipX(5) + 60} 365 L ${chipX(9) + 60} 365 Q ${chipX(9) + 80} 365 ${chipX(9) + 80} 345`} stroke={GRN} strokeWidth={6} fill="none" strokeLinecap="round" />
        </svg>
      </H>
      <TxH x={chipX(5) + 40} y={385} tex={T`\text{other ten} \ge 1330`} t={at(scene, 1, 0.55)} size={54} center />
      <TxH x={110} y={490} tex={T`1330 + 529 = 1859`} t={at(scene, 2, 0.15)} size={72} />
      <Sv>
        <G t={at(scene, 2, 0.15)}>
          <rect x={BX(0)} y={barY} width={BX(1771) - BX(0)} height={50} fill={GRN} />
        </G>
        <Target y1={barY - 90} y2={barY + 60} t={at(scene, 2, 0.4)} />
        <G t={arcT}>
          <rect x={BX(1859) - 4} y={barY - 14} width={8} height={78} fill={RED} />
          <path d={`M${BX(1771)} ${barY} Q${(BX(1771) + BX(1859)) / 2} ${barY - 95} ${BX(1859)} ${barY - 6}`} stroke={PUR} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d={`M${BX(1859) - 20} ${barY - 24} L${BX(1859)} ${barY - 4} L${BX(1859) + 4} ${barY - 32}`} stroke={PUR} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </G>
      </Sv>
      <TxH x={BX(1811)} y={barY - 150} tex={T`1811`} t={at(scene, 2, 0.4)} size={52} center />
      <TxH x={BX(1771) - 20} y={barY + 68} tex={T`1771`} t={arcT} size={52} center />
      <TxH x={BX(1859) + 30} y={barY + 128} tex={T`\ge 1859`} t={arcT} size={52} center color={RED} />
    </>
  );
};

const Sol1Eight: SceneComponent = ({ scene }) => {
  const rows = [
    [9, 1],
    [25, 3],
    [49, 6],
    [81, 10],
  ];
  const strip = (vals: number[], y: number, t: number, tags: [string, number][]) => (
    <>
      {vals.map((v, i) => {
        const even = v % 2 === 0;
        return (
          <H key={v + '' + y} t={t + i * 4}>
            <div style={{ position: 'absolute', left: 1000 + i * 118, top: y, width: 100, height: 90, boxSizing: 'border-box', borderRadius: 18, background: even ? PUR : C.card, border: `5px solid ${even ? PUR : C.line}`, color: even ? '#fff' : INK, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
          </H>
        );
      })}
      {tags.map(([s, i], k) => (
        <Tag key={k} x={1000 + i * 118} y={y + (s === 'even' ? 100 : -56)} t={t + 14 + k * 3} color={PUR} size={48}>
          {s}
        </Tag>
      ))}
    </>
  );
  return (
    <>
      <H t={0} out={at(scene, 1, 0)}>
        <div style={{ position: 'absolute', left: 760, top: 270, width: 400, height: 190, borderRadius: 40, background: C.card, border: `7px solid ${PUR}`, color: PUR, fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>10 ?</div>
      </H>
      {rows.map(([sq, k], i) => (
        <TxH key={i} x={140} y={210 + i * 100} tex={T`${sq} = 8 \times ${k} ${col(ORG, '{}+ 1')}`} t={at(scene, 1, 0.1 + i * 0.22)} size={60} />
      ))}
      <TxH x={1000} y={200} tex={T`n^2 - 1 = (n-1)(n+1)`} t={at(scene, 2, 0.4)} size={62} />
      {strip([6, 7, 8], 365, at(scene, 3, 0.1), [['even', 0], ['multiple of 4', 2], ['even', 2]])}
      {strip([8, 9, 10], 585, at(scene, 3, 0.45), [['multiple of 4', 0], ['even', 2]])}
      <TxH x={140} y={650} tex={T`6 \times 8 = 48 = 8 \times 6`} t={at(scene, 4, 0.2)} size={58} />
      <TxH x={140} y={740} tex={T`n^2 = (\text{multiple of } 8) ${col(ORG, '{}+ 1')}`} t={at(scene, 4, 0.55)} size={58} />
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = at(scene, 0, 0.35);
  const fall = ease(f, k, 40);
  const out2 = at(scene, 2, 0);
  const dotX = (i: number) => 300 + i * 70;
  return (
    <>
      <H t={0} out={out2}>
        <Sv>
          {range(10).map((i) => {
            const bx = 150 + i * 150;
            const o = ease(f, at(scene, 0, 0.02 + i * 0.015), 10);
            const dx = bx + 100 + (dotX(i) - (bx + 100)) * fall;
            const dy = 280 + 30 + (480 - 310) * fall;
            return (
              <g key={i} opacity={o}>
                <rect x={bx} y={240} width={110} height={110} rx={10} fill={GRN} />
                <circle cx={dx} cy={dy} r={fall < 1 ? 24 : 22} fill={ORG} />
              </g>
            );
          })}
          <G t={at(scene, 0, 0.6)}>
            <rect x={dotX(0) - 36} y={430} width={dotX(7) - dotX(0) + 72} height={100} rx={26} fill="none" stroke={PUR} strokeWidth={7} />
          </G>
        </Sv>
        <Tag x={dotX(0) - 36 + 170} y={545} t={at(scene, 0, 0.65)} color={PUR} size={50}>
          8 bundle
        </Tag>
        <Tag x={dotX(8) - 20} y={545} t={at(scene, 0, 0.7)} color={ORG} size={50}>
          2 left
        </Tag>
        <TxH x={140} y={610} tex={T`10 = 8 + 2`} t={at(scene, 0, 0.75)} size={72} />
      </H>
      <TxH x={140} y={720} tex={T`1811 = 8 \times 226 + ${col(RED, '3')}`} t={at(scene, 1, 0.1)} size={72} />
      <Pill x={900} y={728} t={at(scene, 1, 0.55)} color={PUR}>
        needs remainder 3
      </Pill>
      <Tag x={140} y={170} t={at(scene, 2, 0.05)} size={52} color={C.muted}>
        number of squares
      </Tag>
      {[3, 11, 19].map((v, i) => (
        <H key={v} t={at(scene, 2, 0.15 + i * 0.22)}>
          <div style={{ position: 'absolute', left: 240 + i * 440, top: 280, width: 170, height: 120, borderRadius: 26, background: C.card, border: `6px solid ${PUR}`, color: INK, fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
          {i < 2 && <div style={{ position: 'absolute', left: 430 + i * 440, top: 296, fontSize: 52, fontWeight: 900, color: PUR, width: 240, textAlign: 'center' }}>+8 →</div>}
        </H>
      ))}
      <Tag x={1520} y={290} t={at(scene, 2, 0.8)} size={90} color={C.muted}>
        …
      </Tag>
      <MkAt x={1173} y={220} ok={false} t={at(scene, 3, 0.2)} size={64} />
      <Tag x={1205} y={415} t={at(scene, 3, 0.25)} color={RED} size={48} center>
        more than 11
      </Tag>
      <MkAt x={733} y={220} ok={false} t={at(scene, 3, 0.55)} size={64} />
      <Tag x={765} y={415} t={at(scene, 3, 0.6)} color={RED} size={48} center>
        1771 or ≥ 1859
      </Tag>
    </>
  );
};

const Sol1Trio: SceneComponent = ({ scene }) => (
  <>
    <TxH x={140} y={200} tex={T`43^2 = 1849`} t={at(scene, 0, 0.05)} size={58} />
    <MkAt x={720} y={206} ok={false} t={at(scene, 0, 0.2)} size={56} />
    <Tag x={800} y={206} t={at(scene, 0, 0.2)} size={46} color={RED}>
      too big
    </Tag>
    <TxH x={140} y={310} tex={T`41^2 = 1681`} t={at(scene, 0, 0.45)} size={62} />
    <TxH x={140} y={420} tex={T`1811 - 1681 = 130`} t={at(scene, 0, 0.75)} size={62} />
    <TxH x={140} y={530} tex={T`130 = 121 + 9 = 11^2 + 3^2`} t={at(scene, 1, 0.3)} size={62} />
    <TxH x={140} y={650} tex={T`3^2 + 11^2 + 41^2 = 9 + 121 + 1681 = 1811`} t={at(scene, 2, 0.2)} size={58} />
    <Tag x={140} y={770} t={at(scene, 2, 0.5)} size={48} color={C.muted}>
      other trios work too, like 1, 17, 39
    </Tag>
    <Answer x={1620} y={330} value="3" start={at(scene, 2, 0.97)} chime={CHIME} />
    <H t={at(scene, 2, 0.97)}>
      <div style={{ position: 'absolute', left: 1500, top: 490, width: 240, textAlign: 'center', background: OK, color: '#fff', borderRadius: 24, fontSize: 46, fontWeight: 900, padding: '6px 0' }}>Choice A</div>
    </H>
  </>
);

const Sol2Pinwheel: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tr = at(scene, 1, 0);
  const stT5 = (k: number) => at(scene, 1, 0.3 + (k / 8) * 0.65);
  const stT7 = (k: number) => at(scene, 2, 0.45 + (k / 8) * 0.3);
  const o3 = 1 - 0.65 * ease(f, at(scene, 3, 0), 12);
  const p5 = fadeTo(f, at(scene, 2, 0.1), 0, 10);
  const p7 = ease(f, at(scene, 2, 0.1), 10);
  const tri = [1, 3, 6, 10];
  const xs = [818, 976, 1154, 1372];
  const left = -227 * ease(f, at(scene, 3, 0), 14); // make room for the staircase row
  return (
    <>
      <div style={{ transform: `translateX(${left}px)` }}>
        <Pinwheel m={2} cell={110} x={345} y={185} centerT={tr} stairT={stT5} opacity={p5} />
        <Pinwheel m={3} cell={78} x={347} y={187} centerT={at(scene, 2, 0.35)} stairT={stT7} opacity={p7 * o3} />
      </div>
      <TxH x={1020} y={300} tex={T`25 = 1 + 8 \times 3`} t={at(scene, 1, 0.8)} out={at(scene, 2, 0.1)} size={74} />
      <TxH x={1020} y={300} tex={T`49 = 1 + 8 \times 6`} t={at(scene, 2, 0.8)} out={at(scene, 3, 0.1)} size={74} />
      <Tag x={1050} y={620} t={at(scene, 1, 0.8)} out={at(scene, 2, 0.1)} size={48} color={C.muted}>
        8 staircases, 3 tiles each
      </Tag>
      <Tag x={1000} y={210} t={at(scene, 3, 0.1)} color={PUR} size={56}>
        triangular numbers
      </Tag>
      {tri.map((v, i) => (
        <H key={v} t={at(scene, 3, 0.2 + i * 0.12)}>
          <Sv>
            <Stair m={i + 1} cell={44} x={xs[i]} yb={560} color={i % 2 ? PUR2 : PUR} />
          </Sv>
          <Tx x={xs[i] + ((i + 1) * 44) / 2} y={575} tex={String(v)} size={62} center />
          <Tag x={xs[i] + ((i + 1) * 44) / 2} y={655} size={48} color={C.muted} center>
            side {2 * i + 3}
          </Tag>
        </H>
      ))}
      <H t={at(scene, 3, 0.75)}>
        <Sv>
          <rect x={1669} y={560 - 44} width={42} height={42} rx={3} fill={ORG} />
        </Sv>
        <Tx x={1690} y={575} tex={T`0`} size={62} center />
        <Tag x={1690} y={655} size={48} color={ORG} center>
          side 1
        </Tag>
      </H>
    </>
  );
};

const Sol2Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cs = [10, 9, 8, 7, 6, 5, 4];
  return (
    <>
      <Tag x={110} y={130} size={50} color={C.muted} out={at(scene, 3, 0)}>
        11 squares
      </Tag>
      <MkAt x={400} y={132} ok={false} t={at(scene, 2, 0.75)} size={50} out={at(scene, 3, 0)} />
      <TxH x={110} y={210} tex={T`1811 - 11 = 1800`} t={at(scene, 0, 0.1)} out={at(scene, 2, 0)} size={62} />
      <TxH x={110} y={310} tex={T`1800 \div 8 = 225`} t={at(scene, 0, 0.5)} out={at(scene, 2, 0)} size={62} />
      <Tag x={110} y={405} t={at(scene, 0, 0.8)} out={at(scene, 2, 0)} size={44} color={PUR}>
        one staircase from each square
      </Tag>
      <TxH x={110} y={480} tex={T`0+1+3+6+10+15+21+28+36+45+55 = 220`} t={at(scene, 1, 0.15)} out={at(scene, 2, 0)} size={56} />
      <Pill x={110} y={590} t={at(scene, 1, 0.7)} out={at(scene, 2, 0)} color={RED}>
        5 short
      </Pill>
      <TxH x={110} y={210} tex={T`\text{eleventh} \ge 66`} t={at(scene, 2, 0.15)} out={at(scene, 3, 0)} size={62} />
      <TxH x={110} y={310} tex={T`\text{other ten} \ge 165`} t={at(scene, 2, 0.45)} out={at(scene, 3, 0)} size={62} />
      <TxH x={110} y={430} tex={T`66 + 165 = 231 > 225`} t={at(scene, 2, 0.65)} out={at(scene, 3, 0)} size={78} />
      <TxH x={110} y={200} tex={T`1811 - 10 = 1801`} t={at(scene, 3, 0.02)} out={at(scene, 4, 0)} size={62} />
      <Pill x={820} y={208} t={at(scene, 3, 0.08)} out={at(scene, 4, 0)} color={RED}>
        not a multiple of 8
      </Pill>
      <Tag x={110} y={405} t={at(scene, 3, 0.1)} out={at(scene, 4, 0)} size={44} color={C.muted}>
        squares →
      </Tag>
      {cs.map((k, i) => {
        const t = at(scene, 3, 0.15 + i * 0.1);
        const x = 420 + i * 165;
        return (
          <H key={k} t={at(scene, 3, 0.1)} out={at(scene, 4, 0)}>
            <div style={{ position: 'absolute', left: x, top: 390, width: 120, height: 84, borderRadius: 20, background: C.card, border: `5px solid ${PUR}`, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{k}</div>
            <Tx x={x + 60} y={495} tex={String(1811 - k)} size={50} center />
            <div style={{ position: 'absolute', left: x + 33, top: 322, opacity: ease(f, t, 8) }}>
              <Mk ok={false} size={54} />
            </div>
          </H>
        );
      })}
      <Tag x={110} y={505} t={at(scene, 3, 0.1)} out={at(scene, 4, 0)} size={44} color={C.muted}>
        tiles left →
      </Tag>
      <Tag x={110} y={630} t={at(scene, 3, 0.8)} out={at(scene, 4, 0)} size={48} color={PUR}>
        next multiple of 8 is 1808
      </Tag>
      <TxH x={110} y={210} tex={T`1811 - 3 = 1808 = 8 \times 226`} t={at(scene, 4, 0.05)} out={at(scene, 5, 0)} size={66} />
      <TxH x={110} y={380} tex={T`\underbrace{1}_{3} + \underbrace{15}_{11} + \underbrace{210}_{41} = 226`} t={at(scene, 4, 0.4)} out={at(scene, 5, 0)} size={72} />
      <MkAt x={1280} y={398} ok t={at(scene, 4, 0.93)} out={at(scene, 5, 0)} size={70} />
      <Chime at={at(scene, 4, 0.98)} />
      <Card x={160} y={310} w={780} t={at(scene, 5, 0.1)} border={PUR} size={50} center>
        Like pictures?
        <br />
        <span style={{ color: PUR }}>→ Solution 2</span>
      </Card>
      <Card x={980} y={310} w={780} t={at(scene, 5, 0.5)} border={GRN} size={50} center>
        In a contest?
        <br />
        <span style={{ color: GRN }}>→ Solution 1</span>
      </Card>
    </>
  );
};

const TrapHead: React.FC<{ t: number; out?: number; label: string; v: string }> = ({ t, out, label, v }) => (
  <Pill x={110} y={150} t={t} out={out} color={RED} size={54}>
    Choice {label}: {v}
  </Pill>
);
const Traps: SceneComponent = ({ scene }) => {
  const barY = 560;
  const o1 = at(scene, 2, 0);
  const o2 = at(scene, 3, 0);
  const o3 = at(scene, 4, 0);
  const o4 = at(scene, 5, 0);
  const row = (y: number, t: number, out: number, tex: string, ok?: boolean, size = 60) => (
    <>
      <TxH x={170} y={y} tex={tex} t={t} out={out} size={size} />
      {ok !== undefined && <MkAt x={110} y={y + 4} ok={ok} t={t} out={out} size={50} />}
    </>
  );
  return (
    <>
      <TrapHead t={0} out={o1} label="E" v="11" />
      {row(260, at(scene, 0, 0.45), o1, T`\text{remainder } 3`, true)}
      {row(360, at(scene, 0, 0.75), o1, T`1771 \le 1811`, true)}
      <Sv>
        <G t={at(scene, 1, 0.1)} out={o1}>
          <rect x={BX(0)} y={barY} width={BX(1771) - BX(0)} height={50} fill={GRN} />
          <Target y1={barY - 70} y2={barY + 60} />
          <rect x={BX(1859) - 4} y={barY - 12} width={8} height={74} fill={RED} />
        </G>
      </Sv>
      <TxH x={BX(1771) - 30} y={barY + 68} tex={T`1771`} t={at(scene, 1, 0.3)} out={o1} size={52} center />
      <TxH x={BX(1811)} y={barY - 140} tex={T`1811`} t={at(scene, 1, 0.5)} out={o1} size={52} center />
      <TxH x={BX(1859) + 40} y={barY + 120} tex={T`\ge 1859`} t={at(scene, 1, 0.3)} out={o1} size={52} center color={RED} />
      <MkAt x={BX(1811) - 170} y={barY - 138} ok={false} t={at(scene, 1, 0.75)} out={o1} size={60} />

      <TrapHead t={at(scene, 2, 0)} out={o2} label="D" v="10" />
      {row(260, at(scene, 2, 0.2), o2, T`11 - 1 = 10 \;?`)}
      {row(370, at(scene, 2, 0.5), o2, T`10 \text{ odd squares} \to \text{even total}`)}
      {row(480, at(scene, 2, 0.75), o2, T`\text{even total, but } 1811 \text{ is odd}`, false)}

      <TrapHead t={at(scene, 3, 0)} out={o3} label="C" v="9" />
      {row(260, at(scene, 3, 0.2), o3, T`9 \text{ is odd}`, true)}
      {row(370, at(scene, 3, 0.45), o3, T`9 = 8 \times 1 + 1`)}
      {row(480, at(scene, 3, 0.7), o3, T`\text{remainder } 1, \text{ but we need } 3`, false)}

      <TrapHead t={at(scene, 4, 0)} out={o4} label="B" v="7" />
      {row(260, at(scene, 4, 0.2), o4, T`7 = 4 \times 1 + 3`)}
      {row(370, at(scene, 4, 0.45), o4, T`1811 = 4 \times 452 + 3`)}
      <Pill x={110} y={490} t={at(scene, 4, 0.75)} out={o4} color={C.muted}>
        same by 4
      </Pill>
      <TrapHead t={at(scene, 5, 0)} label="B" v="7" />
      {row(260, at(scene, 5, 0.1), 99999, T`7 = 8 \times 0 + 7`)}
      {row(370, at(scene, 5, 0.35), 99999, T`1811 = 8 \times 226 + 3`)}
      {row(480, at(scene, 5, 0.65), 99999, T`7 \ne 3`, false, 70)}
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => (
  <QCard scene={scene} choices={false} variant />
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} choices={false} variant />
    <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.78)', transformOrigin: '0 0' }}>
      <Countdown scene={scene} seconds={5} x={1231} y={850} tick={TICK} />
    </div>
  </>
);

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o2 = at(scene, 2, 0);
  const swap = ease(f, at(scene, 3, 0.1), 16);
  const chipX = (i: number) => 110 + i * 88;
  const total = f >= at(scene, 3, 0.45) ? 1410 : 1330;
  return (
    <>
      <TxH x={110} y={200} tex={T`\text{11 squares: at least } 1771 > 1410`} t={at(scene, 0, 0.15)} out={o2} size={72} />
      <MkAt x={1330} y={208} ok={false} t={at(scene, 0, 0.35)} out={o2} size={64} />
      <Pill x={110} y={320} t={at(scene, 0, 0.6)} out={o2} color={PUR} size={56}>
        at most 10
      </Pill>
      <TxH x={110} y={450} tex={T`1410 = 8 \times 176 + 2`} t={at(scene, 1, 0.15)} out={o2} size={72} />
      <Pill x={110} y={570} t={at(scene, 1, 0.6)} out={o2} color={PUR} size={56}>
        2 or 10
      </Pill>
      <H t={at(scene, 2, 0.1)}>
        {range(10).map((i) => {
          const v = 2 * i + 1;
          const last = i === 9;
          const bg = last ? (swap > 0.5 ? ORG : GRN) : GRN;
          return (
            <div key={i} style={{ position: 'absolute', left: chipX(i), top: 230 + (last ? -0 : 0), width: 80, height: 80, borderRadius: 18, background: bg, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: last ? `translateY(${Math.sin(swap * Math.PI) * -26}px)` : undefined }}>
              {last && swap > 0.5 ? 21 : v}
            </div>
          );
        })}
      </H>
      <TxH x={110} y={350} tex={T`\text{total } ${total}`} t={at(scene, 2, 0.3)} size={68} color={total === 1410 ? OK : INK} />
      <MkAt x={640} y={350} ok t={at(scene, 3, 0.5)} size={60} />
      <TxH x={110} y={470} tex={T`1410 - 1330 = 80`} t={at(scene, 2, 0.55)} size={68} />
      <Pill x={820} y={486} t={at(scene, 2, 0.8)} color={RED} size={48}>
        short by 80
      </Pill>
      <TxH x={110} y={600} tex={T`21^2 - 19^2 = 441 - 361 = 80`} t={at(scene, 3, 0.25)} size={68} />
      <Answer x={1600} y={560} value="10" start={at(scene, 4, 0.97)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const o = at(scene, 1, 0);
  const barA = 330;
  const barB = 570;
  return (
    <>
      <H t={0} out={o}>
        <Pinwheel m={2} cell={90} x={160} y={190} centerT={4} stairT={(k) => 10 + k * 5} />
      </H>
      <TxH x={780} y={360} tex={T`\text{odd}^2 = 8 \times \square ${col(ORG, '{}+ 1')}`} t={at(scene, 0, 0.35)} out={o} size={78} />
      <Sv>
        <G t={at(scene, 1, 0.1)}>
          <rect x={BX(0)} y={barA} width={BX(1410) - BX(0)} height={60} fill={GRN} />
          <line x1={BX(1410)} x2={BX(1410)} y1={barA - 20} y2={barA + 80} stroke={INK} strokeWidth={5} strokeDasharray="10 8" />
        </G>
        <G t={at(scene, 1, 0.45)}>
          <rect x={BX(0)} y={barB} width={BX(1771) - BX(0)} height={60} fill={GRN} />
          <line x1={BX(1811)} x2={BX(1811)} y1={barB - 20} y2={barB + 80} stroke={INK} strokeWidth={5} strokeDasharray="10 8" />
          <rect x={BX(1859) - 4} y={barB - 8} width={8} height={76} fill={RED} />
          <path d={`M${BX(1771)} ${barB} Q${(BX(1771) + BX(1859)) / 2} ${barB - 95} ${BX(1859)} ${barB - 6}`} stroke={PUR} strokeWidth={8} fill="none" strokeLinecap="round" />
        </G>
      </Sv>
      <TxH x={110} y={barA - 120} tex={T`1410: \text{10 fits exactly}`} t={at(scene, 1, 0.2)} size={58} />
      <MkAt x={BX(1410) + 40} y={barA + 2} ok t={at(scene, 1, 0.3)} size={56} />
      <TxH x={110} y={barB - 120} tex={T`1811: \text{11 jumps over}`} t={at(scene, 1, 0.55)} size={58} />
      <MkAt x={BX(1859) + 60} y={barB + 2} ok={false} t={at(scene, 1, 0.65)} size={56} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-fit': Sol1Fit,
  'sol1-eleven': Sol1Eleven,
  'sol1-eight': Sol1Eight,
  'sol1-count': Sol1Count,
  'sol1-trio': Sol1Trio,
  'sol2-pinwheel': Sol2Pinwheel,
  'sol2-use': Sol2Use,
  traps: Traps,
  variant: VariantQ,
  try2: Pause2,
  'variant-answer': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): five tile squares (165 tiles). No answer, no remainder hint, no choices.
export const Thumb: React.FC = () => {
  const cell = 34;
  const Row: React.FC<{ sides: number[] }> = ({ sides }) => {
    const w = sides.reduce((a, s) => a + s * cell, 0) + 30 * (sides.length - 1);
    return (
      <svg width={w} height={9 * cell} style={{ display: 'block' }}>
        {sides.reduce<{ x: number; els: React.ReactNode[] }>(
          (acc, s, k) => ({
            x: acc.x + s * cell + 30,
            els: [...acc.els, <TileSq key={k} side={s} cell={cell} x={acc.x} yb={9 * cell} />],
          }),
          { x: 0, els: [] },
        ).els}
      </svg>
    );
  };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="a">It&apos;s <span style={{ color: RED }}>11</span>?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
        <Row sides={[9, 5]} />
        <Row sides={[7, 3, 1]} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
