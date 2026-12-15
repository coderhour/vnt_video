import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-inverse-meets-twice';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary; // f
const PURPLE = C.violet; // f inverse
const RED = C.red;

// ---------- maths (same formulas as verify.py) ----------
/** f(x) = x^2 - 2x + k on x >= 1. */
const fx = (x: number, k: number) => x * x - 2 * x + k;
/** Meeting points of f and f^-1 (x^2 - 3x + k = 0, both roots >= 1). */
const roots = (k: number): number[] => {
  const d = 9 - 4 * k;
  if (d < -1e-9) return [];
  const s = Math.sqrt(Math.max(0, d));
  const rs = d < 1e-9 ? [1.5] : [(3 - s) / 2, (3 + s) / 2];
  return rs.filter((r) => r >= 1 - 1e-9);
};

// ---------- the equal-scale plane (left, ~180 px per unit) ----------
const U = 180;
const mp = (x: number, y: number): Pt => [180 + x * U, 788 - y * U];
const LO = -0.3;
const HI = 3.6;

const pathOf = (pts: Pt[]) => 'M ' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ');
const fPts = (k: number, ymax = HI + 0.4): Pt[] => {
  const xe = 1 + Math.sqrt(Math.max(0, ymax - k + 1));
  return range(61).map((i) => {
    const x = 1 + ((xe - 1) * i) / 60;
    return [x, fx(x, k)] as Pt;
  });
};
const swap = (pts: Pt[]): Pt[] => pts.map(([a, b]) => [b, a] as Pt);

const Curve: React.FC<{ pts: Pt[]; m: (x: number, y: number) => Pt; color: string; width?: number; p?: number; opacity?: number; dash?: string }> = ({ pts, m, color, width = 9, p = 1, opacity = 1, dash }) =>
  p <= 0 || opacity <= 0 ? null : (
    <path
      d={pathOf(pts.map(([a, b]) => m(a, b)))}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
      {...(dash ? { strokeDasharray: dash } : { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p })}
    />
  );

const Dot: React.FC<{ p: Pt; r?: number; color?: string; opacity?: number; glow?: boolean; hollow?: boolean }> = ({ p, r = 13, color = C.ink, opacity = 1, glow = true, hollow }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity}>
      {glow && !hollow && <circle cx={p[0]} cy={p[1]} r={r * 2.4} fill={color} opacity={0.16} />}
      <circle cx={p[0]} cy={p[1]} r={r} fill={hollow ? C.bg : color} stroke={color} strokeWidth={hollow ? 5 : 0} />
    </g>
  );

const Diag: React.FC<{ m: (x: number, y: number) => Pt; lo: number; hi: number; glow?: number; opacity?: number }> = ({ m, lo, hi, glow = 0, opacity = 1 }) => {
  const a = m(lo, lo);
  const b = m(hi, hi);
  return (
    <g opacity={opacity}>
      {glow > 0 && <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.green} strokeWidth={26} opacity={0.28 * glow} strokeLinecap="round" />}
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={glow > 0.5 ? C.green : C.muted} strokeWidth={glow > 0.5 ? 8 : 5} strokeDasharray="16 12" />
    </g>
  );
};

/** Axes + faint unit grid for a plane. */
const Axes: React.FC<{ m: (x: number, y: number) => Pt; x0: number; x1: number; y0: number; y1: number; opacity?: number }> = ({ m, x0, x1, y0, y1, opacity = 1 }) => {
  const [ax, ay] = m(0, 0);
  const [lx, ty] = m(x0, y1);
  const [rx, by] = m(x1, y0);
  return (
    <g opacity={opacity}>
      {range(Math.floor(x1) + 1).map((i) => (i > 0 ? <line key={'v' + i} x1={m(i, 0)[0]} y1={ty} x2={m(i, 0)[0]} y2={by} stroke={C.line} strokeWidth={2} /> : null))}
      {range(Math.floor(y1) + 1).map((i) => (i > 0 ? <line key={'h' + i} x1={lx} y1={m(0, i)[1]} x2={rx} y2={m(0, i)[1]} stroke={C.line} strokeWidth={2} /> : null))}
      <line x1={lx} y1={ay} x2={rx} y2={ay} stroke={C.muted} strokeWidth={3} />
      <line x1={ax} y1={ty} x2={ax} y2={by} stroke={C.muted} strokeWidth={3} />
    </g>
  );
};

const MainClip: React.FC = () => {
  const [l, t] = mp(LO, HI);
  const [r, b] = mp(HI, LO);
  return (
    <clipPath id="mainclip">
      <rect x={l} y={t} width={r - l} height={b - t} />
    </clipPath>
  );
};

/** Wall at x = 1 (dotted) with its label. */
const Wall: React.FC<{ m: (x: number, y: number) => Pt; y0: number; y1: number; opacity?: number }> = ({ m, y0, y1, opacity = 1 }) =>
  opacity <= 0 ? null : <line x1={m(1, 0)[0]} y1={m(1, y0)[1]} x2={m(1, 0)[0]} y2={m(1, y1)[1]} stroke={C.ink} strokeWidth={4} strokeDasharray="3 12" strokeLinecap="round" opacity={opacity * 0.7} />;

