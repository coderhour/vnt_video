import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-fifth-value-of-a-cubic';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const tx = String.raw;

const GB = '#6b86a8'; // P(0)
const GREEN = '#0cc281'; // P(1), P(3) once they are twins
const PU = '#7b61ff'; // P(2)
const TEAL = '#16b5c7'; // P(3) before the twins
const COL = [GB, GREEN, PU, GREEN];
const COL0 = [GB, GREEN, PU, TEAL];
const BLUE = '#3c83f6';
const OFF = '#d5dae4';
const PN = ['P(0)', 'P(1)', 'P(2)', 'P(3)'];
const NEVER = 1e9;

const pulse = (f: number, s: number) => (f < s || f > s + 18 ? 1 : 1 + 0.7 * Math.sin((Math.PI * (f - s)) / 18));
const flip = (f: number, init: number, ch: [number, number][]) => {
  let prev = init;
  let v = init;
  for (const [t, to] of ch) {
    if (f >= t) {
      v = prev + (to - prev) * ease(f, t, 8);
      prev = to;
    }
  }
  return v;
};

// ---------- generic bits ----------
/** Maths text at (x, y = vertical centre). `wipe` reveals it left to right. */
const TX: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; o?: number; center?: boolean; wipe?: number; style?: React.CSSProperties }> = ({
  x, y, tex, size = 56, color = C.ink, o = 1, center, wipe = 1, style,
}) => {
  if (o <= 0 || wipe <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, color,
        transform: `translate(${center ? '-50%' : '0'}, calc(-50% + ${(1 - o) * 14}px))`,
        clipPath: wipe < 1 ? `inset(-20px ${(1 - wipe) * 100}% -20px -20px)` : undefined, ...style,
      }}
    >
      <Tex tex={tex} size={size} />
    </div>
  );
};
/** Plain text at (x, y = vertical centre). */
const TT: React.FC<{ x: number; y: number; size?: number; weight?: number; color?: string; o?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, size = 52, weight = 800, color = C.ink, o = 1, center, style, children,
}) => {
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, calc(-50% + ${(1 - o) * 14}px))`, ...style }}>
      {children}
    </div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; h: number; o?: number; border?: string; bg?: string; dashed?: boolean; size?: number; color?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({
  x, y, w, h, o = 1, border = C.line, bg = C.card, dashed, size = 56, color = C.ink, children, style,
}) => {
  if (o <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o, transform: `translateY(${(1 - o) * 14}px)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', borderRadius: 18,
        background: bg, border: `${dashed ? 4 : 5}px ${dashed ? 'dashed' : 'solid'} ${border}`, fontSize: size, fontWeight: 900, color, ...style,
      }}
    >
      {children}
    </div>
  );
};
const Pl: React.FC<{ x: number; y: number; color: string; o?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, o = 1, size = 48, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  );
const RedX: React.FC<{ x: number; y: number; o: number; r?: number }> = ({ x, y, o, r = 44 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: C.red, color: '#fff', fontSize: r * 1.3, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * o})`, opacity: o }}>✕</div>
  );
const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Toggle: React.FC<{ x: number; y: number; label: string; color: string; on: number; o?: number; glow?: number; val?: boolean; lab?: number }> = ({ x, y, label, color, on, o = 1, glow = 0, val = true, lab = 52 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x - 100, top: y, width: 200, opacity: o, textAlign: 'center' }}>
      <div style={{ fontSize: lab, fontWeight: 900, color, lineHeight: 1.2 }}>{label}</div>
      <div style={{ margin: '6px auto 0', width: 130, height: 66, borderRadius: 33, background: on > 0.5 ? color : OFF, position: 'relative', boxShadow: glow > 0 ? `0 0 0 ${10 * glow}px ${color}55` : undefined }}>
        <div style={{ position: 'absolute', top: 7, left: 7 + on * 64, width: 52, height: 52, borderRadius: 26, background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,.25)' }} />
      </div>
      {val && <div style={{ fontSize: 56, fontWeight: 900, color: on > 0.5 ? color : C.muted, marginTop: 2 }}>{on > 0.5 ? '1' : '0'}</div>}
    </div>
  );

// ---------- the curve plot ----------
const PF = (x: number) => (-(x - 1) * (x - 3) * (2 * x - 1)) / 3;
const DOTS: [number, number][] = [[0, 1], [1, 0], [2, 1], [3, 0], [4, -7]];
type PlotP = {
  x0: number; y0: number; w: number; h: number; ymin?: number; ymax?: number; curveTo: number; dots: number[]; pulses?: number[];
  yl: number[]; fs?: number; lab4?: number; ask?: number; askY?: number; arrow?: number; xhl?: number[]; lw?: number; ticks?: boolean;
};
const Plot: React.FC<PlotP> = ({ x0, y0, w, h, ymin = -8, ymax = 2, curveTo, dots, pulses = [], yl, fs = 44, lab4 = 0, ask = 0, askY = -1.2, arrow = 0, xhl = [], lw = 7, ticks = true }) => {
  const X0 = -0.3;
  const X1 = 4.4;
  const sx = (x: number) => x0 + ((x - X0) / (X1 - X0)) * w;
  const sy = (y: number) => y0 + ((ymax - y) / (ymax - ymin)) * h;
  const n = Math.max(2, Math.ceil(curveTo * 40));
  const path = curveTo > 0 ? Array.from({ length: n + 1 }, (_, k) => { const x = (curveTo * k) / n; return `${k ? 'L' : 'M'}${sx(x).toFixed(1)} ${sy(PF(x)).toFixed(1)}`; }).join(' ') : '';
  const dotCol = [GB, GREEN, PU, TEAL, C.red];
  return (
    <g fontFamily={NUNITO}>
      {[0, 1, 2, 3, 4].map((k) => (
        <line key={k} x1={sx(k)} x2={sx(k)} y1={sy(ymax)} y2={sy(ymin)} stroke={xhl[k] ? PU : C.line} strokeWidth={xhl[k] ? 8 : 3} opacity={xhl[k] ? 0.25 + 0.5 * xhl[k] : 1} strokeDasharray={xhl[k] ? undefined : '8 8'} />
      ))}
      <line x1={sx(0)} x2={sx(X1)} y1={sy(0)} y2={sy(0)} stroke={C.ink} strokeWidth={3} />
      <line x1={sx(0)} x2={sx(0)} y1={sy(ymax)} y2={sy(ymin)} stroke={C.ink} strokeWidth={3} />
      {yl.map((v) => (
        <text key={v} x={sx(0) - 18} y={sy(v)} fontSize={fs} fontWeight={800} fill={C.muted} textAnchor="end" dominantBaseline="central">{v < 0 ? `−${-v}` : v}</text>
      ))}
      {ticks && [0, 1, 2, 3, 4].map((k) => (
        <text key={k} x={sx(k)} y={y0 + h + fs * 0.9} fontSize={fs} fontWeight={800} fill={C.muted} textAnchor="middle">{k}</text>
      ))}
      <text x={sx(X1) - 4} y={sy(0) - fs * 0.5} fontSize={fs} fontWeight={800} fill={C.ink} textAnchor="end">x</text>
      <text x={sx(0) + 16} y={sy(ymax) + fs * 0.7} fontSize={fs} fontWeight={800} fill={C.ink}>P(x)</text>
      {path && <path d={path} fill="none" stroke={BLUE} strokeWidth={lw} strokeLinecap="round" />}
      {DOTS.map(([x, y], i) => {
        const o = i === 4 ? lab4 : (dots[i] ?? 1);
        if (o <= 0) return null;
        return <circle key={i} cx={sx(x)} cy={sy(y)} r={(lw * 2.1) * (pulses[i] ?? 1)} fill={dotCol[i]} stroke="#fff" strokeWidth={4} opacity={o} />;
      })}
      {lab4 > 0 && (
        <text x={sx(4) - 34} y={sy(-7)} fontSize={fs * 1.45} fontWeight={900} fill={C.red} textAnchor="end" dominantBaseline="central" opacity={lab4}>P(4) = −7</text>
      )}
      {ask > 0 && (
        <g opacity={ask}>
          <line x1={sx(4)} x2={sx(4)} y1={sy(ymax)} y2={sy(ymin)} stroke={C.red} strokeWidth={6} strokeDasharray="14 12" />
          <text x={sx(4)} y={sy(askY)} fontSize={fs * 3} fontWeight={900} fill={C.red} textAnchor="middle" dominantBaseline="central">?</text>
        </g>
      )}
      {arrow > 0 && (
        <g opacity={arrow} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="4 14">
          <path d={`M${sx(3) + 26} ${sy(0) + 10} L${sx(4) - 44} ${sy(askY) - 30}`} />
        </g>
      )}
    </g>
  );
};

// ---------- difference table ----------
const DiffTable: React.FC<{ cx: number; y0: number; rowH: number; pitch: number; rows: string[][]; t: (r: number, i: number) => number; w?: number; h?: number; size?: number; hi?: (r: number, i: number) => string | undefined }> = ({ cx, y0, rowH, pitch, rows, t, w = 150, h = 84, size = 60, hi }) => {
  const f = useCurrentFrame();
  const pos = (r: number, i: number): [number, number] => [cx + (i - (rows[r].length - 1) / 2) * pitch, y0 + r * rowH];
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {rows.flatMap((row, r) =>
          r === 0 ? [] : row.flatMap((_, i) => [i, i + 1].map((pi) => {
            const [px, py] = pos(r - 1, pi);
            const [cxx, cy] = pos(r, i);
            return <line key={`${r}-${i}-${pi}`} x1={px} y1={py + h / 2} x2={cxx} y2={cy - h / 2} stroke="#b8c0d0" strokeWidth={4} opacity={ease(f, t(r, i), 10)} />;
          })),
        )}
      </svg>
      {rows.flatMap((row, r) =>
        row.map((v, i) => {
          const [x, y] = pos(r, i);
          const hl = hi?.(r, i);
          return <Box key={`${r}-${i}`} x={x} y={y} w={w} h={h} size={size} o={ease(f, t(r, i), 12)} border={hl ?? C.line} bg={hl ? `${hl}22` : C.card}>{v}</Box>;
        }),
      )}
    </>
  );
};

// ---------- question card (intro, question, try, asked) ----------
const ChoiceRow: React.FC<{ y: number; at?: (i: number) => number }> = ({ y, at: a }) => {
  const f = useCurrentFrame();
  return (
    <>
      {['6', '8', '9', '12', '16'].map((v, i) => (
        <div key={i} style={{ position: 'absolute', left: 60 + i * 218, top: y, width: 196, height: 96, borderRadius: 20, background: C.card, border: `4px solid ${C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 56, fontWeight: 900, transform: `scale(${a ? 1 + (pulse(f, a(i)) - 1) * 0.14 : 1})` }}>
          <span style={{ color: C.muted, fontSize: 40 }}>{'ABCDE'[i]}</span>
          {v}
        </div>
      ))}
    </>
  );
};
const QCard: React.FC<{ m?: [number, number, number]; pulses?: (i: number) => number }> = ({ m = [NEVER, NEVER, NEVER], pulses }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: ease(f, 0, 10) }}>
      <div style={{ position: 'absolute', left: 60, top: 132, width: 1120, fontSize: 54, fontWeight: 600, lineHeight: 1.35 }}>
        <div>A polynomial P(x) has <Mark on={m[0]}>degree at most 3</Mark>.</div>
        <div style={{ marginTop: 14 }}><Mark on={m[1]}>P(0), P(1), P(2) and P(3) are each 0 or 1.</Mark></div>
        <div style={{ marginTop: 14 }}>How many <Mark on={m[2]}>different values can P(4) take?</Mark></div>
      </div>
      <ChoiceRow y={620} at={pulses} />
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const to4 = ease(f, a(1, 0.05), a(1, 0.6) - a(1, 0.05));
  const curveTo = 3 * ease(f, 0, 26) + to4;
  const ps = [0.42, 0.56, 0.7, 0.85].map((t) => pulse(f, a(0, t)));
  return (
    <Stage>
      <Plot x0={200} y0={130} w={1500} h={640} curveTo={curveTo} dots={[1, 1, 1, 1]} pulses={ps} yl={[1, 0, -7]} fs={48} lab4={ease(f, a(1, 0.55), 10)} />
    </Stage>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const xhl = [0, 1, 2, 3].map((k) => { const s = a(1, 0.3 + 0.14 * k); return f >= s && f < s + 30 ? Math.sin((Math.PI * (f - s)) / 30) : 0; });
  const ps = [0, 1, 2, 3].map((k) => pulse(f, a(1, 0.3 + 0.14 * k)));
  const ops = [0.3, 0.45, 0.58, 0.72, 0.88];
  return (
    <>
      <QCard m={[a(0, 0.55), a(1, 0.2), a(2, 0.2)]} pulses={(i) => a(3, ops[i])} />
      <Stage>
        <g opacity={ease(f, 0, 10)}>
          <Plot x0={1290} y0={150} w={560} h={470} curveTo={3} dots={[1, 1, 1, 1]} pulses={ps} xhl={xhl} yl={[1, 0]} fs={44} lw={6} />
        </g>
      </Stage>
    </>
  );
};

