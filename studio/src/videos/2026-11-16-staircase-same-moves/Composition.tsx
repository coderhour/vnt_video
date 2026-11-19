import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-16-staircase-same-moves';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary;
const VIO = C.violet;
const GREY = '#c9cfdb';
const DARK = '#8a91a0';

// ---------- visual language ----------
const AMY = '#7b61ff';
const BEN = '#3b82f6';
const SINGLE = '#f5b301';
const DOUBLE = '#ec4899';
/** Group colour by number of moves (same everywhere). */
const GC: Record<number, string> = { 6: '#64748b', 5: '#3b82f6', 4: '#7b61ff', 3: '#a16207' };

// ---------- the staircase ----------
const tread = (sx: number, by: number, u: number, h: number, k: number): Pt => [sx + u * k + u / 2, by - h * k];

const Stairs: React.FC<{ sx: number; by: number; u: number; h: number; n?: number; o?: number }> = ({ sx, by, u, h, n = 6, o = 1 }) => (
  <g opacity={o}>
    {range(n + 1).map((k) => (
      <rect key={k} x={sx + u * k} y={by - h * k} width={u + 1} height={h * k + 26} fill={k === 0 ? '#e9ecf3' : '#dfe3ee'} stroke="#c3c9d6" strokeWidth={3} />
    ))}
    {range(n + 1).map((k) => (
      <line key={k} x1={sx + u * k} y1={by - h * k} x2={sx + u * (k + 1)} y2={by - h * k} stroke="#a3abbd" strokeWidth={7} strokeLinecap="round" />
    ))}
  </g>
);

const Marker: React.FC<{ p: Pt; r: number; label: string; color: string; o?: number }> = ({ p, r, label, color, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={p[0]} cy={p[1] - r - 3} r={r} fill={color} stroke="#fff" strokeWidth={4} />
      <text x={p[0]} y={p[1] - r - 1} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.25} textAnchor="middle" dominantBaseline="central">
        {label}
      </text>
    </g>
  );

/** Hops along `pts` (one hop every `hopF` frames from `start`), discrete steps with an arc. */
const hopPos = (f: number, start: number, hopF: number, pts: Pt[], arc: number): Pt => {
  const n = pts.length - 1;
  const x = (f - start) / hopF;
  if (x <= 0) return pts[0];
  if (x >= n) return pts[n];
  const i = Math.floor(x);
  const p = x - i;
  const e = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p);
  const a = pts[i];
  const b = pts[i + 1];
  return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e - arc * Math.sin(Math.PI * p)];
};

const cum = (route: number[]) => route.reduce<number[]>((acc, m) => [...acc, acc[acc.length - 1] + m], [0]);

/** Stair + two climbers standing at the bottom (optionally hopping). */
const Climber: React.FC<{ sx: number; by: number; u: number; h: number; route: number[]; start: number; hopF: number; dx: number; r: number; label: string; color: string; o?: number }> = ({ sx, by, u, h, route, start, hopF, dx, r, label, color, o = 1 }) => {
  const f = useCurrentFrame();
  const pts = cum(route).map((k) => {
    const t = tread(sx, by, u, h, k);
    return [t[0] + dx, t[1]] as Pt;
  });
  return <Marker p={hopPos(f, start, hopF, pts, h * 0.9)} r={r} label={label} color={color} o={o} />;
};

// ---------- move tiles ----------
const TileRow: React.FC<{ x: number; y: number; tiles: number[]; u?: number; h?: number; o?: number; starts?: number[]; font?: number }> = ({ x, y, tiles, u = 62, h = 62, o = 1, starts, font = 48 }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  let cx = x;
  return (
    <g opacity={o}>
      {tiles.map((t, i) => {
        const w = t * u - 6;
        const px = cx;
        cx += t * u;
        const s = starts ? ease(f, starts[i], 8) : 1;
        if (s <= 0) return null;
        return (
          <g key={i} opacity={s}>
            <rect x={px} y={y} width={w} height={h} rx={12} fill={t === 1 ? SINGLE : DOUBLE} />
            <text x={px + w / 2} y={y + h / 2 + 2} fill={t === 1 ? C.ink : '#fff'} fontFamily={NUNITO} fontWeight={900} fontSize={font} textAnchor="middle" dominantBaseline="central">
              {t}
            </text>
          </g>
        );
      })}
    </g>
  );
};

// ---------- small drawing helpers ----------
const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 26 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={C.red} strokeWidth={s * 0.3} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const CK: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 28 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s} fill={C.green} />
      <path d={`M ${x - s * 0.5} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.45} L ${x + s * 0.55} ${y - s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

const Coin: React.FC<{ x: number; y: number; r: number; o?: number }> = ({ x, y, r, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={r} fill="#fde68a" stroke={SINGLE} strokeWidth={r * 0.1} />
      <circle cx={x} cy={y} r={r * 0.78} fill="none" stroke={SINGLE} strokeWidth={r * 0.04} strokeDasharray={`${r * 0.12} ${r * 0.1}`} />
    </g>
  );

const Win: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (b === undefined ? 1 : fadeTo(f, b, 0, 10));
  return o <= 0 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Centered at (x, y), fades up at `start`. */
const CT: React.FC<{ x: number; y: number; start: number; end?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, calc(-50% + ${(1 - ease(f, start, 12)) * 16}px))`, opacity: o, whiteSpace: 'nowrap', ...style }}>{children}</div>
  );
};