type GraphProps = {
  k: number;
  p?: number; // draw progress of both curves
  inv?: number; // opacity of the purple mirror
  dots?: number; // opacity of the meeting dots
  glow?: number;
  labels?: number;
  diag?: number;
  extra?: React.ReactNode;
  under?: React.ReactNode;
};
/** The main plane: f (green), f^-1 (purple), y = x (grey dashed) and the meeting dots, equal x/y scale, y up. */
const Graph: React.FC<GraphProps> = ({ k, p = 1, inv = 1, dots = 1, glow = 0, labels = 0, diag = 1, extra, under }) => {
  const pts = fPts(k);
  return (
    <>
      <Stage>
        <defs>
          <MainClip />
        </defs>
        <Axes m={mp} x0={LO} x1={HI} y0={LO} y1={HI} />
        {under}
        <g clipPath="url(#mainclip)">
          <Diag m={mp} lo={LO} hi={HI} glow={glow} opacity={diag} />
          <Curve pts={pts} m={mp} color={GREEN} p={p} />
          <Curve pts={swap(pts)} m={mp} color={PURPLE} p={p} opacity={inv} />
        </g>
        {roots(k).map((r, i) => (
          <Dot key={i} p={mp(r, r)} opacity={dots * p} />
        ))}
        {extra}
      </Stage>
      {labels > 0 && (
        <>
          <div style={{ position: 'absolute', left: mp(2.05, 3.5)[0], top: mp(2.05, 3.5)[1], opacity: labels }}>
            <Tex tex="f" size={60} color={GREEN} />
          </div>
          <div style={{ position: 'absolute', left: mp(3.0, 2.2)[0], top: mp(3.0, 2.2)[1], opacity: labels }}>
            <Tex tex="f^{-1}" size={60} color={PURPLE} />
          </div>
        </>
      )}
    </>
  );
};

/** A row of maths in the right panel. */
const Rw: React.FC<{ x?: number; y: number; start: number; tex: string; size?: number; color?: string; strong?: boolean; opacity?: number }> = ({ x = 950, y, start, tex, size = 56, color = C.ink, strong, opacity = 1 }) => {
  const f = useCurrentFrame();
  const o = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...o, opacity: (o.opacity as number) * opacity }}>
      <Tex tex={tex} size={strong ? size + 6 : size} color={strong ? C.green : color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, start, color, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return s <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 54, fontWeight: 900, fontStyle: 'italic', transform: `scale(${s})`, transformOrigin: 'left center' }}>
      {children}
    </div>
  );
};

const Goal: React.FC<{ x: number; y: number; start: number; color?: string; wrap?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.primary, wrap, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: wrap ? 36 : 999, padding: '10px 34px', fontSize: wrap ? 42 : 46, fontWeight: 900, whiteSpace: wrap ? 'normal' : 'nowrap', width: wrap ? 740 : undefined, boxSizing: 'border-box', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

// ---------- choices ----------
const CH = ['\\dfrac{13}{4}', '\\dfrac{15}{4}', '\\dfrac{17}{4}', '\\dfrac{9}{2}', '\\dfrac{19}{4}'];
const ChipRow: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: number; hiAt?: number }> = ({ x, y, start, hi = -1, hiAt = 0 }) => {
  const f = useCurrentFrame();
  const h = ease(f, hiAt, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12 }}>
      {CH.map((c, i) => {
        const on = i === hi;
        return (
          <div
            key={i}
            style={{
              ...fadeUp(f, start(i), 10),
              background: on ? `rgba(33,196,93,${0.18 * h})` : C.card,
              border: `5px solid ${on ? `rgba(33,196,93,${h})` : 'transparent'}`,
              borderRadius: 18,
              padding: '10px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              opacity: (fadeUp(f, start(i), 10).opacity as number) * (hi >= 0 && !on ? 1 - 0.55 * h : 1),
            }}
          >
            <span style={{ color: C.muted, fontSize: 32, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} />
          </div>
        );
      })}
    </div>
  );
};

/** The question card rows (right panel, or wide in the pause card). */
const QRows: React.FC<{ x: number; s: (i: number) => number; showChoices?: boolean }> = ({ x, s, showChoices = true }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Rw x={x} y={150} start={s(1)} tex="f(x)=x^2-2x+k,\ x\ge1" size={58} />
      <Rw x={x} y={250} start={s(2)} tex="f^{-1}=\text{its inverse}" size={52} />
      <Text x={x} y={350} w={900} size={48} weight={700} style={fadeUp(f, s(3))}>
        f and f⁻¹ meet in exactly two points ⇔
      </Text>
      <Rw x={x} y={410} start={s(3)} tex="a\le k<b" size={60} color={C.violet} />
      <Rw x={x} y={520} start={s(4)} tex="a+b=\,?" size={64} />
      {showChoices && <ChipRow x={x} y={650} start={(i) => s(5 + (i < 3 ? 0 : 1))} />}
    </>
  );
};