// ---------- asked ----------
const TXS = [260, 590, 920, 1250];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const st = [
    flip(f, 0, [[a(0, 0.5), 1]]),
    flip(f, 0, [[a(0, 0.3), 1], [a(0, 0.78), 0]]),
    flip(f, 0, [[a(0, 0.65), 1]]),
    flip(f, 0, [[a(0, 0.4), 1]]),
  ];
  const boxO = ease(f, a(2, 0), 12);
  const cmp = ease(f, a(2, 0.4), 12);
  return (
    <>
      {PN.map((l, i) => <Toggle key={i} x={TXS[i]} y={130} label={l} color={COL0[i]} on={st[i]} />)}
      <Box x={1700} y={265} w={330} h={120} o={boxO} border={C.red} size={54} color={C.red} style={{ borderStyle: 'dashed' }}>P(4) = ?</Box>
      <TT x={1700} y={165} size={44} color={C.muted} o={boxO} center>at x = 4</TT>
      <TX x={960} y={480} tex={tx`2\times2\times2\times2`} size={78} center o={ease(f, a(1, 0.3), 12)} />
      <TX x={1250} y={480} tex={tx`=16\text{ settings}`} size={78} o={ease(f, a(1, 0.72), 12)} style={{ transform: 'translate(0,-50%)' }} />
      <div style={{ opacity: cmp }}>
        <Box x={450} y={630} w={340} h={90} size={52} border={GB}>1 1 0 0</Box>
        <Box x={450} y={740} w={340} h={90} size={52} border={GB}>1 0 0 1</Box>
        <TT x={760} y={685} size={56} color={C.muted}>→</TT>
        <Box x={1150} y={685} w={420} h={130} size={50} border={C.amber} bg="#fff7e6">same value?</Box>
      </div>
    </>
  );
};

