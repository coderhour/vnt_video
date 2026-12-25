import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Confetti, Row, Text } from '../../lib/ui';

export const SLUG = '2026-12-24-crossed-lines-on-dots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const INK = C.ink;
const DOT = '#aab1c2';

// ---------- geometry ----------
type P2 = [number, number];
type Cfg = { sx: number; sy: number; ox: number; oy: number; cols: number; rows: number; A: P2; B: P2; C: P2; D: P2 };
const MAIN: Cfg = { sx: 140, sy: 140, ox: 140, oy: 760, cols: 7, rows: 5, A: [0, 0], B: [6, 4], C: [0, 3], D: [6, 0] };
const VAR: Cfg = { sx: 120, sy: 120, ox: 140, oy: 780, cols: 8, rows: 6, A: [0, 0], B: [7, 3], C: [0, 5], D: [7, 0] };
const px = (c: Cfg, p: P2): P2 => [c.ox + c.sx * p[0], c.oy - c.sy * p[1]];
/** crossing of line a-b with line c-d (grid units) */
const inter = (a: P2, b: P2, c: P2, d: P2): P2 => {
  const d1 = [b[0] - a[0], b[1] - a[1]];
  const d2 = [d[0] - c[0], d[1] - c[1]];
  const t = ((c[0] - a[0]) * d2[1] - (c[1] - a[1]) * d2[0]) / (d1[0] * d2[1] - d1[1] * d2[0]);
  return [a[0] + t * d1[0], a[1] + t * d1[1]];
};
const lerp = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const pts = (ps: P2[]) => ps.map((q) => `${q[0]},${q[1]}`).join(' ');

type Pts = { A: P2; B: P2; C: P2; D: P2; P: P2 };
const pix = (c: Cfg): Pts => ({ A: px(c, c.A), B: px(c, c.B), C: px(c, c.C), D: px(c, c.D), P: px(c, inter(c.A, c.B, c.C, c.D)) });

// ---------- svg pieces ----------
const Halo: React.CSSProperties = { stroke: C.bg, strokeWidth: 8, paintOrder: 'stroke' };
const Tx: React.FC<{ x: number; y: number; t: string; col?: string; size?: number; st: number; en?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ x, y, t, col = INK, size = 56, st, en = 1e9, anchor = 'middle' }) => {
  const f = useCurrentFrame();
  const o = ease(f, st, 10) * (1 - ease(f, en, 10));
  if (o <= 0) return null;
  return (
    <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontFamily={NUNITO} fontSize={size} fontWeight={900} fill={col} opacity={o} style={Halo}>
      {t}
    </text>
  );
};
const Ln: React.FC<{ a: P2; b: P2; col: string; w?: number; st: number; dur?: number; dash?: string; op?: number; en?: number }> = ({ a, b, col, w = 8, st, dur = 24, dash, op = 1, en = 1e9 }) => {
  const f = useCurrentFrame();
  const e = ease(f, st, dur);
  const o = op * (1 - ease(f, en, 10));
  if (e <= 0 || o <= 0) return null;
  const q = lerp(a, b, e);
  return <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={col} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};
