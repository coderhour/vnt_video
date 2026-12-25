import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Choices, Mark } from '../../lib/ui';

export const SLUG = '2026-12-24-ben-chases-amy-bars';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const RED = C.red;
const GRN = C.green;
const AMB = C.amber;
const INK = C.ink;
const PUR = C.violet;
const AMYC = '#d0d0d0'; // Amy's bars (bank figure)
const AMYT = '#7a7f8c'; // Amy's text
const A = [10, 12, 11, 14, 13];
const B = [6, 8, 9, 11, 12];

// ---------- the double bar graph (data, so TO SCALE: 10 px = 1 km at k = 10) ----------
const X0 = 200;
const BASE = 750;
const K = 20;
const PITCH = 150;
const BW = 66;
const bx = (i: number, who: 0 | 1) => X0 + 20 + i * PITCH + who * BW;

const Graph: React.FC<{
  o?: number;
  labels?: (who: 0 | 1, i: number) => number; // frame the value label pops
  morph?: number; // 0 = bars, 1 = two stacked columns (off scale)
  grid?: number;
}> = ({ o = 1, labels, morph = 0, grid = 1 }) => {
  const f = useCurrentFrame();
  const SC = 5.2; // stacked segments, off scale on purpose
  const col = [1150, 1480];
  const seg = (who: 0 | 1, i: number) => {
    const v = who ? B[i] : A[i];
    const vals = who ? B : A;
    const below = vals.slice(0, i).reduce((s, x) => s + x, 0);
    return { x: col[who], w: 230, y: BASE - (below + v) * SC, h: v * SC };
  };
  const lerp = (a: number, b: number) => a + (b - a) * morph;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080} viewBox="0 0 1920 1080" opacity={o}>
      <g opacity={grid * (1 - morph)}>
        {range(9).map((j) => (
          <line key={j} x1={X0} x2={X0 + 5 * PITCH + 20} y1={BASE - 2 * j * K} y2={BASE - 2 * j * K} stroke={C.line} strokeWidth={j === 0 ? 4 : 2} />
        ))}
        {[0, 4, 8, 12, 16].map((v) => (
          <text key={v} x={X0 - 14} y={BASE - v * K + 17} fontSize={48} fontWeight={800} textAnchor="end" fill={C.muted}>{v}</text>
        ))}
        {range(5).map((i) => (
          <text key={i} x={X0 + 20 + i * PITCH + BW} y={BASE + 56} fontSize={48} fontWeight={800} textAnchor="middle" fill={C.muted}>{i + 1}</text>
        ))}
        <text x={X0 - 60} y={BASE - 16 * K - 30} fontSize={44} fontWeight={800} fill={C.muted}>km</text>
        <text x={X0 + 5 * PITCH - 10} y={BASE + 56} fontSize={44} fontWeight={800} textAnchor="start" fill={C.muted}>week</text>
      </g>
      {range(5).map((i) =>
        ([0, 1] as const).map((who) => {
          const v = who ? B[i] : A[i];
          const s = seg(who, i);
          const x = lerp(bx(i, who), s.x);
          const y = lerp(BASE - v * K, s.y);
          const w = lerp(BW, s.w);
          const h = lerp(v * K, s.h);
          return <rect key={`${who}${i}`} x={x} y={y} width={w} height={h} fill={who ? '#fff' : AMYC} stroke="#000" strokeWidth={3} />;
        }),
      )}
      {labels &&
        range(5).map((i) =>
          ([0, 1] as const).map((who) => {
            const s = labels(who, i);
            const p = ease(f, s, 8) * (1 - morph);
            const v = who ? B[i] : A[i];
            return p > 0 ? (
              <text key={`l${who}${i}`} x={bx(i, who) + BW / 2} y={BASE - v * K - 12 - (1 - p) * 10} fontSize={46} fontWeight={900} textAnchor="middle" fill={who ? PUR : AMYT} opacity={p}>
                {v}
              </text>
            ) : null;
          }),
        )}
    </svg>
  );
};