// ---------- scenes ----------
const K0 = 2.05;

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chip = fadeUp(f, at(scene, 0, 0.28));
  const strike = ease(f, at(scene, 0, 0.62), 12);
  const bob = Math.sin(f / 9) * 0.12;
  const a = mp(2.3, fx(2.3, K0) + bob - 0.25);
  const b = mp(2.3, fx(2.3, K0) + bob + 0.25);
  return (
    <>
      <Graph k={K0} labels={1} extra={
        <g stroke={GREEN} strokeWidth={8} strokeLinecap="round" opacity={ease(f, at(scene, 1, 0.1), 12)} transform="translate(60 0)">
          <line x1={a[0]} y1={a[1] + 20} x2={b[0]} y2={b[1] - 20} />
          <path d={`M ${a[0] - 16} ${a[1] + 4} L ${a[0]} ${a[1] + 28} L ${a[0] + 16} ${a[1] + 4}`} fill="none" />
          <path d={`M ${b[0] - 16} ${b[1] - 4} L ${b[0]} ${b[1] - 28} L ${b[0] + 16} ${b[1] - 4}`} fill="none" />
        </g>
      } />
      <div style={{ position: 'absolute', left: 1030, top: 150, width: 640, height: 330, background: C.card, border: `8px solid ${RED}`, borderRadius: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 40px rgba(239,67,67,0.15)', ...chip, opacity: (chip.opacity as number) * (1 - 0.35 * ease(f, at(scene, 1, 0), 10)) }}>
        <Tex tex="\dfrac{13}{4}\,?" size={150} color={RED} />
      </div>
      <Stage>
        <line x1={1010} y1={500} x2={1010 + 700 * strike} y2={130 + 370 * (1 - strike)} stroke={RED} strokeWidth={16} strokeLinecap="round" opacity={strike > 0 ? 1 : 0} />
      </Stage>
      <Text x={1000} y={570} w={860} size={68} weight={900} style={fadeUp(f, at(scene, 1, 0.15))}>
        Meet <span style={{ color: C.primary }}>exactly twice</span>?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number) => (i <= 4 ? at(scene, 0, 0.05) : at(scene, i, 0.05));
  // mark the row being read: [y, h] per line
  const bars: [number, number][] = [[0, 0], [150, 90], [250, 90], [350, 140], [510, 100]];
  return (
    <>
      <Graph k={K0} labels={1} />
      <QRows x={950} s={s} />
      {bars.map(([y, h], i) => {
        const on = i >= 1 && f >= at(scene, i) && (i === 4 || f < at(scene, i + 1));
        return on ? <div key={i} style={{ position: 'absolute', left: 925, top: y, width: 10, height: h, borderRadius: 5, background: C.green }} /> : null;
      })}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0);
  const p0 = Math.min(1, Math.max(0, (f - l0) / (at(scene, 1) - l0)));
  const k = f < at(scene, 1) ? K0 + 0.5 * Math.sin(2 * Math.PI * p0) : K0;
  // line 1: fold
  const s = ease(f, at(scene, 1, 0.12), 46);
  const pts = fPts(K0);
  const lerp = (q: Pt): Pt => [q[0] + (q[1] - q[0]) * s, q[1] + (q[0] - q[1]) * s];
  const fold = pts.map(lerp);
  const foldOn = f >= at(scene, 1) && f < at(scene, 2);
  const P: Pt = [2.3, fx(2.3, K0)];
  const P2: Pt = [P[1], P[0]];
  const pm = mp(...P);
  const pm2 = mp(...P2);
  const foldO = (1 - ease(f, at(scene, 1, 0.78), 10)) * ease(f, at(scene, 1), 6);
  const mirrorO = ease(f, at(scene, 1, 0.6), 10) * (1 - ease(f, at(scene, 2), 10));
  // line 2: ghost the left half
  const gl = ease(f, at(scene, 2, 0.05), 14);
  const left: Pt[] = range(41).map((i) => {
    const x = LO + ((1 - LO) * i) / 40;
    return [x, fx(x, K0)] as Pt;
  });
  const xm = mp(0.35, fx(0.35, K0));
  const mid = f >= at(scene, 1);
  return (
    <>
      <Graph
        k={k}
        labels={f >= at(scene, 2) ? 1 : 0}
        under={
          <>
            <g clipPath="url(#mainclip)">
              <Curve pts={left} m={mp} color="#b9bfcc" width={8} opacity={gl} dash="6 14" />
            </g>
            <Wall m={mp} y0={LO} y1={HI} opacity={gl} />
          </>
        }
        extra={
          <>
            {foldOn && (
              <g clipPath="url(#mainclip)">
                <Curve pts={fold} m={mp} color={s < 0.5 ? GREEN : PURPLE} width={16} opacity={foldO * 0.55} />
              </g>
            )}
            <g opacity={mirrorO}>
              <line x1={pm[0]} y1={pm[1]} x2={pm2[0]} y2={pm2[1]} stroke={C.ink} strokeWidth={4} strokeDasharray="10 9" />
              <Dot p={pm} r={11} color={GREEN} glow={false} />
              <Dot p={pm2} r={11} color={PURPLE} glow={false} />
            </g>
            <XMark at={xm} size={64} opacity={gl} />
          </>
        }
      />
      <Goal x={970} y={160} start={l0 + 6}>exactly 2 meeting points</Goal>
      <div style={{ position: 'absolute', left: mp(1.5, 3.2)[0], top: mp(1.5, 3.2)[1], opacity: mirrorO }}>
        <Tex tex="(x,y)" size={52} color={GREEN} />
      </div>
      <div style={{ position: 'absolute', left: mp(2.95, 2.55)[0], top: mp(2.95, 2.55)[1] + 10, opacity: mirrorO }}>
        <Tex tex="(y,x)" size={52} color={PURPLE} />
      </div>
      <Rw y={330} start={at(scene, 1, 0.3)} tex="(x,y)\ \leftrightarrow\ (y,x)" size={60} opacity={1 - ease(f, at(scene, 2), 8)} />
      <Text x={970} y={330} w={880} size={52} weight={700} style={fadeUp(f, at(scene, 2, 0.1))}>
        Keep only <Mark on={at(scene, 2, 0.35)}>x ≥ 1</Mark>: the right half.
      </Text>
    </>
  );
};

const QCard: React.FC<{ x: number; showChoices?: boolean; w?: number }> = ({ x, showChoices = true }) => <QRows x={x} s={() => 0} showChoices={showChoices} />;

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={120} />
    <Countdown scene={scene} seconds={5} x={1530} y={520} tick={TICK} />
  </>
);

const SolMirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0.1) => at(scene, i, t);
  const hyp = mp(1.6, 2.6);
  const hyp2 = mp(2.6, 1.6);
  const arrow = ease(f, L(0, 0.1), 14);
  // arrow along the green curve at x = 1.9, pointing up and right
  const a0 = mp(1.75, fx(1.75, K0));
  const a1 = mp(2.05, fx(2.05, K0));
  const ang = Math.atan2(a1[1] - a0[1], a1[0] - a0[0]);
  const hd = (q: Pt, d: number): string => `${q[0] - Math.cos(ang - d) * 26} ${q[1] - Math.sin(ang - d) * 26}`;
  const glow = ease(f, L(5, 0.3), 16);
  const x1 = ease(f, L(4, 0.15), 8);
  const x2 = ease(f, L(5, 0.12), 8);
  return (
    <>
      <Graph
        k={K0}
        labels={1}
        glow={glow}
        extra={
          <>
            <g opacity={arrow} stroke={C.amber} strokeWidth={10} strokeLinecap="round" fill="none" transform="translate(36 -36)">
              <line x1={a0[0]} y1={a0[1]} x2={a1[0]} y2={a1[1]} />
              <path d={`M ${hd(a1, 0.5)} L ${a1[0]} ${a1[1]} L ${hd(a1, -0.5)}`} />
            </g>
            <g opacity={ease(f, L(1), 10)}>
              <Dot p={hyp} r={20} color={RED} hollow />
              <text x={hyp[0]} y={hyp[1] + 2} fill={RED} fontFamily={NUNITO} fontWeight={900} fontSize={32} textAnchor="middle" dominantBaseline="middle">?</text>
            </g>
            <XMark at={hyp} size={70} opacity={x1} />
            <g opacity={ease(f, L(5, 0.05), 10)}>
              <Dot p={hyp2} r={20} color={RED} hollow />
              <text x={hyp2[0]} y={hyp2[1] + 2} fill={RED} fontFamily={NUNITO} fontWeight={900} fontSize={32} textAnchor="middle" dominantBaseline="middle">?</text>
            </g>
            <XMark at={hyp2} size={70} opacity={x2} />
          </>
        }
      />
      <div style={{ position: 'absolute', left: 190, top: hyp[1] - 108, opacity: ease(f, L(1, 0.3), 10), whiteSpace: 'nowrap' }}>
        <Tex tex="(p,q),\ p<q" size={48} color={RED} />
      </div>
      <Text x={mp(0.2, 1.7)[0]} y={mp(0.2, 1.7)[1]} w={300} size={44} weight={900} color={C.amber} style={{ ...fadeUp(f, L(0, 0.15)), opacity: arrow }}>
        uphill
      </Text>
      <Rw y={150} start={L(0, 0.2)} tex="x_1<x_2\Rightarrow f(x_1)<f(x_2)" size={52} />
      <Rw y={260} start={L(2, 0.1)} tex="f(p)=q" color={GREEN} />
      <Rw y={260} x={1330} start={L(2, 0.4)} tex="f(q)=p" color={PURPLE} />
      <Rw y={370} start={L(3, 0.1)} tex="p<q\Rightarrow f(p)<f(q)" size={52} />
      <Rw y={480} start={L(4, 0.05)} tex="q<p" color={RED} size={64} />
      <Text x={1150} y={494} w={600} size={52} weight={900} color={RED} style={fadeUp(f, L(4, 0.5))}>
        Impossible!
      </Text>
      <Goal x={950} y={640} start={L(5, 0.4)}>every meeting point is on y = x</Goal>
    </>
  );
};

const SolEq: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0.1) => at(scene, i, t);
  return (
    <>
      <Graph k={K0} labels={1} glow={1} />
      <Rw y={150} start={L(0, 0.1)} tex="f(x)=x" />
      <Rw y={250} start={L(0, 0.45)} tex="x^2-2x+k=x" />
      <Rw y={360} start={L(1, 0.15)} tex="x^2-2x{\color{#ef4343}-x}+k=0" opacity={1} />
      <Rw y={480} start={L(1, 0.55)} tex="x^2-3x+k=0" strong />
      <Goal x={950} y={660} start={L(2, 0.15)}>2 different roots, both ≥ 1</Goal>
      <div style={{ opacity: 0 }}>{f}</div>
    </>
  );
};

const SolDisc: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0.1) => at(scene, i, t);
  const rootRow = '\\dfrac{3-\\sqrt{9-4k}}{2}';
  const sw = ease(f, L(3, 0.1), 8);
  return (
    <>
      <Rw x={120} y={150} start={L(0, 0.55)} tex="9-4k>0" size={60} />
      <Rw x={120} y={290} start={L(1, 0.35)} tex="k<\dfrac94" size={60} />
      <Tag x={420} y={296} start={L(1, 0.7)} color={C.violet}>b</Tag>
      <Rw x={900} y={150} start={L(2, 0.2)} tex={rootRow} size={64} opacity={1 - sw} />
      <Rw x={900} y={150} start={L(3, 0.1)} tex={`${rootRow}\\ge1`} size={64} />
      <Rw x={900} y={370} start={L(3, 0.4)} tex="3-\sqrt{9-4k}\ge2" size={60} />
      <Rw x={900} y={480} start={L(3, 0.7)} tex="\sqrt{9-4k}\le1" size={60} />
      <Rw x={900} y={595} start={L(4, 0.1)} tex="9-4k\le1\ \Rightarrow\ 4k\ge8" size={60} />
      <Rw x={900} y={705} start={L(4, 0.45)} tex="k\ge2" size={64} />
      <Tag x={1130} y={707} start={L(4, 0.7)} color={C.primary}>a</Tag>
    </>
  );
};

const SolCheck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0.1) => at(scene, i, t);
  const k = 2;
  const pulse = 1 + 0.25 * Math.sin(Math.max(0, f - L(1)) / 5) * (1 - ease(f, L(2), 10));
  const p11 = mp(1, 1);
  const chipAt = L(3, 0.45);
  return (
    <>
      <Graph
        k={k}
        labels={1}
        extra={
          <g opacity={ease(f, L(1), 10)}>
            <circle cx={p11[0]} cy={p11[1]} r={36 * pulse} fill="none" stroke={C.green} strokeWidth={7} />
            <line x1={p11[0] + 20} y1={p11[1] + 30} x2={mp(1.25, 0.62)[0]} y2={mp(1.25, 0.62)[1] - 18} stroke={C.ink} strokeWidth={3} />
          </g>
        }
      />
      <Text x={mp(1.2, 0.5)[0]} y={mp(1.2, 0.5)[1] - 12} w={520} size={40} weight={800} style={fadeUp(f, L(1, 0.1))}>
        both curves start here
      </Text>
      <Rw y={150} start={L(0, 0.2)} tex="x^2-3x+2=0\Rightarrow x=1,\ 2" size={54} />
      <Rw y={390} x={950} start={L(2, 0.1)} tex="2\le k<\dfrac94" size={58} />
      <Rw y={530} x={950} start={L(2, 0.45)} tex="a+b=2+\dfrac94=\dfrac{17}{4}" size={58} strong />
      <div style={{ position: 'absolute', left: 950, top: 275, width: 800, whiteSpace: 'nowrap' }}>
        <Check x={0} y={0} start={L(1, 0.5)}>
          the point (1, 1) counts
        </Check>
      </div>
      <ChipRow x={950} y={735} start={() => L(3, 0.1)} hi={2} hiAt={L(3, 0.35)} />
      <Answer x={1730} y={400} value="C" start={chipAt + 30} chime={CHIME} />
    </>
  );
};