const Poly: React.FC<{ ps: P2[]; col: string; a?: number; st: number; stroke?: string; sw?: number; dash?: string }> = ({ ps, col, a = 0.22, st, stroke, sw = 0, dash }) => {
  const f = useCurrentFrame();
  const o = ease(f, st, 16);
  if (o <= 0) return null;
  return <polygon points={pts(ps)} fill={col} fillOpacity={a * o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeOpacity={o} strokeLinejoin="round" strokeDasharray={dash} />;
};
/** short arc at c between the rays toward u and v */
const Arc: React.FC<{ c: P2; u: P2; v: P2; r: number; col: string; st: number; w?: number }> = ({ c, u, v, r, col, st, w = 7 }) => {
  const f = useCurrentFrame();
  const o = ease(f, st, 12);
  if (o <= 0) return null;
  const a1 = Math.atan2(u[1] - c[1], u[0] - c[0]);
  const a2 = Math.atan2(v[1] - c[1], v[0] - c[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const p1 = [c[0] + r * Math.cos(a1), c[1] + r * Math.sin(a1)];
  const p2 = [c[0] + r * Math.cos(a2), c[1] + r * Math.sin(a2)];
  return <path d={`M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]}`} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};
const Ring: React.FC<{ c: P2; r: number; col: string; st: number; en?: number }> = ({ c, r, col, st, en = 1e9 }) => {
  const f = useCurrentFrame();
  const o = ease(f, st, 10) * (1 - ease(f, en, 10));
  if (o <= 0) return null;
  return <circle cx={c[0]} cy={c[1]} r={r + 4 * Math.sin(f / 5)} fill="none" stroke={col} strokeWidth={7} opacity={o} />;
};
const Dt: React.FC<{ c: P2; r: number; col: string; st: number }> = ({ c, r, col, st }) => {
  const f = useCurrentFrame();
  const s = pop(f, st);
  if (s <= 0) return null;
  return <circle cx={c[0]} cy={c[1]} r={r * s} fill={col} stroke="#fff" strokeWidth={4} />;
};
/** bracket parallel to a-b, offset to the lower right, with a label */
const Br: React.FC<{ a: P2; b: P2; off?: number; label: string; col: string; st: number }> = ({ a, b, off = 42, label, col, st }) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const nx = -dy / l;
  const ny = dx / l;
  const a2: P2 = [a[0] + nx * off, a[1] + ny * off];
  const b2: P2 = [b[0] + nx * off, b[1] + ny * off];
  const m = lerp(a2, b2, 0.5);
  return (
    <g>
      <Ln a={a2} b={b2} col={col} w={7} st={st} dur={16} />
      <Ln a={a2} b={[a2[0] - nx * 22 * Math.sign(off), a2[1] - ny * 22 * Math.sign(off)]} col={col} w={7} st={st} dur={10} />
      <Ln a={b2} b={[b2[0] - nx * 22 * Math.sign(off), b2[1] - ny * 22 * Math.sign(off)]} col={col} w={7} st={st} dur={10} />
      <Tx x={m[0] + nx * 80 * Math.sign(off)} y={m[1] + ny * 80 * Math.sign(off)} t={label} col={col} size={50} st={st + 8} />
    </g>
  );
};
/** equal ticks along a-b */
const Ticks: React.FC<{ a: P2; b: P2; n: number; st: number; gap?: number }> = ({ a, b, n, st, gap = 7 }) => {
  const f = useCurrentFrame();
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const nx = -dy / l;
  const ny = dx / l;
  return (
    <g>
      {Array.from({ length: n + 1 }, (_, k) => {
        const o = ease(f, st + k * gap, 8);
        const q = lerp(a, b, k / n);
        return o > 0 ? <line key={k} x1={q[0] - nx * 20} y1={q[1] - ny * 20} x2={q[0] + nx * 20} y2={q[1] + ny * 20} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={o} /> : null;
      })}
    </g>
  );
};

type Show = { dots?: number; ab?: number; cd?: number; p?: number; ap?: number; lab?: number; plab?: number; labAD?: number; wl?: number; wr?: number };
/** The figure: dots, optional dashed walls, the two segments, P, labels. `under` is drawn behind the lines, children on top. */
const Fig: React.FC<{ cfg: Cfg; s: Show; under?: React.ReactNode; children?: React.ReactNode }> = ({ cfg, s, under, children }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, P } = pix(cfg);
  const od = s.dots === undefined ? 0 : ease(f, s.dots, 12);
  const dots: React.ReactNode[] = [];
  for (let i = 0; i < cfg.cols; i++) for (let j = 0; j < cfg.rows; j++) {
    const q = px(cfg, [i, j]);
    dots.push(<circle key={`${i}-${j}`} cx={q[0]} cy={q[1]} r={9} fill={DOT} opacity={od} />);
  }
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      {dots}
      {s.wl !== undefined && <Ln a={A} b={Cc} col={C.muted} w={7} st={s.wl} dur={22} dash="16 12" />}
      {s.wr !== undefined && <Ln a={D} b={B} col={C.muted} w={7} st={s.wr} dur={22} dash="16 12" />}
      {under}
      {s.ab !== undefined && <Ln a={A} b={B} col={GRN} w={9} st={s.ab} dur={26} />}
      {s.cd !== undefined && <Ln a={Cc} b={D} col={VIO} w={9} st={s.cd} dur={26} />}
      {s.ap !== undefined && <Ln a={A} b={P} col={GRN} w={20} st={s.ap} dur={18} />}
      {s.p !== undefined && <Dt c={P} r={17} col={AMB} st={s.p} />}
      {s.lab !== undefined && (
        <>
          <Tx x={A[0] - 46} y={A[1] + 42} t="A" st={s.labAD ?? s.lab} />
          <Tx x={D[0] + 46} y={D[1] + 42} t="D" st={s.labAD ?? s.lab} />
          <Tx x={Cc[0] - 48} y={Cc[1] - 6} t="C" st={s.lab} />
          <Tx x={B[0] + 46} y={B[1] - 6} t="B" st={s.lab} />
        </>
      )}
      {s.plab !== undefined && <Tx x={P[0] + 62} y={P[1] + (cfg.sx === 120 ? 14 : 2)} t="P" st={s.plab} col={AMB} />}
      {children}
    </svg>
  );
};