const Legend: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080} viewBox="0 0 1920 1080">
    <rect x={x} y={y} width={40} height={40} fill={AMYC} stroke="#000" strokeWidth={3} />
    <text x={x + 56} y={y + 36} fontSize={44} fontWeight={800} fill={AMYT}>Amy</text>
    <rect x={x + 220} y={y} width={40} height={40} fill="#fff" stroke="#000" strokeWidth={3} />
    <text x={x + 276} y={y + 36} fontSize={44} fontWeight={800} fill={PUR}>Ben</text>
  </svg>
);

const Box: React.FC<{ x: number; y: number; s: number; e?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s, e = 1e7, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 12) * (1 - ease(f, e, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - ease(f, s, 12)) * 18}px)`, whiteSpace: 'nowrap', fontWeight: 800, fontSize: 48, lineHeight: 1.25, ...style }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; s: number; e?: number; color: string; children: React.ReactNode }> = ({ x, y, s, e, color, children }) => (
  <Box x={x} y={y} s={s} e={e} style={{ background: color, color: '#fff', borderRadius: 999, padding: '6px 28px', fontWeight: 900 }}>{children}</Box>
);

const Over: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

const Badge: React.FC<{ x: number; y: number; start: number; chime: number; chimeDur?: number; children: React.ReactNode }> = ({ x, y, start, chime, chimeDur = 36, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={chime} durationInFrames={chimeDur} layout="none"><Audio src={CHIME} volume={(i) => 0.3 * Math.min(1, (chimeDur - i) / 10)} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 260, top: y - 80, width: 520, height: 160, borderRadius: 80, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 10px 30px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          {children}
        </div>
      )}
    </>
  );
};

/** Piecewise-linear value with easing between keyframes [frame, value]. */
const track = (f: number, keys: [number, number][]) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) {
      const [a, va] = keys[i - 1];
      const [b, vb] = keys[i];
      return va + (vb - va) * ease(f, a, Math.max(1, b - a));
    }
  }
  return keys[keys.length - 1][1];
};

// ---------- gap bar (Amy ahead = amber to the right of zero, Ben ahead = green to the left) ----------
const ZX = 900;
const GK = 40;
const GapBar: React.FC<{ x?: number; y: number; gap: number; label: React.ReactNode; labelColor: string; o?: number }> = ({ x = ZX, y, gap, label, labelColor, o = 1 }) => (
  <>
    <Over>
      <g opacity={o}>
        <rect x={gap >= 0 ? x : x + gap * GK} y={y} width={Math.abs(gap) * GK} height={60} rx={10} fill={gap >= 0 ? AMB : GRN} />
        <line x1={x} x2={x} y1={y - 16} y2={y + 76} stroke={INK} strokeWidth={6} />
      </g>
    </Over>
    <div style={{ position: 'absolute', left: x - 500, top: y - 76, width: 1000, textAlign: 'center', opacity: o, fontSize: 52, fontWeight: 900, color: labelColor, whiteSpace: 'nowrap' }}>{label}</div>
  </>
);

// ---------- question cards ----------
const PROMPT = (
  <>
    The double bar graph shows how far Amy and Ben ran in weeks 1 to 5. Starting in week 6, Amy runs 13 km every week, and Ben runs 2 km more each week than the week before. In which week will Ben&apos;s{' '}
  </>
);
const CHOICES = ['7', '8', '9', '10', '11'];
const QCard: React.FC<{ x: number; y: number; w: number; size: number; mark?: number }> = ({ x, y, w, size, mark = 1e6 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '22px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
    {PROMPT}
    <Mark on={mark}>total distance since week 1</Mark> first be greater than Amy&apos;s?
  </div>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = at(scene, 0, 0.45);
  const amyX = 1480 + 20 * Math.sin(f / 10);
  const benX = track(f, [[0, 1190], [scene.frames - 20, 1400]]);
  return (
    <>
      <Graph />
      <Legend x={X0 + 20} y={BASE - 16 * K - 70} />
      <Over>
        <line x1={1120} x2={1840} y1={560} y2={560} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
        <circle cx={amyX} cy={528} r={32} fill={AMYC} stroke="#000" strokeWidth={4} />
        <circle cx={benX} cy={528} r={32} fill="#fff" stroke="#000" strokeWidth={4} />
        <g opacity={ease(f, L, 10)}>
          <line x1={1790} x2={1790} y1={560} y2={400} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <rect x={1790} y={400} width={64} height={64} rx={6} fill={INK} />
          <text x={1822} y={449} textAnchor="middle" fontSize={48} fontWeight={900} fill="#fff">?</text>
        </g>
      </Over>
      <Box x={amyX - 70} y={595} s={4} style={{ color: AMYT }}>Amy</Box>
      <Box x={benX - 60} y={655} s={10} style={{ color: PUR }}>Ben</Box>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chip = (s: number, color: string, children: React.ReactNode, y: number) => (
    <Box x={1000} y={y} s={s} style={{ background: C.card, borderRadius: 22, padding: '8px 28px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', color, fontSize: 44 }}>{children}</Box>
  );
  void f;
  return (
    <>
      <QCard x={60} y={124} w={1800} size={40} mark={at(scene, 4, 0.5)} />
      <Graph />
      <Legend x={X0 + 20} y={BASE - 16 * K - 70} />
      {chip(at(scene, 2, 0.05), AMYT, <>Amy: 13 km every week from week 6</>, 480)}
      {chip(at(scene, 3, 0.05), PUR, <>Ben: +2 km each week</>, 570)}
      {chip(at(scene, 4, 0.5), INK, <>total since week 1</>, 660)}
      <div style={{ opacity: ease(f, at(scene, 5, 0), 10) }}>
        <Choices x={1000} y={760} start={(i) => at(scene, 5, 0.25) + i * 14} items={CHOICES} />
      </div>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, at(scene, 0, 0.3), 40);
  const q = (s: number) => ease(f, s, 10);
  return (
    <>
      <Graph morph={m} />
      <Box x={900} y={140} s={at(scene, 0, 0.12)} style={{ color: INK }}>total since week 1</Box>
      <Over>
        <g opacity={q(at(scene, 0, 0.3) + 38)}>
          <rect x={1150} y={BASE - 60 * 5.2 - 90} width={230} height={74} rx={14} fill={AMYT} />
          <text x={1265} y={BASE - 60 * 5.2 - 34} fontSize={52} fontWeight={900} textAnchor="middle" fill="#fff">Amy ?</text>
          <rect x={1480} y={BASE - 46 * 5.2 - 90} width={230} height={74} rx={14} fill={PUR} />
          <text x={1595} y={BASE - 46 * 5.2 - 34} fontSize={52} fontWeight={900} textAnchor="middle" fill="#fff">Ben ?</text>
        </g>
      </Over>
    </>
  );
};

const QPause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={124} w={1300} size={36} mark={0} />
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'translate(0px,250px) scale(0.7)', transformOrigin: 'top left' }}>
      <Graph />
      <Legend x={X0 + 20} y={BASE - 16 * K - 70} />
    </div>
    <Choices x={60} y={385} start={() => 0} items={CHOICES} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: read the bars ----------
const Read: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = at(scene, 2, 0.45);
  return (
    <>
      <Graph labels={(who, i) => at(scene, who, (who ? [0.26, 0.38, 0.50, 0.62, 0.76] : [0.30, 0.40, 0.51, 0.63, 0.75])[i])} />
      <Legend x={X0 + 20} y={BASE - 16 * K - 70} />
      <Box x={1020} y={150} s={at(scene, 0, 0.92)} style={{ color: AMYT }}><Tex tex={T`10+12+11+14+13=60`} size={52} /></Box>
      <Box x={1020} y={260} s={at(scene, 1, 0.85)} style={{ color: PUR }}><Tex tex={T`6+8+9+11+12=46`} size={52} /></Box>
      <Box x={1020} y={380} s={at(scene, 2, 0.1)} style={{ color: INK }}><Tex tex={T`60-46=14`} size={64} /></Box>
      <GapBar x={1250} y={640} gap={track(f, [[g, 0], [g + 24, 14]]) * 0.6} label={<>Amy ahead by 14 km</>} labelColor={AMB} o={ease(f, g, 10)} />
    </>
  );
};

// ---------- solution 1: week by week table ----------
const COLS = [120, 360, 560, 760, 1100];
const ROWS = [150, 240, 330, 420, 510];
const Cell: React.FC<{ c: number; r: number; s: number; color?: string; children: React.ReactNode }> = ({ c, r, s, color = INK, children }) => (
  <Box x={COLS[c]} y={ROWS[r]} s={s} style={{ color, fontWeight: 900 }}>{children}</Box>
);
const Gap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2, L3, L4, L5, L6] = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i, 0));
  const slide = track(f, [[at(scene, 5, 0.35), 5], [at(scene, 5, 0.8), -2]]);
  const g = f < at(scene, 1, 0.3) ? 14 : f < at(scene, 2, 0.8) ? 13 : f < at(scene, 3, 0.8) ? 10 : f < L5 + 1 ? 5 : slide;
  const gapLabel =
    f < at(scene, 1, 0.55) ? 'Amy ahead by 14 km' : f < at(scene, 2, 0.85) ? 'Amy ahead by 13 km' : f < at(scene, 3, 0.85) ? 'Amy ahead by 10 km' : f < at(scene, 5, 0.3) ? 'Amy ahead by 5 km' : f < at(scene, 5, 0.85) ? '' : 'Ben ahead by 2 km';
  const gapColor = f >= at(scene, 5, 0.85) ? GRN : AMB;
  const reveal = f >= L6;
  return (
    <>
      <Box x={COLS[0]} y={ROWS[0] - 12} s={0} style={{ color: C.muted }}>week</Box>
      <Box x={COLS[1]} y={ROWS[0] - 12} s={0} style={{ color: PUR }}>Ben</Box>
      <Box x={COLS[2]} y={ROWS[0] - 12} s={0} style={{ color: AMYT }}>Amy</Box>
      <Box x={COLS[3]} y={ROWS[0] - 12} s={0} style={{ color: C.muted }}>Ben gains</Box>
      <Box x={COLS[4]} y={ROWS[0] - 12} s={0} style={{ color: AMB }}>gap</Box>
      <Over><line x1={110} x2={1400} y1={ROWS[0] + 56} y2={ROWS[0] + 56} stroke={C.line} strokeWidth={4} /></Over>
      {/* row week 6 */}
      <Cell c={0} r={1} s={L0}>6</Cell>
      <Cell c={1} r={1} s={at(scene, 0, 0.42)} color={PUR}>14</Cell>
      <Cell c={2} r={1} s={at(scene, 0, 0.88)} color={AMYT}>13</Cell>
      <Cell c={3} r={1} s={at(scene, 1, 0.3)} color={GRN}>+1</Cell>
      <Cell c={4} r={1} s={at(scene, 1, 0.65)} color={AMB}>13</Cell>
      <Box x={COLS[0]} y={ROWS[4] + 100} s={at(scene, 0, 0.08)} e={at(scene, 1, 0.1)} style={{ color: PUR }}>week 5: 12, then +2 = 14</Box>
      {/* row week 7 */}
      <Cell c={0} r={2} s={L2}>7</Cell>
      <Cell c={1} r={2} s={at(scene, 2, 0.12)} color={PUR}>16</Cell>
      <Cell c={2} r={2} s={at(scene, 2, 0.3)} color={AMYT}>13</Cell>
      <Cell c={3} r={2} s={at(scene, 2, 0.55)} color={GRN}>+3</Cell>
      <Cell c={4} r={2} s={at(scene, 2, 0.88)} color={AMB}>10</Cell>
      {/* row week 8 */}
      <Cell c={0} r={3} s={L3}>8</Cell>
      <Cell c={1} r={3} s={at(scene, 3, 0.08)} color={PUR}>18</Cell>
      <Cell c={2} r={3} s={at(scene, 3, 0.3)} color={AMYT}>13</Cell>
      <Cell c={3} r={3} s={at(scene, 3, 0.55)} color={GRN}>+5</Cell>
      <Cell c={4} r={3} s={at(scene, 3, 0.88)} color={AMB}>5</Cell>
      {/* next row (week 9 only named in the last line) */}
      <Box x={COLS[0]} y={ROWS[4]} s={L4} style={{ color: C.muted, fontWeight: 900, opacity: reveal ? 0 : 1 }}>next</Box>
      {reveal && <Box x={COLS[0]} y={ROWS[4]} s={L6} style={{ color: GRN, fontWeight: 900 }}>week 9</Box>}
      <Cell c={1} r={4} s={at(scene, 4, 0.2)} color={PUR}>20</Cell>
      <Cell c={2} r={4} s={at(scene, 4, 0.45)} color={AMYT}>13</Cell>
      <Cell c={3} r={4} s={at(scene, 4, 0.75)} color={GRN}>+7</Cell>
      <Cell c={4} r={4} s={at(scene, 5, 0.85)} color={GRN}>+2 ahead</Cell>
      {reveal && (
        <Over>
          <rect x={100} y={ROWS[4] - 8} width={1300} height={76} rx={16} fill="none" stroke={GRN} strokeWidth={6} opacity={ease(f, L6, 10)} />
        </Over>
      )}
      <GapBar y={740} gap={g * 0.5} label={gapLabel} labelColor={gapColor} />
      <Badge x={1560} y={330} start={at(scene, 6, 0.05)} chime={at(scene, 6, 1)}>Choice C</Badge>
    </>
  );
};

// ---------- solution 2: layers ----------
const GP = 92;
const GX = 190;
const GY = 200;
const LC = [AMB, C.blue, PUR, C.primary];
const gx = (c: number) => GX + c * GP;
const gy = (r: number) => GY + r * GP;
const Layers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [, L1, L2, L3, L4, L5, L6, L7] = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i, 0));
  const layerStart = (k: number) => at(scene, 0, [0.55, 0.68, 0.82, 0.91][k]);
  const outline = (k: number) => ease(f, at(scene, 1, 0.1 + k * 0.22), 12);
  const right = 1 - ease(f, L4 - 4, 10);
  const wkO = ease(f, L4, 12);
  return (
    <>
      <Over>
        {range(4).map((r) =>
          range(4).map((c) => {
            const k = Math.max(r, c);
            const s = layerStart(k) + ((c + r) % 3) * 2;
            const o = ease(f, s, 8);
            return <circle key={`${r}${c}`} cx={gx(c)} cy={gy(r)} r={30 * (0.6 + 0.4 * o)} fill={LC[k]} opacity={o} />;
          }),
        )}
        {range(4).map((k) => (
          <rect key={k} x={gx(0) - 44} y={gy(0) - 44} width={(k + 1) * GP - 4} height={(k + 1) * GP - 4} rx={12} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="14 10" opacity={outline(k) * (k === 3 ? 1 : 0.9)} />
        ))}
        {f >= at(scene, 3, 0.1) && (
          <rect x={gx(0) - 44} y={gy(0) - 44} width={3 * GP - 4} height={3 * GP - 4} rx={12} fill="none" stroke={RED} strokeWidth={8} opacity={ease(f, at(scene, 3, 0.1), 8) * (1 - ease(f, L4, 10))} />
        )}
      </Over>
      {range(4).map((c) => (
        <Box key={c} x={gx(c) - 30} y={gy(3) + 52} s={at(scene, 4, 0.05 + c * 0.17)} style={{ width: 60, textAlign: 'center', color: LC[c], fontWeight: 900 }}>{6 + c}</Box>
      ))}
      <Box x={gx(3) + 60} y={gy(3) + 52} s={at(scene, 4, 0.05)} style={{ color: C.muted }}>week</Box>
      <div style={{ opacity: right }}>
        <Box x={620} y={140} s={layerStart(0)} style={{ color: INK }}>
          <span style={{ color: LC[0] }}>1</span>
          {f >= layerStart(1) ? <> + <span style={{ color: LC[1] }}>3</span></> : null}
          {f >= layerStart(2) ? <> + <span style={{ color: LC[2] }}>5</span></> : null}
          {f >= layerStart(3) ? <> + <span style={{ color: LC[3] }}>7</span></> : null}
          <span style={{ color: C.muted, fontSize: 44 }}>  Ben&apos;s gains</span>
        </Box>
        <Box x={620} y={240} s={at(scene, 1, 0.1)} style={{ color: INK }}>
          1, {f >= at(scene, 1, 0.32) ? '4, ' : ''}{f >= at(scene, 1, 0.54) ? '9, ' : ''}{f >= at(scene, 1, 0.76) ? '16' : ''}
          <span style={{ color: C.muted, fontSize: 44 }}>  total gained so far</span>
        </Box>
        <Box x={620} y={350} s={L2} style={{ color: INK }}><Tex tex={T`2\times2=4`} size={64} /></Box>
        <Box x={1020} y={350} s={at(scene, 2, 0.55)} style={{ color: INK }}><Tex tex={T`3\times3=9`} size={64} /></Box>
        <Box x={620} y={470} s={L3} style={{ color: INK }}>needs more than 14</Box>
        <Box x={620} y={560} s={at(scene, 3, 0.2)} e={at(scene, 3, 0.5)} style={{ color: RED }}><Tex tex={T`3\times3=9`} size={64} /> too few</Box>
        <Box x={620} y={560} s={at(scene, 3, 0.55)} e={L4} style={{ color: GRN }}><Tex tex={T`4\times4=16>14`} size={64} /></Box>
      </div>
      <Box x={620} y={200} s={L4 + 6} e={L5 - 4} style={{ color: INK }}>4 weeks: 6, 7, 8, 9</Box>
      <Box x={620} y={200} s={L5} e={L7} style={{ color: AMYT }}><Tex tex={T`60+4\times13=112`} size={64} /></Box>
      <Box x={620} y={320} s={L6} e={L7} style={{ color: PUR }}><Tex tex={T`46+14+16+18+20=114`} size={64} /></Box>
      <Box x={620} y={450} s={at(scene, 6, 0.75)} e={L7} style={{ color: GRN }}>114 beats 112: Ben is ahead!</Box>
      <Box x={620} y={200} s={L7} style={{ color: INK }}>gains 1, 3, 5, 7 …</Box>
      <Box x={620} y={300} s={at(scene, 7, 0.45)} style={{ color: GRN }}>the odd numbers make squares</Box>
      <div style={{ opacity: wkO * 0 }} />
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ y: number; h: number; s: number; children: React.ReactNode }> = ({ y, h, s, children }) => (
  <Box x={120} y={y} s={s} style={{ width: 1580, height: h, boxSizing: 'border-box', background: C.card, borderLeft: `14px solid ${RED}`, borderRadius: 24, padding: '14px 34px', boxShadow: '0 4px 18px rgba(30,40,80,0.08)', whiteSpace: 'normal' }}>
    {children}
  </Box>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const cross = ease(f, S(3, 0.15), 10);
  return (
    <>
      <TCard y={120} h={92} s={S(0, 0.2)}><span style={{ color: RED }}>A</span> week 7: Ben is still 10 behind</TCard>
      <TCard y={232} h={92} s={S(1, 0.05)}><span style={{ color: RED }}>B</span> week 8: gained <Tex tex={T`1+3+5=9`} size={52} />, not 14</TCard>
      <TCard y={344} h={250} s={S(2, 0.25)}>
        <span style={{ color: RED }}>D</span> week 10: Ben runs 12 again in week 6?
        <div style={{ marginTop: 14, position: 'relative', height: 150 }}>
          {[12, 14, 16, 18, 20].map((v, i) => (
            <Box key={v} x={20 + i * 150} y={0} s={S(2, 0.7)} style={{ color: i === 0 ? RED : INK, fontWeight: 900, fontSize: 64 }}>{v}</Box>
          ))}
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={800} height={100}>
            <line x1={10} x2={100} y1={78} y2={6} stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={cross} />
          </svg>
          <Box x={20} y={86} s={S(3, 0.25)} style={{ color: GRN, fontWeight: 900, fontSize: 56 }}>week 6 is 14: two more than week 5</Box>
        </div>
      </TCard>
      <TCard y={614} h={92} s={S(4, 0.05)}><span style={{ color: RED }}>E</span> week 11: ahead too, but not the first</TCard>
    </>
  );
};

// ---------- variant ----------
const Pig: React.FC<{ x: number; y: number; color: string; s: number }> = ({ x, y, color, s }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 12);
  return (
    <g transform={`translate(${x},${y}) scale(${0.8 + 0.2 * o})`} opacity={o}>
      <ellipse cx={0} cy={0} rx={150} ry={105} fill={color} />
      <polygon points="-70,-90 -30,-150 0,-95" fill={color} />
      <ellipse cx={150} cy={14} rx={46} ry={38} fill="#fff" fillOpacity={0.35} stroke={color} strokeWidth={5} />
      <circle cx={140} cy={14} r={8} fill={INK} />
      <circle cx={166} cy={14} r={8} fill={INK} />
      <circle cx={95} cy={-30} r={11} fill={INK} />
      <rect x={-110} y={90} width={40} height={50} rx={10} fill={color} />
      <rect x={60} y={90} width={40} height={50} rx={10} fill={color} />
      <rect x={-50} y={-100} width={110} height={14} rx={7} fill={INK} />
    </g>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Over>
      <Pig x={420} y={380} color={PUR} s={at(scene, 0, 0.12)} />
      <Pig x={1300} y={380} color={C.blue} s={at(scene, 0, 0.62)} />
    </Over>
    <Box x={190} y={120} s={at(scene, 0, 0.2)} style={{ color: PUR, fontSize: 56, fontWeight: 900 }}>Mia  $50</Box>
    <Box x={1080} y={120} s={at(scene, 0, 0.7)} style={{ color: C.blue, fontSize: 56, fontWeight: 900 }}>Leo  $19</Box>
    <Box x={150} y={560} s={at(scene, 1, 0.1)} style={{ color: PUR }}>+$10 every week</Box>
    <Box x={980} y={560} s={at(scene, 1, 0.55)} style={{ color: C.blue }}>+$12 in week 1</Box>
    <Box x={980} y={640} s={at(scene, 2, 0.1)} style={{ color: C.blue }}>then 3 more each week</Box>
    <Box x={150} y={760} s={at(scene, 3, 0.05)} style={{ color: INK }}>When does <span style={{ color: C.blue }}>Leo</span> first have more?</Box>
  </>
);
const QPause2: SceneComponent = ({ scene }) => (
  <>
    <Box x={120} y={130} s={0} style={{ background: C.card, borderRadius: 28, padding: '22px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: 'normal', width: 1100, lineHeight: 1.35 }}>
      <span style={{ color: PUR }}>Mia</span> has $50 and saves $10 every week.
      <br />
      <span style={{ color: C.blue }}>Leo</span> has $19 and saves $12 in week 1, then 3 more each week.
      <br />
      After how many weeks does Leo first have more?
    </Box>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const VAns: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Box x={120} y={110} s={S(0, 0.1)} style={{ color: INK }}><Tex tex={T`50-19=31`} size={72} /> <span style={{ color: AMB, fontSize: 48 }}>Leo starts 31 behind</span></Box>
      <Box x={120} y={230} s={S(1, 0.12)} style={{ color: C.blue }}>Leo saves <Tex tex={T`12,\ 15,\ 18`} size={64} /></Box>
      <Box x={120} y={330} s={S(1, 0.82)} style={{ color: GRN }}>gains (minus 10) <Tex tex={T`2,\ 5,\ 8`} size={64} /></Box>
      <Box x={120} y={450} s={S(2, 0.12)} style={{ color: INK }}><Tex tex={T`2+5+8=15`} size={64} /></Box>
      <Box x={120} y={540} s={S(2, 0.5)} style={{ color: INK }}><Tex tex={T`15+11=26`} size={64} /> <span style={{ color: RED }}>not enough</span></Box>
      <Box x={120} y={630} s={S(3, 0.2)} style={{ color: INK }}><Tex tex={T`26+14=40>31`} size={64} /></Box>
      <Badge x={1400} y={700} start={S(4, 0.1)} chime={S(4, 1)} chimeDur={30}>5 weeks</Badge>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 1, 0.05);
  const t1 = at(scene, 1, 0.9);
  const step = (a: number) => a + (t1 - t0) * 0.0;
  void step;
  const g = track(f, [[t0, 14], [t0 + 10, 13], [t0 + 28, 13], [t0 + 38, 10], [t0 + 56, 10], [t0 + 66, 5], [t0 + 82, 5], [t0 + 100, -2]]);
  const shown = f < t0 + 10 ? 14 : f < t0 + 38 ? 13 : f < t0 + 66 ? 10 : f < t0 + 95 ? 5 : -2;
  return (
    <>
      <Box x={120} y={130} s={at(scene, 0, 0.35)} style={{ color: INK }}>follow the <span style={{ color: AMB }}>gap</span>, not the two totals</Box>
      <GapBar y={470} gap={g * 0.9} label={shown > 0 ? <>gap: {shown} km</> : <>Ben is ahead!</>} labelColor={shown > 0 ? AMB : GRN} />
      <Box x={120} y={640} s={at(scene, 1, 0.1)} style={{ color: C.muted }}>
        <Tex tex={T`14\to13\to10\to5\to\text{flip}`} size={64} />
      </Box>
      <SignOff start={at(scene, 2, 0.1)} text="Keep chasing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: QPause,
  'sol1-read': Read,
  'sol1-gap': Gap,
  sol2: Layers,
  traps: Traps,
  variant: Variant,
  try2: QPause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the bar graph with "?" bars from week 6 on. No totals, no answer.
export const Thumb: React.FC = () => {
  const k = 22;
  const base = 480;
  const pitch = 88;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Catch her', <span key="w" style={{ color: RED }}>when?</span>]}>
      <svg width={620} height={560} viewBox="0 0 620 560">
        <line x1={0} x2={620} y1={base} y2={base} stroke={C.line} strokeWidth={6} />
        {range(7).map((i) => {
          const x = 10 + i * pitch;
          const a = A[i];
          const b = B[i];
          return i < 5 ? (
            <g key={i}>
              <rect x={x} y={base - a * k} width={38} height={a * k} fill={AMYC} stroke="#000" strokeWidth={3} />
              <rect x={x + 38} y={base - b * k} width={38} height={b * k} fill="#fff" stroke="#000" strokeWidth={3} />
            </g>
          ) : (
            <g key={i}>
              <rect x={x} y={base - 280} width={38} height={280} fill="none" stroke={AMYT} strokeWidth={4} strokeDasharray="10 8" />
              <rect x={x + 38} y={base - 280} width={38} height={280} fill="none" stroke={PUR} strokeWidth={4} strokeDasharray="10 8" />
              <text x={x + 38} y={base - 120} fontSize={80} fontWeight={900} textAnchor="middle" fill={RED}>?</text>
            </g>
          );
        })}
      </svg>
    </ThumbFrame>
  );
};