// ---------- pause scenes ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <Countdown scene={scene} seconds={5} x={1520} y={560} tick={TICK} />
  </>
);

// ---------- sol1-cubes ----------
const CUBES = [['0', '1', '8', '27', '64'], ['1', '7', '19', '37'], ['6', '12', '18'], ['6', '6']];
const Cubes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const t = (r: number, i: number) => (r === 0 ? a(0, 0.3 + 0.13 * i) : r === 1 ? a(1, 0.2 + 0.15 * i) : r === 2 ? a(2, 0.12 + 0.1 * i) : a(2, 0.5 + 0.1 * i));
  const hi = (r: number) => (r === 3 && f >= a(2, 0.8) ? GREEN : undefined);
  return (
    <>
      <TX x={110} y={200} tex={tx`x^3`} size={60} o={ease(f, a(0, 0.05), 12)} center />
      {[1, 2, 3].map((r) => <TX key={r} x={110} y={200 + 130 * r} tex={`\\text{row }${r}`} size={46} color={C.muted} center o={ease(f, t(r, 0), 12)} />)}
      <DiffTable cx={640} y0={200} rowH={130} pitch={190} rows={CUBES} t={t} hi={hi} />
      <Pl x={960} y={590} color={GREEN} o={ease(f, a(2, 0.8), 12)} size={44}>constant</Pl>
      <div style={{ opacity: ease(f, a(3, 0), 12) * (1 - ease(f, a(4, 0), 10)) }}>
        <TX x={1150} y={190} tex={tx`(x+1)^3-x^3`} size={48} />
        <TX x={1150} y={290} tex={tx`=\cancel{x^3}+3x^2+3x+1-\cancel{x^3}`} size={48} o={ease(f, a(3, 0.3), 12)} />
        <TX x={1150} y={390} tex={tx`=3x^2+3x+1`} size={48} o={ease(f, a(3, 0.55), 12)} />
        <TX x={960} y={720} tex={tx`\text{degree }3\to2\to1\to\text{constant}`} size={58} center o={ease(f, a(3, 0.75), 12)} />
      </div>
      <Box x={960} y={720} w={1300} h={110} size={54} o={ease(f, a(4, 0.1), 12)} border={GREEN}>degree at most 3 → row three is constant</Box>
    </>
  );
};