// ---------- question card ----------
const CHOICES = [T('2', '5'), T('3', '7'), T('1', '2'), T('4', '7'), T('3', '4')];
function T(a: string, b: string) {
  return `\\dfrac{${a}}{${b}}`;
}
const Chips: React.FC<{ x: number; y: number; st: number; lit?: (i: number) => number; win?: number }> = ({ x, y, st, lit, win }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((t, i) => {
        const l = lit ? ease(f, lit(i), 8) : 0;
        const w = i === 1 && win !== undefined ? ease(f, win, 10) : 0;
        return (
          <div
            key={i}
            style={{
              position: 'absolute', left: x + (i % 2) * 160, top: y + Math.floor(i / 2) * 160, width: 140, height: 150, boxSizing: 'border-box',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              background: w > 0 ? C.green : l > 0 ? C.violetSoft : C.card,
              color: w > 0 ? '#fff' : INK,
              border: `4px solid ${w > 0 ? C.green : l > 0 ? VIO : 'transparent'}`,
              borderRadius: 20, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, st + i * 3, 10),
            }}
          >
            <span style={{ color: w > 0 ? '#fff' : C.muted, fontSize: 34, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={52} />
          </div>
        );
      })}
    </>
  );
};
const FText: React.FC<{ st: number; x: number; y: number; w?: number; size?: number; weight?: number; color?: string; children: React.ReactNode }> = ({ st, ...p }) => {
  const f = useCurrentFrame();
  return <Text {...p} style={fadeUp(f, st)} />;
};

const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => <>{children}</>;

// ---------- scenes ----------
const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const { P } = pix(MAIN);
  return (
    <Stage>
      <Fig cfg={MAIN} s={{ dots: 0, ab: 8, cd: 20, p: 50 }}>
        <Ring c={P} r={30} col={AMB} st={56} />
      </Fig>
      <Text x={1130} y={300} w={780} size={76} weight={900} style={fadeUp(f, 10)}>
        How far along is the crossing?
      </Text>
    </Stage>
  );
};

const QCardScene: React.FC<{ scene: Scene; st: [number, number, number, number]; lit?: (i: number) => number; win?: number }> = ({ st, lit, win }) => (
  <>
    <FText st={st[0]} x={1130} y={140} w={750} size={46}>The dots are 1 unit apart.</FText>
    <FText st={st[1]} x={1130} y={205} w={750} size={46}>Segments AB and CD cross at P.</FText>
    <FText st={st[2]} x={1130} y={270} w={750} size={46} weight={800}>What fraction of AB is AP?</FText>
    <Chips x={1130} y={350} st={st[3]} lit={lit} win={win} />
  </>
);

const Question: SceneComponent = ({ scene: s }) => {
    return (
    <Stage>
      <Fig cfg={MAIN} s={{ dots: -30, ab: -60, cd: -60, p: -60, lab: -30, plab: -30, ap: at(s, 3, 0.12) }} />
      <QCardScene scene={s} st={[at(s, 0, 0), at(s, 0, 0.15), at(s, 0, 0.3), at(s, 0, 0.45)]} lit={(i) => at(s, 3, [0.36, 0.5, 0.66, 0.78, 0.9][i])} />
    </Stage>
  );
};