const TexAt: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; end?: number }> = ({ x, y, start, tex, size = 60, color, end }) => (
  <CT x={x} y={y} start={start} end={end}>
    <Tex tex={tex} size={size} color={color} />
  </CT>
);

const TagAt: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; bg?: string; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, bg, children }) => (
  <CT x={x} y={y} start={start} end={end} style={{ fontSize: size, fontWeight: 900, color, ...(bg && { background: bg, borderRadius: 999, padding: '4px 30px', border: `5px solid ${color}` }) }}>
    {children}
  </CT>
);

/** Filled pill (white text) centered at (x, y). */
const Fill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 46, w, children }) => (
  <CT x={x} y={y} start={start} end={end} style={{ fontSize: size, fontWeight: 900, color: '#fff', background: color, borderRadius: 999, padding: '6px 30px', textAlign: 'center', ...(w && { width: w, boxSizing: 'border-box' as const }) }}>
    {children}
  </CT>
);

/** A left-aligned equation row whose parts appear at their own times. */
const Eq: React.FC<{ x: number; y: number; parts: { tex: string; start: number; color?: string }[]; size?: number; end?: number }> = ({ x, y, parts, size = 60, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateY(-50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          <Tex tex={p.tex} size={size} color={p.color} />
        </span>
      ))}
    </div>
  );
};

/** Equation row centered on x. */
const EqC: React.FC<{ x: number; y: number; parts: { tex: string; start: number; color?: string }[]; size?: number; end?: number }> = ({ x, y, parts, size = 60, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          <Tex tex={p.tex} size={size} color={p.color} />
        </span>
      ))}
    </div>
  );
};

const Answer: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start}>
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {children}
        </div>
      )}
    </>
  );
};