// ---------- sol1-rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const wp = (i: number, s: number, e: number) => ease(f, a(i, s), a(i, e) - a(i, s));
  return (
    <>
      {['P(0)', 'P(1)', 'P(2)', 'P(3)', 'P(4)'].map((l, i) => (
        <Box key={i} x={200 + 300 * i} y={165} w={190} h={64} size={46} dashed={i === 4} border={i === 4 ? C.muted : C.line} color={i === 4 ? C.muted : C.ink} o={ease(f, a(0, 0.1 + 0.1 * i), 10)}>{l}</Box>
      ))}
      {['P(1) − P(0)', 'P(2) − P(1)', '', ''].map((l, i) => (
        <Box key={i} x={350 + 300 * i} y={245} w={285} h={64} size={48} dashed={!l} border={l ? GB : C.line} o={ease(f, a(0, 0.55 + 0.1 * i), 10)}>{l}</Box>
      ))}
      <TX x={60} y={345} tex={tx`[P(2)-P(1)]-[P(1)-P(0)]=P(2)-2P(1)+P(0)`} size={52} wipe={wp(1, 0.1, 0.8)} />
      <TX x={60} y={450} tex={tx`P(3)-3P(2)+3P(1)-P(0)`} size={48} wipe={wp(2, 0.1, 0.85)} />
      <TX x={940} y={450} tex={tx`P(4)-3P(3)+3P(2)-P(1)`} size={48} wipe={wp(3, 0.1, 0.85)} />
      <TT x={940} y={510} size={42} color={C.muted} o={ease(f, a(3, 0.55), 12)}>shift every x up by 1</TT>
      <TX x={60} y={585} tex={tx`[P(3)-2P(2)+P(1)]-[P(2)-2P(1)+P(0)]`} size={48} o={ease(f, a(2, 0.02), 12) * (1 - ease(f, a(4, 0), 10))} />
      <TX x={878} y={450} tex="=" size={72} center o={ease(f, a(4, 0.05), 10)} />
      <TX x={60} y={585} tex={tx`P(4)=P(3)-3P(2)+3P(1)-P(0)+3P(3)-3P(2)+P(1)`} size={48} wipe={wp(4, 0.3, 0.85)} />
      <Box x={960} y={725} w={1350} h={110} border={GREEN} bg="#f0fbf6" o={ease(f, a(5, 0.25), 14)}>
        <Tex tex={tx`P(4)=4P(3)-6P(2)+4P(1)-P(0)`} size={60} />
      </Box>
    </>
  );
};