const FigQ: React.FC<{ extra?: React.ReactNode }> = ({ extra }) => (
  <Fig cfg={MAIN} s={{ dots: -30, ab: -60, cd: -60, p: -60, lab: -30, plab: -30, ap: -30 }}>
    {extra}
  </Fig>
);

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const { A, B, P } = pix(MAIN);
  const w0 = at(s, 0, 0.12);
  const w1 = at(s, 0, 0.7);
  const e = ease(f, w0, w1 - w0);
  const wp = lerp(A, P, e);
  const flash = at(s, 1, 0.45);
  const near: P2[] = [[2, 1], [3, 1], [2, 2], [3, 2]].map((q) => px(MAIN, q as P2));
  return (
    <Stage>
      <Fig cfg={MAIN} s={{ dots: -30, ab: -60, cd: -60, p: -60, lab: -30, plab: -30, ap: -30 }}>
        <Ln a={P} b={B} col={C.bg} w={12} st={w1} dur={12} op={0.55} />
        {f >= w0 && <circle cx={wp[0]} cy={wp[1]} r={18} fill={AMB} stroke="#fff" strokeWidth={5} />}
        {near.map((q, i) => (
          <Ring key={i} c={q} r={20} col={RED} st={flash + i * 4} />
        ))}
      </Fig>
      <QCardScene scene={s} st={[-30, -30, -30, -30]} />
      <FText st={at(s, 0, 0.5)} x={1460} y={380} w={420} size={46} weight={800}>
        Part of the whole walk
      </FText>
      <FText st={at(s, 1, 0.1)} x={1460} y={540} w={420} size={46} weight={800} color={RED}>
        P is not on a dot
      </FText>
    </Stage>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Stage>
    <FigQ />
    <QCardScene scene={scene} st={[-30, -30, -30, -30]} />
    <Countdown scene={scene} seconds={5} x={1665} y={600} tick={TICK} />
  </Stage>
);

const WallLabs: React.FC<{ cfg: Cfg; l: string; r: string; stl: number; str: number }> = ({ cfg, l, r, stl, str }) => {
  const { A, C: Cc, D, B } = pix(cfg);
  return (
    <>
      <Tx x={A[0] - 62} y={(A[1] + Cc[1]) / 2} t={l} col={AMB} size={64} st={stl} />
      <Tx x={D[0] + 62} y={(D[1] + B[1]) / 2} t={r} col={AMB} size={64} st={str} />
    </>
  );
};

const FigW: React.FC<{ under?: React.ReactNode; children?: React.ReactNode; labs?: [number, number]; ap?: boolean }> = ({ under, children, labs, ap = true }) => (
  <Fig cfg={MAIN} s={{ dots: -30, ab: -60, cd: -60, p: -60, lab: -30, plab: -30, ap: ap ? -30 : undefined, wl: -40, wr: -40 }} under={under}>
    {labs && <WallLabs cfg={MAIN} l="3" r="4" stl={labs[0]} str={labs[1]} />}
    {children}
  </Fig>
);

const Walls: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  return (
  <Stage>
    <Fig cfg={MAIN} s={{ dots: -30, ab: -60, cd: -60, p: -60, lab: -30, plab: -30, ap: -30, wl: at(s, 0, 0.5), wr: at(s, 0, 0.75) }}>
      <WallLabs cfg={MAIN} l="3" r="4" stl={at(s, 1, 0.55)} str={at(s, 2, 0.55)} />
    </Fig>
    <Row x={1130} y={170} label="left wall" tex={'AC=3'} style={fadeUp(f, at(s, 1, 0.5))} />
    <Row x={1130} y={300} label="right wall" tex={'DB=4'} style={fadeUp(f, at(s, 2, 0.5))} />
  </Stage>
  );
};

const Bowtie: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, P } = pix(MAIN);
  const e = ease(f, at(s, 4, 0.05), 60);
  const rows = ['Walls are parallel', 'The bowtie: PAC and PBD', 'Angles at P match', 'Angles at A and B match', 'Same shape, different size'];
  return (
    <Stage>
      <FigW
        under={
          <>
            <Poly ps={[A, P, Cc]} col={GRN} st={at(s, 1, 0.2)} />
            <Poly ps={[P, B, D]} col={VIO} st={at(s, 1, 0.45)} />
          </>
        }
      >
        {/* parallel marks on both walls */}
        {[A, D].map((q, i) => {
          const top: P2 = i === 0 ? Cc : B;
          const m = lerp(q, top, 0.5);
          return (
            <g key={i} opacity={ease(f, at(s, 0, 0.3), 10)} stroke={AMB} strokeWidth={7} strokeLinecap="round" fill="none">
              <polyline points={`${m[0] - 16},${m[1] + 6} ${m[0]},${m[1] - 12} ${m[0] + 16},${m[1] + 6}`} />
              <polyline points={`${m[0] - 16},${m[1] + 28} ${m[0]},${m[1] + 10} ${m[0] + 16},${m[1] + 28}`} />
            </g>
          );
        })}
        <Arc c={P} u={A} v={Cc} r={100} col={AMB} st={at(s, 2, 0.5)} />
        <Arc c={P} u={B} v={D} r={100} col={AMB} st={at(s, 2, 0.5)} />
        <Arc c={A} u={P} v={Cc} r={74} col={BLU} st={at(s, 3, 0.5)} />
        <Arc c={A} u={P} v={Cc} r={96} col={BLU} st={at(s, 3, 0.5)} />
        <Arc c={B} u={P} v={D} r={74} col={BLU} st={at(s, 3, 0.5)} />
        <Arc c={B} u={P} v={D} r={96} col={BLU} st={at(s, 3, 0.5)} />
        {e > 0 && (
          <g transform={`translate(${P[0]} ${P[1]}) rotate(${180 * e}) scale(${1 + e / 3}) translate(${-P[0]} ${-P[1]})`}>
            <polygon points={pts([A, P, Cc])} fill="none" stroke={GRN} strokeWidth={7 / (1 + e / 3)} strokeDasharray="14 10" strokeLinejoin="round" opacity={ease(f, at(s, 4, 0.05), 8)} />
          </g>
        )}
      </FigW>
      {rows.map((t, i) => (
        <Check key={i} x={1130} y={150 + i * 130} start={at(s, i, 0.15)}>
          {t}
        </Check>
      ))}
    </Stage>
  );
};