// ---------- the hill plane ----------
const hill = (x: number) => 3 * x - x * x;
const makePlane = (ox: number, oy: number, ux: number, uy: number) => (x: number, y: number): Pt => [ox + x * ux, oy - y * uy];
const HM = makePlane(170, 775, 240, 215);
const Hill: React.FC<{
  m: (x: number, y: number) => Pt;
  f: (x: number) => number;
  xmax: number;
  ymax: number;
  wallX: number;
  p?: number;
  kline?: number | null;
  band?: [number, number] | null;
  bandOp?: number;
  shift?: number;
  r?: number;
}> = ({ m, f: fn, xmax, ymax, wallX, p = 1, kline = null, band = null, bandOp = 1, r = 13 }) => {
  const pts: Pt[] = range(81).map((i) => {
    const x = (xmax * i) / 80;
    return [x, fn(x)] as Pt;
  });
  const ln = kline != null ? m(0, kline)[1] : 0;
  return (
    <>
      <Axes m={m} x0={-0.1} x1={xmax + 0.4} y0={-0.3} y1={ymax} />
      {band && (
        <rect x={m(0, 0)[0]} y={m(0, band[1])[1]} width={m(xmax + 0.4, 0)[0] - m(0, 0)[0]} height={m(0, band[0])[1] - m(0, band[1])[1]} fill={C.green} opacity={0.2 * bandOp} />
      )}
      <line x1={m(wallX, 0)[0]} y1={m(0, -0.3)[1]} x2={m(wallX, 0)[0]} y2={m(0, ymax)[1]} stroke={C.ink} strokeWidth={4} strokeDasharray="3 12" strokeLinecap="round" opacity={0.7} />
      <Curve pts={pts} m={m} color={GREEN} p={p} />
      {kline != null && (
        <>
          <line x1={m(0, 0)[0]} y1={ln} x2={m(xmax + 0.4, 0)[0]} y2={ln} stroke={C.amber} strokeWidth={7} />
          {(() => {
            // crossings of y = kline with the hill (3x - x^2 style, symmetric around the top): solve numerically from samples
            const out: Pt[] = [];
            for (let i = 0; i < 80; i++) {
              const a = pts[i][1] - kline;
              const b = pts[i + 1][1] - kline;
              if (a === 0 || a * b < 0) {
                const t = a / (a - b || 1);
                out.push([pts[i][0] + t * (pts[i + 1][0] - pts[i][0]), kline]);
              }
            }
            return out.map((q, i) => <Dot key={i} p={m(q[0], q[1])} r={r} hollow={q[0] < wallX - 1e-6} color={q[0] < wallX - 1e-6 ? C.muted : C.ink} />);
          })()}
        </>
      )}
    </>
  );
};

const Chip: React.FC<{ x: number; y: number; n: number; start: number; label?: string }> = ({ x, y, n, start, label = 'meeting points:' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, ...fadeUp(f, start) }}>
      <div style={{ fontSize: 46, fontWeight: 800 }}>{label}</div>
      <div style={{ width: 96, height: 96, borderRadius: '50%', background: n === 2 ? C.green : n === 1 ? C.amber : C.red, color: '#fff', fontSize: 66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
    </div>
  );
};

const SolHill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0.1) => at(scene, i, t);
  // flat line: stepped heights (never a tween)
  const steps: [number, number, number][] = [
    [L(3, 0.35), 1.8, 1],
    [L(4, 0.1), 2.5, 0],
    [L(4, 0.55), 9 / 4, 1],
    [L(5, 0.35), 1.5, 1],
    [L(6, 0.15), 2.1, 2],
  ];
  let cur: [number, number, number] | null = null;
  for (const s of steps) if (f >= s[0]) cur = s;
  const hp = ease(f, L(0, 0.55), 30);
  const top = HM(1.5, 9 / 4);
  const p1 = HM(1, 2);
  const band: [number, number] = [2, 9 / 4];
  const bo = ease(f, L(6, 0.4), 14);
  const aY = HM(0, 2);
  const bY = HM(0, 9 / 4);
  return (
    <>
      <Stage>
        <Hill m={HM} f={hill} xmax={3} ymax={2.8} wallX={1} p={hp} kline={cur ? cur[1] : null} band={bo > 0 ? band : null} bandOp={bo} />
        <g opacity={ease(f, L(1, 0.4), 10)}>
          <Dot p={top} r={14} color={C.ink} />
        </g>
        <g opacity={ease(f, L(2, 0.4), 10)}>
          <Dot p={p1} r={14} color={C.ink} />
        </g>
        <g opacity={bo}>
          <circle cx={aY[0]} cy={aY[1]} r={16} fill={C.green} />
          <circle cx={bY[0]} cy={bY[1]} r={16} fill={C.bg} stroke={C.green} strokeWidth={6} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: HM(1.08, 0.5)[0], top: HM(1.08, 0.5)[1] - 20, opacity: ease(f, L(2, 0.05), 10) }}>
        <Tex tex="x\ge1" size={50} />
      </div>
      <div style={{ position: 'absolute', left: HM(1.5, 0)[0] - 120, top: HM(0, 2.25)[1] - 150, opacity: ease(f, L(1, 0.4), 10), whiteSpace: 'nowrap' }}>
        <Tex tex="\left(\dfrac32,\dfrac94\right)" size={50} />
      </div>
      <div style={{ position: 'absolute', left: HM(1, 0)[0] + 25, top: HM(0, 2)[1] + 30, opacity: ease(f, L(2, 0.4), 10), whiteSpace: 'nowrap' }}>
        <Tex tex="3-1=2" size={50} />
      </div>
      {cur && (
        <div style={{ position: 'absolute', left: HM(3.08, 0)[0], top: HM(0, cur[1])[1] - 80, opacity: ease(f, cur[0], 6) }}>
          <Tex tex="y=k" size={50} color={C.amber} />
        </div>
      )}
      <Rw x={1090} y={150} start={L(0, 0.15)} tex="x^2-3x+k=0" size={52} />
      <Rw x={1090} y={250} start={L(0, 0.55)} tex="k=3x-x^2" size={58} strong />
      {cur && <Chip x={1090} y={400} n={cur[2]} start={steps[0][0]} />}
      <Rw x={1090} y={530} start={L(6, 0.5)} tex="2\le k<\dfrac94" size={58} strong />
      <Goal x={1090} y={705} start={L(7, 0.25)} color={C.violet} wrap>
        k shows up once? Get it alone, draw a flat line.
      </Goal>
    </>
  );
};