// ---------- sol1-count ----------
const CG = [[0, -1, -6, -7], [4, 3, -2, -3], [8, 7, 2, 1]];
const W = ['−1', '+4', '−6', '+4'];
const GX = [650, 850, 1050, 1250];
const GY = [545, 630, 715];
const RC = ['#eef1f6', '#fff4de', '#efeaff'];
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const on = (k: number) => (k === 0 || k === 2 ? flip(f, 0, [[a(1, 0.25), 1], [a(2, 0), 0]]) : 0);
  const cellT = (r: number, c: number) => (r === 0 ? a(2, 0.45 + 0.13 * c) : r === 1 ? a(4, 0.35 + 0.13 * c) : a(5, 0.35 + 0.13 * c));
  const fl = (k: number) => { const s = a(6, 0.05 + 0.055 * k); return f >= s ? Math.max(0.35, 1 - (f - s) / 10) : 0; };
  return (
    <>
      <Box x={1200} y={145} w={1120} h={90} size={50} border={GREEN} bg="#f0fbf6"><Tex tex={tx`P(4)=4P(3)-6P(2)+4P(1)-P(0)`} size={50} /></Box>
      {PN.map((l, i) => <Toggle key={i} x={400 + 300 * i} y={215} label={l} color={COL[i]} on={on(i)} val={false} lab={48} />)}
      {W.map((w, i) => <TT key={i} x={400 + 300 * i} y={385} size={58} weight={900} color={COL[i]} center o={ease(f, a(0, 0.08 + 0.2 * i), 10)}>{w}</TT>)}
      <TX x={1640} y={265} tex={tx`-1-6=-7`} size={64} center o={ease(f, a(1, 0.55), 12)} />
      <TT x={1640} y={345} size={44} color={C.red} center o={ease(f, a(1, 0.75), 12)}>our first curve!</TT>
      {['none', 'P(0)', 'P(2)', 'both'].map((l, c) => (
        <TT key={c} x={GX[c]} y={462} size={44} color={c === 1 ? GB : c === 2 ? PU : C.muted} center o={ease(f, a(2, 0.3 + 0.1 * c), 10)}>{l}</TT>
      ))}
      {['+0', '+4', '+8'].map((l, r) => (
        <TT key={r} x={520} y={GY[r]} size={58} weight={900} style={{ transform: 'translate(-100%,-50%)' }} o={ease(f, a(3, 0.3 + 0.2 * r), 10)}>
          {l}
          <span style={{ fontSize: 38, color: C.muted, marginLeft: 14 }}>{['none on', 'one on', 'both on'][r]}</span>
        </TT>
      ))}
      {CG.flatMap((row, r) =>
        row.map((v, c) => {
          const k = r * 4 + c;
          const flash = fl(k);
          return (
            <Box key={k} x={GX[c]} y={GY[r]} w={160} h={72} size={52} o={ease(f, cellT(r, c), 10)} bg={flash ? `rgba(33,196,93,${0.12 + 0.35 * flash})` : RC[r]} border={flash ? C.green : 'transparent'}>
              {v < 0 ? `−${-v}` : v}
            </Box>
          );
        }),
      )}
      <TX x={1610} y={470} tex={tx`3\times4=12`} size={84} center o={ease(f, a(6, 0.62), 12)} />
      <Check x={1400} y={560} start={a(6, 0.8)}>Choice D</Check>
      <Chime at={a(6, 1)} />
    </>
  );
};

// ---------- sol2-block ----------
const BLK = [0, 1, 2, 3];
const Block: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const lit = (c: number) => (f >= a(2, [0.45, 0, 0.62, 0.85][c]) && c !== 1 ? 1 : 0);
  return (
    <>
      {BLK.map((k) => (
        <Box key={k} x={260 + 460 * k} y={225} w={410} h={190} o={ease(f, a(0, 0.15 + 0.17 * k), 12)} border={COL0[k]} size={44}>
          <div style={{ position: 'absolute', left: 16, top: 6, fontSize: 40, fontWeight: 900, color: COL0[k] }}>x = {k} block</div>
          <svg width={330} height={110} viewBox="0 0 330 110" style={{ position: 'absolute', bottom: 12 }}>
            <line x1={0} x2={330} y1={100} y2={100} stroke={C.line} strokeWidth={4} />
            {BLK.map((j) => <rect key={j} x={20 + j * 80} y={j === k ? 10 : 94} width={50} height={j === k ? 90 : 6} rx={4} fill={j === k ? COL0[k] : OFF} />)}
          </svg>
        </Box>
      ))}
      {/* value table of the x = 1 block */}
      <div style={{ opacity: ease(f, a(1, 0.1), 12) }}>
        <TT x={80} y={420} size={48} color={C.muted}>x</TT>
        <TT x={80} y={510} size={48} color={GREEN}>block</TT>
        {BLK.map((c) => (
          <Box key={c} x={330 + c * 110} y={420} w={96} h={72} size={52} border={lit(c) ? C.red : C.line} bg={lit(c) ? '#fdecec' : C.card}>{c}</Box>
        ))}
        {BLK.map((c) => (
          <Box key={c} x={330 + c * 110} y={510} w={96} h={72} size={52} border={c === 1 ? GREEN : C.line} bg={c === 1 ? '#f0fbf6' : C.card}>{c === 1 ? 1 : 0}</Box>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 860, top: 405, opacity: ease(f, a(2, 0.2), 12) * (1 - ease(f, a(3, 0.55), 10)), whiteSpace: 'nowrap', fontSize: 70, fontWeight: 600 }}>
        <span style={{ opacity: ease(f, a(2, 0.4), 8) }}><Tex tex="x" size={78} color={lit(0) ? C.red : C.ink} /></span>
        <span style={{ opacity: ease(f, a(2, 0.6), 8) }}><Tex tex="(x-2)" size={78} color={lit(2) ? C.red : C.ink} /></span>
        <span style={{ opacity: ease(f, a(2, 0.82), 8) }}><Tex tex="(x-3)" size={78} color={lit(3) ? C.red : C.ink} /></span>
      </div>
      <TX x={860} y={435} tex={tx`\dfrac{x(x-2)(x-3)}{2}`} size={78} o={ease(f, a(3, 0.6), 12)} />
      <TX x={860} y={615} tex={tx`\text{at }x=1:\ 1\cdot(-1)\cdot(-2)=2,\ \text{so }\div2`} size={48} o={ease(f, a(3, 0.15), 12)} />
      <TX x={860} y={745} tex={tx`\text{at }x=4:\ \dfrac{4\cdot2\cdot1}{2}=4`} size={66} o={ease(f, a(4, 0.1), 12)} />
      <Pl x={1770} y={745} color={GREEN} o={ease(f, a(4, 0.7), 12)} size={36}>weight +4</Pl>
    </>
  );
};