const Parts: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const { A, B, P } = pix(MAIN);
  const end = at(s, 3, 0.9);
  return (
    <Stage>
      <FigW labs={[-30, -30]}>
        <Br a={A} b={P} label="3 parts" col={GRN} st={at(s, 1, 0.3)} />
        <Br a={P} b={B} off={-42} label="4 parts" col={VIO} st={at(s, 1, 0.55)} />
        <Ticks a={A} b={B} n={7} st={at(s, 2, 0.25)} />
      </FigW>
      <Row x={1130} y={150} label="walls" tex={'3:4'} style={fadeUp(f, at(s, 0, 0.15))} />
      <Row x={1130} y={285} label="parts" tex={'3+4=7'} style={fadeUp(f, at(s, 2, 0.1))} />
      <Row x={1130} y={420} label="answer" tex={'\\dfrac{AP}{AB}=\\dfrac{3}{7}'} strong style={fadeUp(f, at(s, 3, 0.05))} />
      <Answer x={1700} y={735} value="B" start={end} chime={CHIME} />
      <Confetti x={1700} y={735} start={end} seed={7} />
    </Stage>
  );
};

// ---- solution 2: the gap ----
const yAB = (x: number) => (2 * x) / 3;
const yCD = (x: number) => 3 - x / 2;
const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const { P } = pix(MAIN);
  const xP = 18 / 7;
  const t0 = at(s, 4, 0.1);
  const t1 = at(s, 5, 0.42);
  const e = Math.min(1, Math.max(0, (f - t0) / (t1 - t0))); // steady: no easing
  const x = xP * e;
  const bar = (xx: number) => [px(MAIN, [xx, yAB(xx)]), px(MAIN, [xx, yCD(xx)])] as [P2, P2];
  const [l0, l1] = bar(0);
  const [r0, r1] = bar(6);
  const [m0, m1] = bar(x);
  const SX = (v: number) => 1140 + (3 - v) * 100;
  const sy = 330;
  const sa = at(s, 3, 0.2);
  const mv = 3 - 3 * e;
  const endAns = at(s, 5, 0.92);
  return (
    <Stage>
      <FigW ap={false}>
        {f >= at(s, 1, 0) && <Ln a={l0} b={l1} col={AMB} w={14} st={at(s, 1, 0.1)} dur={14} />}
        <Tx x={l0[0] - 62} y={(l0[1] + l1[1]) / 2} t="3" col={AMB} size={64} st={at(s, 1, 0.55)} />
        <Ln a={r0} b={r1} col={AMB} w={14} st={at(s, 2, 0.1)} dur={14} />
        <Tx x={r0[0] + 62} y={(r0[1] + r1[1]) / 2} t="4" col={AMB} size={64} st={at(s, 2, 0.55)} />
        {f >= t0 && f < at(s, 6, 0) && <line x1={m0[0]} y1={m0[1]} x2={m1[0]} y2={m1[1]} stroke={RED} strokeWidth={14} strokeLinecap="round" />}
        {f >= t1 && <circle cx={P[0]} cy={P[1]} r={17} fill={AMB} stroke="#fff" strokeWidth={4} />}
        <Ln a={px(MAIN, [0, 0])} b={P} col={GRN} w={20} st={at(s, 5, 0.5)} dur={18} />
      </FigW>
      {/* number strip 3 -> -4 */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {f >= sa && (
          <g opacity={ease(f, sa, 12)}>
            <line x1={SX(3)} y1={sy} x2={SX(-4)} y2={sy} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />
            {[3, 2, 1, 0, -1, -2, -3, -4].map((v) => (
              <g key={v}>
                <line x1={SX(v)} y1={sy - 14} x2={SX(v)} y2={sy + 14} stroke={C.muted} strokeWidth={6} />
                <text x={SX(v)} y={sy - 52} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontSize={48} fontWeight={800} fill={INK}>
                  {v < 0 ? `\u2212${-v}` : v}
                </text>
              </g>
            ))}
            <Ln a={[SX(3), sy + 60]} b={[SX(-4), sy + 60]} col={AMB} w={8} st={sa + 12} dur={20} />
            <Tx x={(SX(3) + SX(-4)) / 2} y={sy + 120} t="7 units" col={AMB} size={52} st={sa + 24} />
          </g>
        )}
        {f >= t0 && f < t1 + 8 && <circle cx={SX(mv)} cy={sy} r={20} fill={RED} stroke="#fff" strokeWidth={4} />}
        {f >= t1 && (
          <>
            <Ln a={[SX(3), sy]} b={[SX(0), sy]} col={C.green} w={16} st={t1} dur={14} />
            <circle cx={SX(0)} cy={sy} r={20} fill={C.green} stroke="#fff" strokeWidth={4} />
          </>
        )}
      </svg>
      <FText st={at(s, 5, 0.5)} x={1130} y={500} w={760} size={46} weight={800}>3 of the 7 units</FText>
      <div style={{ position: 'absolute', left: 1130, top: 590, ...fadeUp(f, at(s, 5, 0.7)) }}>
        <Tex tex={'\\dfrac{3}{7}'} size={84} color={C.green} />
      </div>
      <Answer x={1700} y={640} value="B" start={endAns} chime={CHIME} />
    </Stage>
  );
};