// ---------- traps ----------
const SM = makePlane(1150, 815, 120, 120);
const TrapHeader: React.FC<{ start: number; letter: string; tex: string; x?: number; y?: number }> = ({ start, letter, tex, x = 120, y = 120 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 28, ...fadeUp(f, start) }}>
      <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 46, fontWeight: 900 }}>Trap · {letter}</div>
      <Tex tex={tex} size={80} color={RED} />
    </div>
  );
};

const SmallHill: React.FC<{ kline?: number | null; p?: number; topArrow?: number; opacity?: number }> = ({ kline = null, p = 1, topArrow = 0, opacity = 1 }) => {
  const ta = SM(1.5, 9 / 4);
  return (
    <g opacity={opacity}>
      <Hill m={SM} f={hill} xmax={3} ymax={2.6} wallX={1} p={p} kline={kline} r={11} />
      {topArrow > 0 && (
        <g opacity={topArrow} stroke={RED} strokeWidth={9} strokeLinecap="round" fill="none">
          <line x1={ta[0]} y1={ta[1] - 120} x2={ta[0]} y2={ta[1] - 28} />
          <path d={`M ${ta[0] - 18} ${ta[1] - 46} L ${ta[0]} ${ta[1] - 22} L ${ta[0] + 18} ${ta[1] - 46}`} />
        </g>
      )}
    </g>
  );
};

const TrapsShortcut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0.1) => at(scene, i, t);
  const planeO = ease(f, L(3, 0.2), 12);
  return (
    <>
      <TrapHeader start={L(0, 0.2)} letter="A" tex="\dfrac{13}{4}" />
      <Rw x={120} y={350} start={L(1, 0.3)} tex="r_1r_2\ge1" size={56} />
      <Rw x={500} y={350} start={L(1, 0.5)} tex="r_1+r_2\ge2" size={56} />
      <Rw x={120} y={440} start={L(1, 0.7)} tex="(r_1r_2=k,\ r_1+r_2=3)" size={48} color={C.muted} />
      <Rw x={120} y={545} start={L(2, 0.15)} tex="k\ge1\Rightarrow a=1" size={58} />
      <Rw x={120} y={655} start={L(2, 0.6)} tex="1+\dfrac94=\dfrac{13}{4}" size={58} color={RED} />
      <Stage>
        <SmallHill kline={f >= L(3, 0.2) ? 1 : null} opacity={planeO} />
      </Stage>
      <Rw x={1000} y={120} start={L(3, 0.3)} tex="\dfrac{3\pm\sqrt5}{2}\approx0.38,\ 2.62" size={54} />
      <Rw x={1000} y={290} start={L(4, 0.1)} tex="r_1r_2=1" size={48} />
      <Rw x={1330} y={290} start={L(4, 0.2)} tex="r_1+r_2=3" size={48} />
      <Check x={1000} y={370} start={L(4, 0.25)}>
        <span style={{ fontSize: 44 }}>shortcut passes</span>
      </Check>
      <div style={{ position: 'absolute', left: 1440, top: 363, ...fadeUp(f, L(4, 0.55)) }}>
        <Tex tex="0.38<1" size={52} color={RED} />
      </div>
      <Stage>
        <XMark at={[1700, 397]} size={40} opacity={ease(f, L(4, 0.55), 8)} />
      </Stage>
      <Goal x={1000} y={445} start={L(4, 0.7)} color={RED}>only 1 meeting point</Goal>
    </>
  );
};

const Card: React.FC<{ y: number; h: number; start: number; children: React.ReactNode; out?: number }> = ({ y, h, start, children, out = 0 }) => {
  const f = useCurrentFrame();
  const o = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: 100, top: y, width: 880, height: h, background: C.card, borderLeft: `12px solid ${RED}`, borderRadius: 24, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '12px 30px', boxSizing: 'border-box', ...o, opacity: (o.opacity as number) * (1 - out) }}>
      {children}
    </div>
  );
};