// ---------- sol2-all ----------
const ALL = [
  { l: 'x = 0', c: GB, f: tx`\dfrac{(x-1)(x-2)(x-3)}{-6}`, r: tx`\dfrac{6}{-6}=-1` },
  { l: 'x = 2', c: PU, f: tx`\dfrac{x(x-1)(x-3)}{-2}`, r: tx`\dfrac{12}{-2}=-6` },
  { l: 'x = 3', c: TEAL, f: tx`\dfrac{x(x-1)(x-2)}{6}`, r: tx`\dfrac{24}{6}=4` },
];
const All: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const rowsO = 1 - ease(f, a(1, 0), 10);
  const l1 = ease(f, a(1, 0.05), 12) * (1 - ease(f, a(2, 0), 10));
  const st = [flip(f, 0, [[a(1, 0.15), 1]]), 0, flip(f, 0, [[a(1, 0.25), 1]]), 0];
  return (
    <>
      <div style={{ opacity: rowsO }}>
        {ALL.map((r, i) => (
          <div key={i}>
            <TT x={70} y={200 + 195 * i} size={50} weight={900} color={r.c} o={ease(f, a(0, 0.15 + 0.2 * i), 12)}>{r.l}</TT>
            <TX x={270} y={200 + 195 * i} tex={r.f} size={62} o={ease(f, a(0, 0.15 + 0.2 * i), 12)} />
            <TT x={1010} y={200 + 195 * i} size={46} color={C.muted} o={ease(f, a(0, 0.45 + 0.17 * i), 12)}>at 4:</TT>
            <TX x={1150} y={200 + 195 * i} tex={r.r} size={66} o={ease(f, a(0, 0.5 + 0.17 * i), 12)} />
          </div>
        ))}
      </div>
      <div style={{ opacity: l1 }}>
        {PN.map((l, i) => <Toggle key={i} x={TXS[i]} y={140} label={l} color={COL0[i]} on={st[i]} />)}
        <TX x={960} y={470} tex={tx`\text{block }0+\text{block }2`} size={70} center o={ease(f, a(1, 0.45), 12)} />
        <Check x={560} y={600} start={a(1, 0.7)}>all 16 settings work</Check>
      </div>
      <TX x={960} y={200} tex={tx`P(x)-Q(x)=0\ \text{ at }x=0,1,2,3`} size={68} center o={ease(f, a(2, 0.2), 12)} />
      <TX x={960} y={390} tex={tx`4\text{ zeros, degree at most }3\ \to\ \text{it is }0\text{ everywhere}`} size={58} center o={ease(f, a(3, 0.2), 12)} />
      <Box x={960} y={600} w={1100} h={110} size={56} border={GREEN} bg="#f0fbf6" o={ease(f, a(3, 0.65), 12)}>one setting, one polynomial</Box>
    </>
  );
};