const TrapRow: React.FC<{ y: number; st: number; letter: string; tex: string; children: React.ReactNode }> = ({ y, st, letter, tex, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1130, top: y, width: 750, height: 150, display: 'flex', alignItems: 'center', gap: 26, ...fadeUp(f, st) }}>
      <div style={{ width: 190, height: 150, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, background: C.card, border: `4px solid ${RED}`, borderRadius: 20 }}>
        <span style={{ color: C.muted, fontSize: 34, fontWeight: 800 }}>{letter}</span>
        <Tex tex={tex} size={52} color={RED} />
      </div>
      <div style={{ fontSize: 42, fontWeight: 800, color: INK, flex: 1 }}>{children}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const { A, B, P } = pix(MAIN);
  const mid = px(MAIN, [3, 2]);
  const m0 = px(MAIN, [3, 0]);
  const lw = at(s, 3, 0.1);
  return (
    <Stage>
      <Fig cfg={MAIN} s={{ dots: -30, ab: -60, cd: -60, p: -60, lab: -30, wl: lw > 0 ? lw : undefined, wr: lw }}>
        {/* L2: the midpoint dot, three across and two up */}
        <Ln a={A} b={m0} col={BLU} w={7} st={at(s, 1, 0.45)} dur={14} dash="12 10" en={at(s, 2, 0)} />
        <Ln a={m0} b={mid} col={BLU} w={7} st={at(s, 1, 0.6)} dur={14} dash="12 10" en={at(s, 2, 0)} />
        <Tx x={(A[0] + m0[0]) / 2} y={A[1] + 52} t="3" col={BLU} size={52} st={at(s, 1, 0.45)} en={at(s, 2, 0)} />
        <Tx x={m0[0] + 40} y={(m0[1] + mid[1]) / 2 + 20} t="2" col={BLU} size={52} st={at(s, 1, 0.6)} en={at(s, 2, 0)} />
        <Ring c={mid} r={24} col={AMB} st={at(s, 0, 0.55)} en={at(s, 2, 0)} />
        {/* L3: PB */}
        <Ln a={P} b={B} col={VIO} w={20} st={at(s, 2, 0.15)} dur={16} />
        <Tx x={(P[0] + B[0]) / 2 + 52} y={(P[1] + B[1]) / 2 + 56} t="PB" col={VIO} size={52} st={at(s, 2, 0.4)} />
        {/* L4: AP next to PB, walls 3 and 4 */}
        {lw > 0 && <WallLabs cfg={MAIN} l="3" r="4" stl={lw + 10} str={lw + 16} />}
        <Ln a={A} b={P} col={GRN} w={20} st={at(s, 3, 0.45)} dur={16} />
        <Tx x={(A[0] + P[0]) / 2 + 40} y={(A[1] + P[1]) / 2 + 52} t="AP" col={GRN} size={52} st={at(s, 3, 0.55)} />
      </Fig>
      <TrapRow y={140} st={at(s, 0, 0.05)} letter="C" tex={'\\dfrac{1}{2}'}>
        P is not the midpoint
      </TrapRow>
      <TrapRow y={308} st={at(s, 2, 0.05)} letter="D" tex={'\\dfrac{4}{7}'}>
        That is PB, not AP
      </TrapRow>
      <TrapRow y={476} st={at(s, 3, 0.05)} letter="E" tex={'\\dfrac{3}{4}'}>
        AP : PB, not AP : AB
      </TrapRow>
      <TrapRow y={644} st={at(s, 4, 0.05)} letter="A" tex={'\\dfrac{2}{5}'}>
        <span style={{ textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 6, color: C.muted, opacity: 1 - 0.0 * f }}>2 : 3</span>
        <span style={{ marginLeft: 22, color: C.green, opacity: ease(f, at(s, 4, 0.5), 12) }}>3 : 4</span>
      </TrapRow>
    </Stage>
  );
};