const TrapsOthers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0.1) => at(scene, i, t);
  const out = ease(f, L(4, 0.03), 10);
  const planeOp = ease(f, L(0, 0.1), 12) * (1 - out);
  const kline = f >= L(3, 0.3) ? 2.5 : f >= L(1, 0.3) && f < L(2) ? 1.5 : null;
  // falling function plane
  const FM = makePlane(520, 490, 190, 190);
  const xs = range(121).map((i) => -1.45 + (2.9 * i) / 120);
  const cube: Pt[] = xs.map((x) => [x, -x * x * x] as Pt).filter(([, y]) => Math.abs(y) <= 1.55);
  const cubeInv: Pt[] = swap(cube);
  const fo = ease(f, L(4, 0.1), 12);
  const dm = (a: number, b: number) => FM(a, b);
  return (
    <>
      <Card y={125} h={150} start={L(0, 0.35)} out={out}>
        <Tex tex="\dfrac32+\dfrac94=\dfrac{15}{4}" size={56} color={RED} />
      </Card>
      <Card y={295} h={150} start={L(2, 0.4)} out={out}>
        <Tex tex="2{\color{#ef4343}\times}\dfrac94=\dfrac92" size={56} color={C.ink} />
      </Card>
      <Text x={600} y={345} w={360} size={40} weight={900} color={C.green} style={{ opacity: ease(f, L(2, 0.7), 10) * (1 - out) }}>
        asked: a + b
      </Text>
      <Card y={465} h={290} start={L(3, 0.4)} out={out}>
        <Tex tex="\dfrac52+\dfrac94=\dfrac{19}{4}" size={56} color={RED} />
        <div style={{ marginTop: 40 }}>
          <Tex tex="\dfrac52>\dfrac94" size={56} />
        </div>
      </Card>
      <Stage>
        <SmallHill kline={kline} topArrow={ease(f, L(0, 0.4), 10) * (1 - ease(f, L(1), 8))} opacity={planeOp} />
      </Stage>
      <div style={{ position: 'absolute', left: SM(1.5, 2.25)[0] - 240, top: SM(1.5, 2.25)[1] - 130, opacity: ease(f, L(0, 0.5), 10) * (1 - ease(f, L(1), 8)) * (1 - out) }}>
        <Tex tex="x=\dfrac32" size={52} color={RED} />
      </div>
      {f >= L(1, 0.35) && f < L(2) && <Chip x={1060} y={150} n={1} start={L(1, 0.35)} label="only" />}
      {f >= L(3, 0.4) && !out && <Chip x={1010} y={150} n={0} start={L(3, 0.4)} label="meeting points:" />}
      {/* falling function */}
      <Stage>
        <g opacity={fo}>
          <Axes m={dm} x0={-1.6} x1={1.6} y0={-1.6} y1={1.6} opacity={1} />
          <Diag m={dm} lo={-1.6} hi={1.6} />
          <Curve pts={cube} m={dm} color={GREEN} />
          <Curve pts={cubeInv} m={dm} color={PURPLE} />
          <Dot p={dm(0, 0)} />
          <Dot p={dm(1, -1)} color={RED} />
          <Dot p={dm(-1, 1)} color={RED} />
        </g>
      </Stage>
      <div style={{ opacity: fo, position: 'absolute', left: 1020, top: 160, whiteSpace: 'nowrap' }}>
        <Tex tex="f(x)=-x^3" size={58} color={GREEN} />
      </div>
      <div style={{ opacity: fo, position: 'absolute', left: 1020, top: 270, whiteSpace: 'nowrap' }}>
        <Tex tex="f^{-1}(x)=-\sqrt[3]{x}" size={58} color={PURPLE} />
      </div>
      <Text x={1020} y={430} w={820} size={46} weight={900} color={RED} style={{ opacity: fo }}>
        f goes down → meeting off the line is possible
      </Text>
    </>
  );
};

// ---------- variant ----------
const VRows: React.FC<{ x: number; s: (i: number) => number }> = ({ x, s }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Rw x={x} y={150} start={s(0)} tex="f(x)=x^2-4x+k,\ x\ge2" size={62} />
      <Text x={x} y={280} w={1000} size={46} weight={700} style={fadeUp(f, s(1))}>
        f and f⁻¹ meet exactly twice ⇔
      </Text>
      <Rw x={x} y={340} start={s(1)} tex="a\le k<b" size={64} color={C.violet} />
      <Rw x={x} y={460} start={s(1) + 20} tex="a+b=\,?" size={68} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => <VRows x={300} s={(i) => at(scene, i, 0.05)} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VRows x={160} s={() => 0} />
    <Countdown scene={scene} seconds={5} x={1530} y={520} tick={TICK} />
  </>
);