// ---------- sol2-twins ----------
const CARDS = [
  { s: ['0 1 0 0', '0 0 0 1'], v: '4' },
  { s: ['1 1 0 0', '1 0 0 1'], v: '3' },
  { s: ['0 1 1 0', '0 0 1 1'], v: '−2' },
  { s: ['1 1 1 0', '1 0 1 1'], v: '−3' },
];
const CHIPS = [0, -1, -6, -7];
const Twins: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const twin = ease(f, a(0, 0.45), 12);
  const col3 = twin > 0.5 ? GREEN : TEAL;
  const st = [0, flip(f, 0, [[a(1, 0.05), 1], [a(1, 0.45), 0]]), 0, flip(f, 0, [[a(1, 0.45), 1]])];
  const glow = [0, twin, 0, twin];
  const cardsO = ease(f, a(2, 0), 10) * (1 - ease(f, a(3, 0), 10));
  const chipsO = ease(f, a(3, 0), 10) * (1 - ease(f, a(4, 0), 10));
  const X = (v: number) => 1500 + v * 120;
  return (
    <>
      {PN.map((l, i) => <Toggle key={i} x={TXS[i] + 100} y={130} label={l} color={i === 3 ? col3 : COL0[i]} on={st[i]} glow={glow[i]} val={false} lab={48} />)}
      {W.map((w, i) => <TT key={i} x={TXS[i] + 100} y={320} size={56} weight={900} color={i === 3 ? col3 : COL0[i]} center>{w}</TT>)}
      <div style={{ position: 'absolute', left: TXS[1] + 100, top: 365, width: TXS[3] - TXS[1], height: 22, borderLeft: `6px solid ${GREEN}`, borderRight: `6px solid ${GREEN}`, borderBottom: `6px solid ${GREEN}`, opacity: ease(f, a(0, 0.6), 12) }} />
      <Pl x={(TXS[1] + TXS[3]) / 2 + 100} y={425} color={GREEN} o={ease(f, a(0, 0.7), 12)} size={46}>twins</Pl>
      <TT x={1620} y={200} size={64} weight={900} color={C.ink} center o={ease(f, a(1, 0.2), 12)}>P(4) = 4</TT>
      <div style={{ opacity: cardsO }}>
        {CARDS.map((c, k) => (
          <Box key={k} x={250 + 470 * k} y={600} w={440} h={250} border={C.line} size={46} o={ease(f, a(2, 0.15 + 0.2 * k), 12)}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
              {c.s.map((s, j) => <div key={j} style={{ fontSize: 50 }}>{s} <span style={{ color: C.muted }}>→</span> <span style={{ color: GREEN }}>{c.v}</span></div>)}
              <div style={{ fontSize: 40, color: C.muted }}>both {c.v}</div>
            </div>
          </Box>
        ))}
      </div>
      <div style={{ opacity: chipsO }}>
        {CHIPS.map((v, i) => (
          <Box key={i} x={X(v)} y={560} w={110} h={110} size={52} o={ease(f, a(3, 0.15 + 0.1 * i), 10)} border={C.ink} style={{ borderRadius: '50%' }}>{v < 0 ? `−${-v}` : v}</Box>
        ))}
        <TT x={560} y={700} size={50} color={C.ink} o={ease(f, a(3, 0.55), 12)}>gaps: 1, 5, 6, 7</TT>
        <TT x={1090} y={700} size={50} color={C.red} o={ease(f, a(3, 0.75), 12)}>never 4 or 8</TT>
      </div>
      <TX x={960} y={590} tex={tx`16-4=12`} size={130} center o={ease(f, a(4, 0.35), 12) * (1 - ease(f, a(5, 0), 10))} />
      <Chime at={a(4, 0.8)} />
      <Box x={520} y={640} w={760} h={190} size={50} border={BLUE} o={ease(f, a(5, 0.2), 12)}><div style={{ textAlign: 'center', lineHeight: 1.25 }}>table<br /><span style={{ color: C.muted, fontSize: 44 }}>evenly spaced x</span></div></Box>
      <Box x={1400} y={640} w={760} h={190} size={50} border={PU} o={ease(f, a(5, 0.5), 12)}><div style={{ textAlign: 'center', lineHeight: 1.25 }}>blocks<br /><span style={{ color: C.muted, fontSize: 44 }}>any x</span></div></Box>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const cardPos: [number, number, number][] = [[500, 270, 290], [1420, 270, 290], [500, 625, 380], [1420, 625, 380]];
  const L = ['E 16', 'B 8', 'A 6', 'C 9'];
  const body: React.ReactNode[] = [
    <>
      <TX x={60} y={95} tex={tx`16\text{ settings}-4\text{ repeats}`} size={54} />
      <TT x={60} y={175} size={46} color={C.muted}>0 1 0 0 and 0 0 0 1 → 4</TT>
    </>,
    <>
      <TX x={60} y={95} tex={tx`4+4=8`} size={60} />
      <TT x={60} y={175} size={46} color={C.muted}>the largest value, not how many</TT>
    </>,
    <>
      <TX x={60} y={110} tex={tx`3P(3)-3P(2)+P(1)`} size={50} />
      <TT x={60} y={185} size={46}>−3, −2, 0, 1, 3, 4 → 6 values</TT>
      <TT x={60} y={255} size={42} color={C.muted}>degree at most 2 only</TT>
    </>,
    <>
      <TX x={60} y={70} tex={tx`P(0)+3P(1)+3P(2)+P(3)`} size={48} />
      <TT x={60} y={140} size={44}>0 to 8 → 9 values</TT>
      <TT x={60} y={210} size={44} color={C.muted}>real row three: −1, +3, −3, +1</TT>
      <TT x={60} y={275} size={44} color={GREEN}>real weights: −1, +4, −6, +4</TT>
    </>,
  ];
  return (
    <>
      {cardPos.map(([cx, cy, h], i) => {
        const o = ease(f, a(i, 0), 12);
        return (
          <div key={i} style={{ opacity: o }}>
            <Box x={cx} y={cy} w={880} h={h} border={C.line} style={{ alignItems: 'flex-start', justifyContent: 'flex-start' }}>
              <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                <div style={{ position: 'absolute', left: 30, top: 14, fontSize: 52, fontWeight: 900, color: C.red }}>{L[i]}</div>
                <div style={{ position: 'absolute', left: 20, top: 56, right: 0 }}>{body[i]}</div>
              </div>
            </Box>
            <RedX x={cx + 380} y={cy - h / 2 + 52} o={ease(f, a(i, 0.55), 10)} />
          </div>
        );
      })}
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ l2?: number }> = ({ l2 = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 80, top: 190, width: 1200, fontSize: 56, fontWeight: 600, lineHeight: 1.4, opacity: ease(f, 0, 10) }}>
      <div>The degree is at most 2.</div>
      <div>P(0), P(1) and P(2) are each 0, 1 or 2.</div>
      <div>How many <Mark on={l2}>different values can P(3) take?</Mark></div>
    </div>
  );
};
const VQ: SceneComponent = ({ scene }) => <VCard l2={at(scene, 1, 0.1)} />;
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const NUMS = Array.from({ length: 15 }, (_, k) => k - 6);
  const nx = (v: number) => 190 + (v + 6) * 110;
  const anchors = [-6, -3, 0, 3, 6];
  const GC = [PU, BLUE, GREEN, C.amber, C.red];
  const s01 = 1 - ease(f, a(2, 0), 10);
  const lineO = ease(f, a(2, 0.4), 12);
  return (
    <>
      <div style={{ opacity: s01 }}>
        <TX x={960} y={190} tex={tx`P(2)-2P(1)+P(0)=P(3)-2P(2)+P(1)`} size={66} center o={ease(f, a(0, 0.25), 12)} />
        <TX x={960} y={340} tex={tx`P(3)=3P(2)-3P(1)+P(0)`} size={66} center o={ease(f, a(1, 0.3), 12)} />
        <TX x={960} y={470} tex={tx`=3[P(2)-P(1)]+P(0)`} size={66} center o={ease(f, a(1, 0.7), 12)} />
      </div>
      <TX x={960} y={170} tex={tx`P(3)=3[P(2)-P(1)]+P(0)`} size={60} center o={ease(f, a(2, 0.05), 12)} />
      <TT x={420} y={290} size={46} color={C.muted} center o={ease(f, a(2, 0.15), 12)}>P(2) − P(1)</TT>
      <TX x={900} y={290} tex={tx`-2,\ -1,\ 0,\ 1,\ 2`} size={60} center o={ease(f, a(2, 0.15), 12)} />
      <TT x={420} y={390} size={46} color={C.muted} center o={ease(f, a(2, 0.4), 12)}>times 3</TT>
      <TX x={900} y={390} tex={tx`-6,\ -3,\ 0,\ 3,\ 6`} size={60} center o={ease(f, a(2, 0.4), 12)} />
      <div style={{ opacity: lineO }}>
        {NUMS.map((v) => {
          const gi = anchors.findIndex((n) => v >= n && v <= n + 2);
          const grown = gi >= 0 && f >= a(3, 0.15 + 0.15 * gi) ? 1 : 0;
          const isA = anchors.includes(v) && f >= a(2, 0.6);
          return (
            <Box key={v} x={nx(v)} y={660} w={96} h={96} size={48} border={isA ? PU : grown ? GC[gi] : C.line} bg={isA ? '#efeaff' : grown ? `${GC[gi]}22` : C.card} o={isA || grown ? 1 : 0} style={{ borderRadius: 20 }}>
              {v < 0 ? `−${-v}` : v}
            </Box>
          );
        })}
      </div>
      <TX x={960} y={520} tex={tx`5\times3=15`} size={96} center o={ease(f, a(4, 0.5), 12)} style={{ top: 515 }} />
      <Chime at={a(4, 0.8)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const p1 = 1 - ease(f, a(1, 0), 10);
  const rows = [['0', '1', '8', '27', '64'], ['1', '7', '19', '37'], ['6', '12', '18'], ['6', '6']];
  const t = (r: number, i: number) => a(1, 0.04 + 0.12 * r + 0.015 * i);
  return (
    <>
      <div style={{ opacity: p1 }}>
        <Stage>
          <Plot x0={260} y0={140} w={1300} h={560} curveTo={3} dots={[1, 1, 1, 1]} yl={[1, 0]} fs={46} ask={ease(f, a(0, 0.5), 12)} askY={-3} arrow={ease(f, a(0, 0.4), 12)} />
        </Stage>
      </div>
      <DiffTable cx={900} y0={190} rowH={110} pitch={160} rows={rows} t={t} w={130} h={72} size={52} />
      <TT x={600} y={520} size={44} color={C.muted} center o={ease(f, t(3, 0), 12)}>row 3</TT>
      <TT x={960} y={690} size={62} weight={900} center o={ease(f, a(1, 0.55), 12)}>different totals, not settings</TT>
      <SignOff start={a(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-cubes': Cubes,
  'sol1-rule': Rule,
  'sol1-count': Count,
  'sol2-block': Block,
  'sol2-all': All,
  'sol2-twins': Twins,
  traps: Traps,
  'variant-q': VQ,
  try2: Try2,
  'variant-a': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four dots, the curve about to run on, a dashed line at x = 4 with a "?". No -7, no weights.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Where', 'Does It', <span style={{ color: C.red }}>Land?</span>]}>
    <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
      <Plot x0={20} y0={40} w={660} h={520} ymin={-3} ymax={2} curveTo={3.2} dots={[1, 1, 1, 1]} yl={[1, 0]} fs={44} ask={1} askY={-1.4} lw={9} ticks={false} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void clamp;
void fadeUp;