// ---- variant ----
const FigV: React.FC<{ s: Show; children?: React.ReactNode; under?: React.ReactNode }> = ({ s, children, under }) => <Fig cfg={VAR} s={s} under={under}>{children}</Fig>;

const VarCard: React.FC<{ s: Scene; abs?: boolean }> = ({ s }) => (
  <>
    <FText st={at(s, 0, 0.45)} x={1130} y={140} w={750} size={46}>A and D are the bottom corners.</FText>
    <FText st={at(s, 1, 0.1)} x={1130} y={205} w={750} size={46}>C is 5 above A, B is 3 above D.</FText>
    <FText st={at(s, 2, 0.1)} x={1130} y={270} w={750} size={46} weight={800}>What fraction of AB is AP?</FText>
  </>
);
const VarCardStatic: React.FC = () => (
  <>
    <FText st={-30} x={1130} y={140} w={750} size={46}>A and D are the bottom corners.</FText>
    <FText st={-30} x={1130} y={205} w={750} size={46}>C is 5 above A, B is 3 above D.</FText>
    <FText st={-30} x={1130} y={270} w={750} size={46} weight={800}>What fraction of AB is AP?</FText>
  </>
);

const Variant: SceneComponent = ({ scene: s }) => {
  const pc = at(s, 1, 0.1);
  const { A, D } = pix(VAR);
  void A;
  void D;
  return (
    <Stage>
      <FigV s={{ dots: 0, wl: at(s, 1, 0.3), wr: at(s, 1, 0.4), ab: at(s, 1, 0.5), cd: at(s, 1, 0.65), labAD: at(s, 0, 0.5), lab: at(s, 1, 0.1), p: at(s, 2, 0.3), plab: at(s, 2, 0.35), ap: at(s, 2, 0.35) }}>
        <WallLabs cfg={VAR} l="5" r="3" stl={pc + 12} str={pc + 20} />
      </FigV>
      <VarCard s={s} />
    </Stage>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Stage>
    <FigV s={{ dots: -30, wl: -40, wr: -40, ab: -60, cd: -60, lab: -30, p: -60, plab: -30, ap: -30 }}>
      <WallLabs cfg={VAR} l="5" r="3" stl={-30} str={-30} />
    </FigV>
    <VarCardStatic />
    <Countdown scene={scene} seconds={5} x={1665} y={640} tick={TICK} />
  </Stage>
);

const VarAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, P } = pix(VAR);
  const end = at(s, 3, 0.9);
  return (
    <Stage>
      <FigV
        s={{ dots: -30, wl: -40, wr: -40, ab: -60, cd: -60, lab: -30, p: -60, plab: -30, ap: at(s, 3, 0.1) }}
        under={
          <>
            <Poly ps={[A, P, Cc]} col={GRN} st={at(s, 1, 0.1)} />
            <Poly ps={[P, B, D]} col={VIO} st={at(s, 1, 0.2)} />
          </>
        }
      >
        <WallLabs cfg={VAR} l="5" r="3" stl={at(s, 0, 0.5)} str={at(s, 0, 0.7)} />
        <Ticks a={A} b={B} n={8} st={at(s, 2, 0.3)} />
      </FigV>
      <Row x={1130} y={150} label="walls" tex={'5:3'} style={fadeUp(f, at(s, 1, 0.1))} />
      <Row x={1130} y={285} label="parts" tex={'5+3=8'} style={fadeUp(f, at(s, 2, 0.1))} />
      <Row x={1130} y={420} label="answer" tex={'\\dfrac{AP}{AB}=\\dfrac{5}{8}'} strong style={fadeUp(f, at(s, 3, 0.05))} />
      <Answer x={1700} y={735} value="5/8" start={end} chime={CHIME} />
      <Confetti x={1700} y={735} start={end} seed={11} />
    </Stage>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const sx = 110 + 50 * ease(f, at(s, 2, 0.15), 70);
  const cfg: Cfg = { ...MAIN, sx, sy: 120, ox: 140, oy: 740 };
  const { A, B, C: Cc, D, P } = pix(cfg);
  return (
    <Stage>
      <Fig
        cfg={cfg}
        s={{ dots: -30, ab: -60, cd: -60, p: -60, plab: -30, lab: -30, wl: -40, wr: -40, ap: -30 }}
        under={
          <>
            <Poly ps={[A, P, Cc]} col={GRN} st={at(s, 0, 0.1)} />
            <Poly ps={[P, B, D]} col={VIO} st={at(s, 0, 0.2)} />
          </>
        }
      >
        <Ticks a={A} b={B} n={7} st={at(s, 1, 0.4)} gap={5} />
      </Fig>
      <FText st={at(s, 0, 0.1)} x={1200} y={150} w={680} size={50} weight={800}>Two parallel walls</FText>
      <FText st={at(s, 0, 0.35)} x={1200} y={215} w={680} size={50} weight={800}>+ two crossing lines</FText>
      <FText st={at(s, 0, 0.6)} x={1200} y={280} w={680} size={50} weight={900} color={C.green}>= a bowtie</FText>
      <FText st={at(s, 1, 0.25)} x={1200} y={400} w={680} size={46}>P splits both lines</FText>
      <FText st={at(s, 1, 0.5)} x={1200} y={460} w={680} size={46}>in the walls&apos; ratio</FText>
      <FText st={at(s, 2, 0.1)} x={1200} y={580} w={680} size={46} weight={800}>A wider grid?</FText>
      <Row x={1200} y={640} label="still" tex={'3:4'} style={fadeUp(f, at(s, 2, 0.3))} />
      <SignOff start={at(s, 2, 0.68)} text="See you at the next crossing!" />
    </Stage>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-walls': Walls,
  'sol1-bowtie': Bowtie,
  'sol1-parts': Parts,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};
void FigW;

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: the two crossing lines on dots, P big, AP thick. Hook "How Far to P?". No walls, lengths or fractions. */
export const Thumb: React.FC = () => {
  const cfg: Cfg = { ...MAIN, sx: 100, sy: 100, ox: 50, oy: 500 };
  return (
    <ThumbFrame
      chip="AMC 8 Practice"
      lines={[
        <span key="a" style={{ whiteSpace: 'nowrap' }}>How Far</span>,
        <span key="b" style={{ whiteSpace: 'nowrap' }}>
          to <span style={{ color: RED }}>P?</span>
        </span>,
      ]}
    >
      <svg width={660} height={565} viewBox="0 0 700 600">
        <ThumbFig cfg={cfg} />
      </svg>
    </ThumbFrame>
  );
};
const ThumbFig: React.FC<{ cfg: Cfg }> = ({ cfg }) => {
  const { A, B, C: Cc, D, P } = pix(cfg);
  const dots: React.ReactNode[] = [];
  for (let i = 0; i < cfg.cols; i++) for (let j = 0; j < cfg.rows; j++) {
    const q = px(cfg, [i, j]);
    dots.push(<circle key={`${i}-${j}`} cx={q[0]} cy={q[1]} r={9} fill={DOT} />);
  }
  return (
    <>
      {dots}
      <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={GRN} strokeWidth={12} strokeLinecap="round" />
      <line x1={Cc[0]} y1={Cc[1]} x2={D[0]} y2={D[1]} stroke={VIO} strokeWidth={12} strokeLinecap="round" />
      <line x1={A[0]} y1={A[1]} x2={P[0]} y2={P[1]} stroke={GRN} strokeWidth={26} strokeLinecap="round" />
      <circle cx={P[0]} cy={P[1]} r={24} fill={RED} stroke="#fff" strokeWidth={5} />
    </>
  );
};