const VM = makePlane(160, 790, 150, 90);
const vhill = (x: number) => 5 * x - x * x;
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0.1) => at(scene, i, t);
  const hp = ease(f, L(1, 0.5), 34);
  const top = VM(2.5, 25 / 4);
  const p2 = VM(2, 6);
  const p3 = VM(3, 6);
  const bo = ease(f, L(4, 0.35), 14);
  const lo = VM(0, 6);
  const hi = VM(0, 25 / 4);
  const up = ease(f, L(0, 0.15), 14);
  return (
    <>
      <Stage>
        <Axes m={VM} x0={-0.1} x1={5.4} y0={-0.3} y1={6.5} />
        {bo > 0 && <rect x={VM(0, 0)[0]} y={hi[1]} width={VM(5.4, 0)[0] - VM(0, 0)[0]} height={lo[1] - hi[1]} fill={C.green} opacity={0.22 * bo} />}
        <line x1={VM(2, 0)[0]} y1={VM(0, -0.3)[1]} x2={VM(2, 0)[0]} y2={VM(0, 6.5)[1]} stroke={C.ink} strokeWidth={4} strokeDasharray="3 12" strokeLinecap="round" opacity={0.7 * up} />
        <Curve pts={range(101).map((i) => [(5 * i) / 100, vhill((5 * i) / 100)] as Pt)} m={VM} color={GREEN} p={hp} />
        <g opacity={ease(f, L(2, 0.5), 10)}>
          <Dot p={top} r={14} />
        </g>
        <g opacity={ease(f, L(3, 0.4), 10)}>
          <line x1={p2[0]} y1={p2[1]} x2={p3[0]} y2={p3[1]} stroke={C.amber} strokeWidth={6} />
          <Dot p={p2} r={14} />
          <Dot p={p3} r={14} />
        </g>
        <g opacity={bo}>
          <circle cx={lo[0]} cy={lo[1]} r={16} fill={C.green} />
          <circle cx={hi[0]} cy={hi[1]} r={16} fill={C.bg} stroke={C.green} strokeWidth={6} />
        </g>
        <line x1={top[0] + 14} y1={top[1] - 6} x2={690} y2={185} stroke={C.ink} strokeWidth={3} opacity={ease(f, L(2, 0.5), 10)} />
        <g opacity={up} stroke={GREEN} strokeWidth={14} strokeLinecap="round" fill="none">
          <line x1={1070} y1={235} x2={1170} y2={145} />
          <path d="M 1118 138 L 1178 138 L 1178 198" />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 700, top: 130, opacity: ease(f, L(2, 0.5), 10), whiteSpace: 'nowrap' }}>
        <Tex tex="\left(\dfrac52,\dfrac{25}{4}\right)" size={50} />
      </div>
      <div style={{ position: 'absolute', left: 485, top: 430, opacity: ease(f, L(3, 0.4), 10), whiteSpace: 'nowrap' }}>
        <Tex tex="10-4=6" size={50} />
      </div>
      <Rw x={1260} y={150} start={L(0, 0.35)} tex="f(x)=x" size={56} />
      <Rw x={1060} y={300} start={L(1, 0.1)} tex="x^2-5x+k=0" size={52} />
      <Rw x={1060} y={400} start={L(1, 0.4)} tex="k=5x-x^2" size={58} strong />
      <Rw x={1060} y={500} start={L(4, 0.1)} tex="6\le k<\dfrac{25}{4}" size={56} />
      <Rw x={1060} y={650} start={L(4, 0.5)} tex="a+b=\dfrac{49}{4}" size={60} strong />
      <Answer x={1720} y={440} value="✓" start={L(4, 0.85)} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2));
  const RM = (x: number, y: number): Pt => [1090 + x * 120, 700 - y * 120];
  const pts = fPts(K0, 3.2);
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 170, width: 1600, height: 600, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * out }}>
        <div style={{ position: 'absolute', left: 70, top: 50, fontSize: 44, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 130, width: 860, fontSize: 56, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, at(scene, 0, 0.2)) }}>
          A curve that only goes up meets its inverse only on the line y = x.
        </div>
        <div style={{ position: 'absolute', left: 70, top: 370, width: 860, fontSize: 46, fontWeight: 800, color: C.violet, background: C.violetSoft, borderRadius: 999, padding: '8px 30px', boxSizing: 'border-box', ...fadeUp(f, at(scene, 1, 0.1)) }}>
          solve f(x) = x
        </div>
        <div style={{ position: 'absolute', left: 70, top: 470, width: 860, fontSize: 40, whiteSpace: 'nowrap', fontWeight: 800, color: C.primary, background: C.primarySoft, borderRadius: 999, padding: '8px 30px', boxSizing: 'border-box', ...fadeUp(f, at(scene, 1, 0.5)) }}>
          check where the domain starts (x ≥ 1)
        </div>
      </div>
      <div style={{ opacity: out * ease(f, at(scene, 0, 0.3), 14) }}>
        <Stage>
          <Axes m={RM} x0={-0.3} x1={3.5} y0={-0.3} y1={3.5} />
          <Diag m={RM} lo={-0.1} hi={3.4} glow={1} />
          <Curve pts={pts} m={RM} color={GREEN} />
          <Curve pts={swap(pts)} m={RM} color={PURPLE} />
          {roots(K0).map((r, i) => (
            <Dot key={i} p={RM(r, r)} r={11} />
          ))}
        </Stage>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={5} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-mirror': SolMirror,
  'sol1-equation': SolEq,
  'sol1-disc': SolDisc,
  'sol1-check': SolCheck,
  'sol2-hill': SolHill,
  'traps-shortcut': TrapsShortcut,
  'traps-others': TrapsOthers,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`2026-12-15-inverse-meets-twice-thumb`): the intro graph, big, no k value, no answer.
export const Thumb: React.FC = () => {
  const m = (x: number, y: number): Pt => [60 + x * 200, 610 - y * 200];
  const pts = fPts(K0, 3.0);
  const lo = -0.15;
  const hi = 2.95;
  const a = m(lo, lo);
  const b = m(hi, hi);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span>It's <span style={{ color: RED }}>13/4</span>?</span>]}>
      <svg viewBox="0 0 680 650" style={{ width: '100%', height: '100%' }}>
        <defs>
          <clipPath id="thumbclip">
            <rect x={m(lo, hi)[0]} y={m(lo, hi)[1]} width={m(hi, lo)[0] - m(lo, hi)[0]} height={m(hi, lo)[1] - m(lo, hi)[1]} />
          </clipPath>
        </defs>
        <line x1={m(lo, 0)[0]} y1={m(0, 0)[1]} x2={m(hi, 0)[0]} y2={m(0, 0)[1]} stroke={C.muted} strokeWidth={4} />
        <line x1={m(0, 0)[0]} y1={m(0, lo)[1]} x2={m(0, 0)[0]} y2={m(0, hi)[1]} stroke={C.muted} strokeWidth={4} />
        <g clipPath="url(#thumbclip)">
          <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.muted} strokeWidth={7} strokeDasharray="18 14" />
          <Curve pts={pts} m={m} color={GREEN} width={14} />
          <Curve pts={swap(pts)} m={m} color={PURPLE} width={14} />
        </g>
        {roots(K0).map((r, i) => (
          <Dot key={i} p={m(r, r)} r={17} />
        ))}
        <text x={m(1.55, 2.75)[0]} y={m(1.55, 2.75)[1]} fill={GREEN} fontFamily={NUNITO} fontStyle="italic" fontWeight={900} fontSize={64}>f</text>
        <text x={m(2.45, 1.45)[0]} y={m(2.45, 1.45)[1]} fill={PURPLE} fontFamily={NUNITO} fontStyle="italic" fontWeight={900} fontSize={60}>f⁻¹</text>
      </svg>
    </ThumbFrame>
  );
};