// ---------- question text ----------
const ANSWERS = ['\\dfrac{1}{13}', '\\dfrac{1}{4}', '\\dfrac{4}{13}', '\\dfrac{63}{169}', '\\dfrac{1}{2}'];

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; win?: number; plain?: boolean }> = ({ x, y, start, pulse, size = 52, win, plain }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {ANSWERS.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26))) : 0;
        const w = win !== undefined && i === 3 && !plain ? ease(f, win, 12) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: w > 0 ? `rgba(33,196,93,${0.18 * w})` : C.card, borderRadius: 18, padding: '8px 20px', display: 'flex', alignItems: 'center', boxShadow: w > 0 ? `0 0 0 ${6 * w}px ${C.green}` : on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on + 0.05 * w})` }}>
            <span style={{ color: w > 0 ? C.green : C.muted, fontSize: 38, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- the group board (columns by number of doubles) ----------
const colX = (i: number) => 100 + i * 430;
const rowY = (j: number) => 300 + j * 66;
const G0 = [[1, 1, 1, 1, 1, 1]];
const G1 = [[2, 1, 1, 1, 1], [1, 2, 1, 1, 1], [1, 1, 2, 1, 1], [1, 1, 1, 2, 1], [1, 1, 1, 1, 2]];
const G2 = [[2, 2, 1, 1], [2, 1, 2, 1], [2, 1, 1, 2], [1, 2, 2, 1], [1, 2, 1, 2], [1, 1, 2, 2]];
const G3 = [[2, 2, 2]];
const V0 = [[1, 1, 1, 1, 1]];
const V1 = [[2, 1, 1, 1], [1, 2, 1, 1], [1, 1, 2, 1], [1, 1, 1, 2]];
const V2 = [[1, 2, 2], [2, 1, 2], [2, 2, 1]];

/** Rows of one column; row k appears at times[k]; the newest is bright, older ones are ghosts. */
const Stack: React.FC<{ x: number; rows: number[][]; times: number[]; ghost?: number }> = ({ x, rows, times, ghost = 1 }) => {
  const f = useCurrentFrame();
  const cur = times.reduce((a, t, k) => (f >= t ? k : a), -1);
  return (
    <g>
      {rows.map((r, k) => (
        <TileRow key={k} x={x} y={rowY(k)} tiles={r} o={ease(f, times[k], 8) * (k === cur ? 1 : ghost)} />
      ))}
    </g>
  );
};

const Header: React.FC<{ i: number; text: string; moves: number; start: number }> = ({ i, text, moves, start }) => (
  <Fill x={colX(i) + 180} y={185} start={start} color={GC[moves]} w={360}>
    {text}
  </Fill>
);

/** "x n" counter that ticks while rows slide in, then lands on "N ways". */
const Ways: React.FC<{ x: number; y: number; times: number[]; land: number; moves: number; y2?: number }> = ({ x, y, times, land, moves }) => {
  const f = useCurrentFrame();
  const n = times.filter((t) => f >= t).length;
  if (n === 0) return null;
  const done = f >= land;
  const o = ease(f, times[0], 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', fontSize: 46, fontWeight: 900, color: GC[moves], whiteSpace: 'nowrap', opacity: o }}>
      {done ? `${n} ${n === 1 ? 'way' : 'ways'}` : `×${n}`}
    </div>
  );
};

const MovesChip: React.FC<{ i: number; moves: number; start: number; y?: number }> = ({ i, moves, start, y = 252 }) => (
  <TagAt x={colX(i) + 180} y={y} start={start} color={GC[moves]} size={40} bg={C.card}>
    {moves} moves
  </TagAt>
);

// ---------- the 13x13 grid ----------
const BLK: [number, number][] = [[0, 1], [1, 5], [6, 6], [12, 1]];
const GRP = [6, 5, 4, 3];

const Grid13: React.FC<{ gx: number; gy: number; c: number; draw?: number; blocks?: number[]; outline?: number; diag?: number[]; pulse?: number }> = ({ gx, gy, c, draw = 1, blocks, outline = 0, diag, pulse = 0 }) => {
  const L = 13 * c;
  return (
    <g>
      <rect x={gx} y={gy} width={L} height={L} fill="#fff" opacity={draw} />
      {range(14).map((i) => (
        <g key={i} stroke="#cfd5e2" strokeWidth={2}>
          <line x1={gx + i * c} y1={gy} x2={gx + i * c} y2={gy + L} strokeDasharray={L} strokeDashoffset={L * (1 - draw)} />
          <line x1={gx} y1={gy + i * c} x2={gx + L} y2={gy + i * c} strokeDasharray={L} strokeDashoffset={L * (1 - draw)} />
        </g>
      ))}
      {diag && diag.map((o, i) => o > 0 && <rect key={i} x={gx + i * c + 1} y={gy + i * c + 1} width={c - 2} height={c - 2} fill={C.red} opacity={o} />)}
      {blocks &&
        BLK.map(([s, n], b) =>
          blocks[b] > 0 ? (
            <rect key={b} x={gx + s * c} y={gy + s * c} width={n * c} height={n * c} fill={GC[GRP[b]]} fillOpacity={0.42 * blocks[b]} stroke={GC[GRP[b]]} strokeWidth={3} opacity={blocks[b]} />
          ) : null,
        )}
      {outline > 0 &&
        BLK.map(([s, n], b) => <rect key={b} x={gx + s * c} y={gy + s * c} width={n * c} height={n * c} fill="none" stroke={C.green} strokeWidth={7} opacity={outline} />)}
      {pulse > 0 && <rect x={gx + 6 * c - 4} y={gy + 6 * c - 4} width={6 * c + 8} height={6 * c + 8} fill="none" stroke={GC[4]} strokeWidth={8 + 8 * pulse} opacity={pulse} />}
      <rect x={gx} y={gy} width={L} height={L} fill="none" stroke={DARK} strokeWidth={4} opacity={draw} />
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (t: number) => at(scene, 0, t);
  const sx = 330;
  const by = 800;
  const u = 110;
  const h = 65;
  return (
    <>
      <Stage>
        <Stairs sx={sx} by={by} u={u} h={h} />
        <Climber sx={sx} by={by} u={u} h={h} route={[2, 1, 2, 1]} start={s(0.06)} hopF={Math.round((scene.lines[0].frames * 0.42) / 4)} dx={-24} r={34} label="A" color={AMY} />
        <Climber sx={sx} by={by} u={u} h={h} route={[1, 1, 2, 1, 1]} start={s(0.1)} hopF={Math.round((scene.lines[0].frames * 0.42) / 5)} dx={24} r={34} label="B" color={BEN} />
        <Coin x={1500} y={640} r={135} o={ease(f, s(0.8), 12)} />
      </Stage>
      <Fill x={520} y={240} start={s(0.5)} color={AMY} size={46}>Amy: 4 moves</Fill>
      <Fill x={520} y={325} start={s(0.56)} color={BEN} size={46}>Ben: 5 moves</Fill>
      <TagAt x={1500} y={225} start={s(0.58)} color={VIO} size={50} bg={C.card}>same number of moves</TagAt>
      <TagAt x={1500} y={345} start={s(0.7)} color={VIO} size={110}>?</TagAt>
      <TexAt x={1500} y={640} start={s(0.82)} tex="\dfrac{1}{2}" size={84} />
      <TagAt x={1500} y={810} start={s(0.86)} color={C.ink} size={48}>a coin flip</TagAt>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 640, top: 205, width: 1220, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 44, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Amy and Ben each climb a <Tex tex="6" size={48} />-step staircase, going up <Tex tex="1" size={48} /> or <Tex tex="2" size={48} /> steps each move. Each of them picks one of all the possible ways at random, every way equally likely.{' '}
        <Mark on={at(scene, 3, 0.25)}>What is the probability that they make the same number of moves?</Mark>
      </div>
      <ChoiceRow x={640} y={625} start={(i) => 8 + i * 3} pulse={(i) => (i < 3 ? at(scene, 4, 0.15 + i * 0.28) : at(scene, 5, 0.1 + (i - 3) * 0.45))} plain />
      <Stage>
        <Stairs sx={110} by={560} u={55} h={33} />
        <Marker p={[110 + 55 / 2 - 14, 560]} r={22} label="A" color={AMY} />
        <Marker p={[110 + 55 / 2 + 14, 560]} r={22} label="B" color={BEN} />
      </Stage>
      <div style={{ position: 'absolute', left: 640, top: 800, ...fadeUp(f, at(scene, 6, 0.05)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const sx = 90;
  const by = 640;
  const u = 80;
  const h = 48;
  const ru = 70;
  const L1a = s(1, 0.12);
  const L1b = s(1, 0.7);
  const hopF = Math.round((L1b - L1a) / 4);
  const AX = 780;
  const BX = 1330;
  const countRow = (x: number, tiles: number[], t0: number) => {
    let cx = x;
    return tiles.map((t, i) => {
      const px = cx + (t * ru - 6) / 2;
      cx += t * ru;
      return (
        <CT key={i} x={px} y={600} start={t0 + i * 8} style={{ fontSize: 34, fontWeight: 900, color: VIO, background: C.card, border: `4px solid ${VIO}`, borderRadius: 999, width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {i + 1}
        </CT>
      );
    });
  };
  return (
    <>
      <Stage>
        <Stairs sx={sx} by={by} u={u} h={h} />
        <Marker p={tread(sx, by, u, h, 0)} r={30} label="A" color={AMY} o={f < L1a ? 1 : 0} />
        <Climber sx={sx} by={by} u={u} h={h} route={[1, 2, 2, 1]} start={L1a} hopF={hopF} dx={0} r={30} label="A" color={AMY} o={f >= L1a ? 1 : 0} />
        <g opacity={ease(f, s(0, 0.15), 10) * fadeTo(f, s(2, 0), 0, 10)}>
          <TileRow x={AX} y={190} tiles={[1]} u={ru} h={ru} />
        </g>
        <g opacity={ease(f, s(0, 0.5), 10) * fadeTo(f, s(2, 0), 0, 10)}>
          <TileRow x={AX} y={300} tiles={[2]} u={ru} h={ru} />
        </g>
        <g opacity={ease(f, s(1, 0.1), 10) * fadeTo(f, s(2, 0), 0, 10)}>
          <TileRow x={AX} y={440} tiles={[1, 2, 2, 1]} u={ru} h={ru} starts={[0, 1, 2, 3].map((i) => s(1, 0.12 + i * 0.16))} />
        </g>
        <g opacity={ease(f, s(2, 0.1), 10)}>
          <TileRow x={AX} y={450} tiles={[2, 2, 1, 1]} u={ru} h={ru} />
          <TileRow x={BX} y={450} tiles={[1, 2, 1, 2]} u={ru} h={ru} />
        </g>
        <CK x={1190} y={720} s={32} o={ease(f, s(2, 0.6), 10)} />
      </Stage>
      <TagAt x={AX + 150} y={235} start={s(0, 0.15)} end={s(2, 0)} size={52}>single</TagAt>
      <TagAt x={AX + 240} y={335} start={s(0, 0.5)} end={s(2, 0)} size={52}>double</TagAt>
      <EqC x={AX + 280} y={580} size={64} end={s(2, 0)} parts={[{ tex: '1 + 2 + 2 + 1 = 6', start: s(1, 0.72) }]} />
      <Fill x={AX + 210} y={380} start={s(2, 0.05)} color={AMY} size={44}>Amy</Fill>
      <Fill x={BX + 210} y={380} start={s(2, 0.12)} color={BEN} size={44}>Ben</Fill>
      {countRow(AX, [2, 2, 1, 1], s(2, 0.3))}
      {countRow(BX, [1, 2, 1, 2], s(2, 0.3))}
      <TagAt x={960} y={720} start={s(2, 0.5)} color={GREEN} size={50} bg={C.card}>same LENGTH</TagAt>
      <TagAt x={1560} y={720} start={s(2, 0.7)} color={C.red} size={50}>not the same moves</TagAt>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; head: string; text: string; n: number }> = ({ scene, head, text, n }) => {
  const f = useCurrentFrame();
  const u = n === 6 ? 80 : 92;
  const h = n === 6 ? 48 : 56;
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 190, width: 700, background: C.card, borderRadius: 32, padding: '36px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 44, fontWeight: 700, marginBottom: 16 }}>{head}</div>
        <div style={{ fontSize: 50, fontWeight: 900, width: 640, lineHeight: 1.25 }}>{text}</div>
        <div style={{ height: 70 }} />
      </div>
      <Stage>
        <Stairs sx={900} by={430} u={u * 0.6} h={h * 0.6} n={n} />
        <Marker p={[900 + (u * 0.6) / 2 - 14, 430]} r={22} label="A" color={AMY} />
        <Marker p={[900 + (u * 0.6) / 2 + 14, 430]} r={22} label="B" color={BEN} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1530} y={480} tick={TICK} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Pause scene={scene} head="6-step staircase" text="Same number of moves?" n={6} />
    <ChoiceRow x={100} y={650} start={() => 10} size={50} plain />
  </>
);

// ---- Solution 1: list the ways ----
const Sol1Ways: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const t2 = [0.15, 0.4, 0.52, 0.64, 0.76].map((t) => s(2, t));
  const t3 = [0.42, 0.5, 0.58, 0.66, 0.74, 0.82].map((t) => s(3, t));
  const cnt = (i: number, text: string, st: number, c: number) => (
    <TagAt x={colX(i) + 180} y={735} start={st} color={GC[c]} size={46}>
      {text}
    </TagAt>
  );
  void f;
  return (
    <>
      <Header i={0} text="0 doubles" moves={6} start={s(0, 0.15)} />
      <Header i={1} text="1 double" moves={5} start={s(0, 0.3)} />
      <Header i={2} text="2 doubles" moves={4} start={s(0, 0.45)} />
      <Header i={3} text="3 doubles" moves={3} start={s(0, 0.6)} />
      <Stage>
        <Stack x={colX(0)} rows={G0} times={[s(1, 0.15)]} />
        <Stack x={colX(1)} rows={G1} times={t2} ghost={0.5} />
        <Stack x={colX(2)} rows={G2} times={t3} />
        <Stack x={colX(3)} rows={G3} times={[s(4, 0.2)]} />
      </Stage>
      <MovesChip i={0} moves={6} start={s(1, 0.35)} />
      <MovesChip i={1} moves={5} start={s(2, 0.05)} />
      <MovesChip i={2} moves={4} start={s(3, 0.05)} />
      <MovesChip i={3} moves={3} start={s(4, 0.1)} />
      {cnt(0, '1 way', s(1, 0.5), 6)}
      <Ways x={colX(1) + 180} y={735} times={t2} land={s(2, 0.88)} moves={5} />
      <Ways x={colX(2) + 180} y={735} times={t3} land={s(3, 0.86)} moves={4} />
      {cnt(3, '1 way', s(4, 0.7), 3)}
      {[0, 1, 2, 3].map((i) => (
        <TexAt key={i} x={colX(i) + 180} y={815} start={s(5, 0.1 + i * 0.12)} tex={['1', '+ \\;5', '+ \\;6', '+ \\;1'][i]} size={64} color={GC[GRP[i]]} />
      ))}
      <TexAt x={1735} y={815} start={s(5, 0.55)} tex="= 13" size={64} color={C.green} />
    </>
  );
};

// ---- Solution 1: the pairs ----
const Sol1Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const E6 = s(6, 0);
  const E7 = s(7, 0);
  const chips = [
    ['6 moves: 1', 6],
    ['5 moves: 5', 5],
    ['4 moves: 6', 4],
    ['3 moves: 1', 3],
  ] as const;
  return (
    <>
      {chips.map(([t, m], i) => (
        <TagAt key={i} x={380 + i * 400} y={180} start={0} end={E6} color={GC[m]} size={42} bg={C.card}>
          {t}
        </TagAt>
      ))}
      <div style={{ position: 'absolute', inset: 0, opacity: fadeTo(f, E7, 0, 12) }}>
        <Fill x={400} y={265} start={s(0, 0.1)} end={s(2, 0)} color={AMY} size={44}>Amy: 13 ways</Fill>
        <Fill x={900} y={265} start={s(0, 0.45)} end={s(2, 0)} color={BEN} size={44}>Ben: 13 ways</Fill>
        <Eq x={250} y={350} size={64} parts={[{ tex: '13 \\times 13 = 169', start: s(1, 0.1) }]} />
        <TagAt x={900} y={352} start={s(1, 0.3)} color={DARK} size={48}>pairs</TagAt>
        <TagAt x={1380} y={352} start={s(1, 0.55)} color={VIO} size={46} bg={C.card}>all equally likely</TagAt>
        <Eq x={250} y={450} size={60} parts={[{ tex: '1 \\times 1 = 1', start: s(2, 0.55), color: GC[6] }]} />
        <Eq x={250} y={540} size={60} parts={[{ tex: '5 \\times 5 = 25', start: s(3, 0.65), color: GC[5] }]} />
        <Eq x={250} y={630} size={60} parts={[{ tex: '6 \\times 6 = 36', start: s(4, 0.1), color: GC[4] }]} />
        <Eq x={250} y={720} size={60} parts={[{ tex: '1 \\times 1 = 1', start: s(4, 0.62), color: GC[3] }]} />
        <Eq x={760} y={540} size={64} parts={[{ tex: '1 + 25 + 36 + 1 = 63', start: s(5, 0.35) }]} />
        <TagAt x={1150} y={640} start={s(5, 0.7)} color={GREEN} size={46}>matching pairs</TagAt>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: fadeTo(f, E7, 0, 12) * ease(f, E6, 12) }}>
        <div style={{ position: 'absolute', left: 330, top: 105 }}>
          <ChoiceRow x={0} y={0} start={() => E6} win={s(6, 0.88)} size={44} />
        </div>
      </div>
      <Answer x={1700} y={500} start={s(6, 0.94)}>
        <Tex tex="\dfrac{63}{169}" size={76} color="#fff" />
      </Answer>
      <Win a={E7} >
        <Stage>
          <Coin x={1180} y={640} r={95} />
          <XS x={1180} y={640} s={60} o={ease(f, s(7, 0.6), 8)} />
        </Stage>
        <TexAt x={1180} y={640} start={E7 + 6} tex="\dfrac{1}{2}" size={72} color={C.ink} />
        <EqC x={620} y={460} size={64} parts={[{ tex: '63 < 169 \\div 2 = 84.5', start: s(7, 0.12) }]} />
        <TagAt x={1180} y={800} start={s(7, 0.62)} color={C.red} size={50}>worse than a coin flip</TagAt>
      </Win>
    </>
  );
};

// ---- Solution 2: the square picture ----
const GX = 600;
const GY = 270;
const CELL = 38;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const draw = ease(f, s(0, 0.2), 50);
  const blocks = [0, 1, 2, 3].map((b) => ease(f, s(3, 0.25 + b * 0.17), 10));
  const band = (b: number) => ease(f, s(2, 0.28 + b * 0.16), 10);
  const lab = (b: number) => ease(f, s(2, 0.3 + b * 0.16), 10);
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s(7, 0.05)) / 30)));
  const glowA = ease(f, s(5, 0.35), 10);
  const glowB = ease(f, s(5, 0.65), 10);
  const E7 = s(7, 0);
  const E4 = s(4, 0);
  const E6 = s(6, 0);
  return (
    <>
      <Stage>
        <Grid13 gx={GX} gy={GY} c={CELL} draw={draw} blocks={blocks} pulse={pulse} />
        {BLK.map(([st, n], b) => (
          <g key={b}>
            <rect x={GX - 28} y={GY + st * CELL + 2} width={20} height={n * CELL - 4} rx={5} fill={GC[GRP[b]]} opacity={band(b)} />
            <rect x={GX + st * CELL + 2} y={GY - 28} width={n * CELL - 4} height={20} rx={5} fill={GC[GRP[b]]} opacity={band(b)} />
          </g>
        ))}
        <rect x={GX - 34} y={GY + 6 * CELL} width={32} height={6 * CELL} rx={8} fill="none" stroke={GREEN} strokeWidth={6} opacity={glowA * fadeTo(f, s(6, 0), 0, 10)} />
        <rect x={GX + 6 * CELL} y={GY - 34} width={6 * CELL} height={32} rx={8} fill="none" stroke={GREEN} strokeWidth={6} opacity={glowB * fadeTo(f, s(6, 0), 0, 10)} />
      </Stage>
      <CT x={GX + 3 * CELL} y={GY - 115} start={s(1, 0.5)} style={{ fontSize: 50, fontWeight: 900, color: BEN }}>Ben</CT>
      <CT x={GX - 140} y={GY - 50} start={s(1, 0.2)} style={{ fontSize: 50, fontWeight: 900, color: AMY }}>Amy</CT>
      {BLK.map(([st, n], b) => (
        <div key={b}>
          <CT x={GX - 52} y={GY + (st + n / 2) * CELL} start={s(2, 0.3 + b * 0.16)} style={{ fontSize: 44, fontWeight: 900, color: GC[GRP[b]], transform: 'translate(-100%,-50%)' }}>
            {GRP[b]}
          </CT>
          <CT x={GX + (st + n / 2) * CELL} y={GY - 52} start={s(2, 0.3 + b * 0.16)} style={{ fontSize: 44, fontWeight: 900, color: GC[GRP[b]] }}>
            {GRP[b]}
          </CT>
        </div>
      ))}
      <TagAt x={GX - 120} y={GY + 6.5 * CELL} start={s(2, 0.78)} size={36} color={DARK}>moves</TagAt>
      {/* right panel */}
      <div style={{ opacity: fadeTo(f, E4, 0, 10) }}>
        {BLK.map(([, n], b) => (
          <Eq key={b} x={1250} y={300 + b * 85} size={58} parts={[{ tex: `${n} \\times ${n}`, start: s(3, 0.3 + b * 0.17), color: GC[GRP[b]] }]} />
        ))}
      </div>
      <div style={{ opacity: fadeTo(f, E7, 0, 10) }}>
        <EqC x={1500} y={360} size={56} parts={[{ tex: '1 + 25 + 36 + 1 = 63', start: s(4, 0.35) }]} />
        <TagAt x={1500} y={460} start={s(4, 0.7)} color={GREEN} size={48}>63 of 169 cells</TagAt>
        <div style={{ opacity: ease(f, s(5, 0.3), 10) }}>
          <TexAt x={GX - 150} y={GY + 9 * CELL} start={s(5, 0.3)} tex="\dfrac{6}{13}" size={52} color={GREEN} end={E6} />
          <TexAt x={GX + 9 * CELL} y={GY - 138} start={s(5, 0.62)} tex="\dfrac{6}{13}" size={44} color={GREEN} end={E6} />
        </div>
        <EqC x={1500} y={640} size={56} parts={[{ tex: '\\dfrac{6}{13} \\times \\dfrac{6}{13} = \\dfrac{36}{169}', start: s(6, 0.4), color: GC[4] }]} />
      </div>
      <div style={{ opacity: ease(f, E7, 10) }}>
        <EqC x={1500} y={250} size={52} parts={[{ tex: '\\left(\\dfrac{1}{13}\\right)^2 + \\left(\\dfrac{5}{13}\\right)^2', start: s(7, 0.45) }]} />
        <EqC x={1500} y={415} size={52} parts={[{ tex: '+ \\left(\\dfrac{6}{13}\\right)^2 + \\left(\\dfrac{1}{13}\\right)^2', start: s(7, 0.55) }]} />
        <TagAt x={1500} y={545} start={s(7, 0.65)} color={VIO} size={48}>square each chance, add</TagAt>
      </div>
      <Fill x={1500} y={650} start={s(8, 0.2)} color={GC[5]} size={44}>matches = diagonal squares</Fill>
      <Fill x={1500} y={740} start={s(8, 0.5)} color={GC[4]} size={44}>area = the answer</Fill>
    </>
  );
};

// ---- Traps ----
const Hdr: React.FC<{ letter: string; tex: string; start: number }> = ({ letter, tex, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 135, display: 'flex', alignItems: 'center', gap: 20, background: C.red, color: '#fff', borderRadius: 40, padding: '8px 34px', fontSize: 46, fontWeight: 900, ...fadeUp(f, start) }}>
      Choice {letter}
      <Tex tex={tex} size={52} color="#fff" />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const gp = (t: number) => ease(f, t, 10);
  const barBase = 720;
  const morph = ease(f, s(3, 0.05), 22);
  const bh = (b: number) => 200 + ([1, 5, 6, 1][b] * 40 - 200) * morph;
  const bx = (b: number) => 330 + b * 260;
  return (
    <>
      {/* A */}
      <Win a={0} b={s(2, 0)}>
        <Hdr letter="A" tex="\tfrac{1}{13}" start={4} />
        <Stage>
          <Grid13 gx={330} gy={230} c={34} diag={range(13).map((i) => gp(s(0, 0.25 + i * 0.045)))} outline={gp(s(1, 0.5))} />
        </Stage>
        <TagAt x={1200} y={330} start={s(0, 0.5)} color={C.red} size={52}>the very same way</TagAt>
        <EqC x={1250} y={480} size={68} parts={[{ tex: '\\dfrac{13}{169} = \\dfrac{1}{13}', start: s(1, 0.1), color: C.red }]} />
        <TagAt x={1250} y={660} start={s(1, 0.55)} color={GREEN} size={50}>same number of moves</TagAt>
      </Win>
      {/* B */}
      <Win a={s(2, 0)} b={s(4, 0)}>
        <Hdr letter="B" tex="\tfrac{1}{4}" start={s(2, 0)} />
        <Stage>
          {range(4).map((b) => (
            <rect key={b} x={bx(b) - 75} y={barBase - bh(b)} width={150} height={bh(b)} rx={14} fill={GC[GRP[b]]} opacity={gp(s(2, 0.15 + b * 0.1))} />
          ))}
        </Stage>
        {range(4).map((b) => (
          <TagAt key={b} x={bx(b)} y={barBase + 50} start={s(2, 0.15 + b * 0.1)} color={GC[GRP[b]]} size={42}>
            {GRP[b]} moves
          </TagAt>
        ))}
        {range(4).map((b) => (
          <TexAt key={b} x={bx(b)} y={barBase - 300} start={s(2, 0.45 + b * 0.1)} end={s(3, 0.05)} tex="\dfrac{1}{4}" size={56} color={C.red} />
        ))}
        <TagAt x={1500} y={340} start={s(2, 0.8)} end={s(3, 0.5)} color={C.red} size={56} bg={C.card}>1 in 4</TagAt>
        <TagAt x={1500} y={470} start={s(3, 0.5)} color={GC[4]} size={48}>4 moves: 6 ways</TagAt>
        <TagAt x={1500} y={560} start={s(3, 0.75)} color={GC[3]} size={48}>3 moves: 1 way</TagAt>
      </Win>
      {/* C */}
      <Win a={s(4, 0)} b={s(6, 0)}>
        <Hdr letter="C" tex="\tfrac{4}{13}" start={s(4, 0)} />
        <EqC x={960} y={430} size={76} parts={[{ tex: '\\dfrac{4 \\text{ move counts}}{13 \\text{ ways}} = \\dfrac{4}{13}', start: s(4, 0.35), color: C.red }]} />
        <Stage>
          <line x1={540} y1={500} x2={1140} y2={350} stroke={C.red} strokeWidth={10} strokeLinecap="round" strokeDasharray={1000} strokeDashoffset={1000 * (1 - gp(s(5, 0.3)))} />
        </Stage>
        <TagAt x={960} y={650} start={s(5, 0.55)} color={C.red} size={56} bg={C.card}>not a chance</TagAt>
      </Win>
      {/* E */}
      <Win a={s(6, 0)}>
        <Hdr letter="E" tex="\tfrac{1}{2}" start={s(6, 0)} />
        <Stage>
          <g opacity={fadeTo(f, s(7, 0), 0, 10)}>
            <Coin x={400} y={470} r={150} />
          </g>
        </Stage>
        <div style={{ opacity: fadeTo(f, s(7, 0), 0, 10) }}>
          <TexAt x={400} y={470} start={s(6, 0.2)} tex="\dfrac{1}{2}" size={110} color={C.red} />
          <TagAt x={400} y={690} start={s(6, 0.55)} color={C.red} size={46}>match or no match?</TagAt>
        </div>
        <Fill x={1280} y={215} start={s(7, 0.1)} color={AMY} size={44}>Amy: 4 moves</Fill>
        <Fill x={1280} y={295} start={s(7, 0.25)} color={BEN} size={44}>Ben: 13 ways</Fill>
        <Stage>
          {range(13).map((i) => (
            <rect key={i} x={760 + i * 80} y={350} width={68} height={68} rx={14} fill={i >= 6 && i < 12 ? GC[4] : '#e3e6ee'} opacity={gp(s(7, 0.28 + i * 0.012)) * (i >= 6 && i < 12 ? 1 : 0.9)} />
          ))}
        </Stage>
        <div style={{ opacity: fadeTo(f, s(8, 0), 0, 10) }}>
          <TexAt x={1280} y={500} start={s(7, 0.6)} tex="\dfrac{6}{13}" size={66} color={GC[4]} />
        </div>
        <EqC x={1280} y={500} size={62} parts={[{ tex: '\\dfrac{6}{13} < \\dfrac{1}{2}', start: s(8, 0.12), color: GC[4] }]} />
        <TagAt x={1280} y={610} start={s(8, 0.3)} color={DARK} size={42}>every other count is even less</TagAt>
        <EqC x={1280} y={745} size={58} parts={[{ tex: '\\dfrac{63}{169} < \\dfrac{1}{2}', start: s(8, 0.6), color: GREEN }]} />
        <CK x={1560} y={745} s={32} o={gp(s(8, 0.85))} />
      </Win>
    </>
  );
};

// ---- Variant ----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={780} y={160} color={VIO} style={fadeUp(f, 0)}>Your turn</Pill>
      <div style={{ position: 'absolute', left: 780, top: 250, width: 1020, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 54, fontWeight: 800, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        Same game, but a <span style={{ color: VIO }}>5-step</span> staircase.
        <br />
        <Mark on={at(scene, 1, 0.2)}>P(same number of moves) = ?</Mark>
      </div>
      <Stage>
        <Stairs sx={110} by={640} u={90} h={56} n={5} />
        <Marker p={[110 + 45 - 18, 640]} r={30} label="A" color={AMY} />
        <Marker p={[110 + 45 + 18, 640]} r={30} label="B" color={BEN} />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} head="5-step staircase" text="Same number of moves?" n={5} />;

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const t1 = [0.2, 0.42, 0.56, 0.7].map((t) => s(1, t));
  const t2 = [0.35, 0.55, 0.75].map((t) => s(2, t));
  const E5 = s(5, 0);
  const E4 = s(4, 0);
  const cy = 620;
  const vc = [5, 4, 3];
  return (
    <>
      <Header i={0} text="0 doubles" moves={5} start={s(0, 0.1)} />
      <Header i={1} text="1 double" moves={4} start={s(1, 0.05)} />
      <Header i={2} text="2 doubles" moves={3} start={s(2, 0.05)} />
      <Stage>
        <Stack x={colX(0)} rows={V0} times={[s(0, 0.45)]} />
        <Stack x={colX(1)} rows={V1} times={t1} ghost={0.5} />
        <Stack x={colX(2)} rows={V2} times={t2} />
      </Stage>
      <MovesChip i={0} moves={5} start={s(0, 0.5)} />
      <MovesChip i={1} moves={4} start={s(1, 0.1)} />
      <MovesChip i={2} moves={3} start={s(2, 0.1)} />
      <TagAt x={colX(0) + 180} y={cy} start={s(0, 0.7)} color={GC[5]} size={46}>1 way</TagAt>
      <Ways x={colX(1) + 180} y={cy} times={t1} land={s(1, 0.88)} moves={4} />
      <Ways x={colX(2) + 180} y={cy} times={t2} land={s(2, 0.86)} moves={3} />
      <div style={{ opacity: fadeTo(f, E4, 0, 10) }}>
        {vc.map((m, i) => (
          <TexAt key={i} x={colX(i) + 180} y={715} start={s(3, 0.1 + i * 0.12)} tex={['1', '+ \\;4', '+ \\;3'][i]} size={60} color={GC[m]} />
        ))}
        <TexAt x={1300} y={715} start={s(3, 0.4)} tex="= 8" size={60} color={C.green} />
      </div>
      <div>
        <Eq x={1360} y={270} size={50} parts={[{ tex: '8 \\times 8 = 64', start: s(3, 0.65) }]} />
        <Eq x={1360} y={345} size={50} parts={[{ tex: '1 \\times 1 = 1', start: s(4, 0.1), color: GC[5] }]} />
        <Eq x={1360} y={420} size={50} parts={[{ tex: '4 \\times 4 = 16', start: s(4, 0.28), color: GC[4] }]} />
        <Eq x={1360} y={495} size={50} parts={[{ tex: '3 \\times 3 = 9', start: s(4, 0.46), color: GC[3] }]} />
        <Eq x={1360} y={600} size={50} parts={[{ tex: '1 + 16 + 9 = 26', start: s(4, 0.65) }]} />
      </div>
      <div style={{ opacity: ease(f, E5, 10) }}>
        <Eq x={1240} y={740} size={50} parts={[{ tex: '\\dfrac{26}{64} = \\dfrac{26 \\div 2}{64 \\div 2}', start: s(5, 0.3) }, { tex: '= \\dfrac{13}{32}', start: s(5, 0.7), color: C.green }]} />
      </div>
      <Answer x={1790} y={430} start={s(5, 0.9)}>
        <Tex tex="\dfrac{13}{32}" size={80} color="#fff" />
      </Answer>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const rows = [
    { text: 'Group the ways by what must match: here, the number of moves.', color: GREEN },
    { text: 'Match chance: each group’s chance, squared, then added.', color: VIO },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 100, top: 190 + i * 250, width: 1000, background: C.card, borderRadius: 28, padding: '30px 44px', borderLeft: `14px solid ${r.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 50, fontWeight: 900, color: r.color, lineHeight: 1.25, ...fadeUp(f, s(i, 0.15)) }}>
          {r.text}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 1230, top: 200, display: 'flex', gap: 24, ...fadeUp(f, s(0, 0.5)) }}>
        {[1, 5, 6, 1].map((n, i) => (
          <div key={i} style={{ width: 96, height: 96, borderRadius: '50%', background: GC[GRP[i]], color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {n}
          </div>
        ))}
      </div>
      <Stage>
        <g opacity={ease(f, s(1, 0.4), 14)}>
          <Grid13 gx={1380} gy={370} c={26} blocks={[1, 1, 1, 1]} />
        </g>
      </Stage>
      <SignOff start={s(2, 0.1)} text="Keep climbing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-ways': Sol1Ways,
  'sol1-pairs': Sol1Pairs,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): Amy and Ben mid-climb, a coin, no numbers, no answer.
export const Thumb: React.FC = () => {
  const sx = 40;
  const by = 560;
  const u = 85;
  const h = 56;
  const pa = tread(sx, by, u, h, 3);
  const pb = tread(sx, by, u, h, 5);
  const arc = (a: Pt, b: Pt, color: string) => `M ${a[0]} ${a[1] - 8} Q ${(a[0] + b[0]) / 2} ${Math.min(a[1], b[1]) - 90} ${b[0]} ${b[1] - 8}`;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Beat a', 'coin', <span key="b" style={{ color: VIO }}>flip?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Stairs sx={sx} by={by} u={u} h={h} />
        <path d={arc(tread(sx, by, u, h, 0), pa, AMY)} fill="none" stroke={AMY} strokeWidth={8} strokeDasharray="14 12" strokeLinecap="round" opacity={0.7} />
        <path d={arc(tread(sx, by, u, h, 1), pb, BEN)} fill="none" stroke={BEN} strokeWidth={8} strokeDasharray="14 12" strokeLinecap="round" opacity={0.7} />
        <Marker p={pa} r={44} label="A" color={AMY} />
        <Marker p={pb} r={44} label="B" color={BEN} />
        <Coin x={130} y={190} r={85} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
