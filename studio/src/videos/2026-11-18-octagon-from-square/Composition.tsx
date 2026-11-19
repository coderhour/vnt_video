import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-octagon-from-square';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // octagon, side t
const VIO = C.violet; // corner triangles, leg x
const OK = C.green; // the answer
const RED = C.red; // traps
const MUTED = C.muted;
const R2 = Math.SQRT2;
const X0 = 10 - 5 * R2; // leg of each cut corner
const T0 = 10 * R2 - 10; // octagon side
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const cv = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// ---------- small SVG helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ p, text, color = C.ink, size = 52, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Pg: React.FC<{ pts: Pt[]; fill?: string; fo?: number; stroke?: string; w?: number; o?: number; dash?: string }> = ({ pts, fill, fo = 1, stroke, w = 6, o = 1, dash }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {fill && <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} fillOpacity={fo} />}
      {stroke && <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={stroke} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} />}
    </g>
  );

const Tick: React.FC<{ a: Pt; b: Pt; o?: number; color?: string }> = ({ a, b, o = 1, color = C.ink }) => {
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const n: Pt = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
  return <Seg a={[m[0] - n[0] * 14, m[1] - n[1] * 14]} b={[m[0] + n[0] * 14, m[1] + n[1] * 14]} color={color} w={6} o={o} />;
};

// ---------- HTML helpers ----------
const Eq: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; end?: number; box?: string; o?: number }> = ({ x, y, start, tex, size = 56, color, end, box, o = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: p * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) * o, transform: `translateY(${(1 - p) * 16}px)` }}>
      <div style={box ? { border: `6px solid ${box}`, borderRadius: 18, padding: '4px 22px', background: C.card } : undefined}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

/** Pill chip. `cx` centres it on that x instead of anchoring the left edge at x. */
const Chip: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; pad?: number; end?: number; solid?: boolean; scale?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, size = 52, pad = 30, end, solid = false, scale = 1, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${scale})`, transformOrigin: 'left top' }}>
      <div style={{ background: solid ? color : C.card, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
        {children}
      </div>
    </div>
  );
};

const Win: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const WinG: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.001) return null;
  return <g opacity={o}>{children}</g>;
};

// ---------- the figure: square of side S with its four corners cut ----------
const SGN: Pt[] = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];
const cornerTris = (S: number, X: number): Pt[][] => [
  [[0, 0], [X, 0], [0, X]],
  [[S, 0], [S, X], [S - X, 0]],
  [[S, S], [S - X, S], [S, S - X]],
  [[0, S], [0, S - X], [X, S]],
];
const octVerts = (S: number, X: number): Pt[] => [[X, 0], [S - X, 0], [S, X], [S, S - X], [S - X, S], [X, S], [0, S - X], [0, X]];

type FigP = {
  ox: number;
  top: number;
  k: number;
  S?: number;
  X?: number;
  lift?: number; // corners pushed outward
  slide?: number; // corners slid to the centre
  triO?: number; // violet corner opacity (all four)
  triOn?: number[]; // which corners (default all)
  octO?: number;
  octFill?: number;
  ghost?: number; // dashed cut outlines
  sqO?: number;
  sqDash?: boolean;
  glow?: number;
  ten?: number; // "10" under the bottom edge
  tenY?: number;
  children?: (P: (u: Pt) => Pt) => React.ReactNode;
};
const Fig: React.FC<FigP> = ({ ox, top, k, S = 10, X = X0, lift = 0, slide = 0, triO = 1, triOn = [0, 1, 2, 3], octO = 1, octFill = 0.2, ghost = 1, sqO = 1, sqDash = false, glow = 0, ten = 0, tenY = 56, children }) => {
  const P = (u: Pt): Pt => [ox + u[0] * k, top + (S - u[1]) * k];
  const tris = cornerTris(S, X);
  const oct = octVerts(S, X).map(P);
  const moved = triO > 0 && (lift > 0 || slide > 0);
  return (
    <g>
      <Pg pts={[[0, 0], [S, 0], [S, S], [0, S]].map((u) => P(u as Pt))} stroke={C.ink} w={4} o={sqO} dash={sqDash ? '14 12' : undefined} />
      {glow > 0 && <Pg pts={oct} stroke={OK} w={22} o={glow} />}
      <Pg pts={oct} fill={glow > 0 ? OK : GRN} fo={lerp(octFill, 0.5, glow)} stroke={C.ink} w={6} o={octO} />
      {tris.map((t, i) => {
        const dx = lift * 0.42 * SGN[i][0] + slide * (S / 2) * -SGN[i][0];
        const dy = lift * 0.42 * SGN[i][1] + slide * (S / 2) * -SGN[i][1];
        const tt = t.map((u) => P([u[0] + dx, u[1] + dy]));
        return (
          <g key={i}>
            {(ghost > 0 && (moved || triO <= 0)) && <Pg pts={t.map(P)} stroke={VIO} w={4} o={0.55 * ghost} dash="10 10" />}
            {triOn.includes(i) && <Pg pts={tt} fill={VIO} fo={0.4} stroke={VIO} w={6} o={triO} />}
          </g>
        );
      })}
      {ten > 0 && <Lbl p={P([S / 2, 0]).map((v, i) => (i === 1 ? v + tenY : v)) as Pt} text={String(S === 10 ? 10 : '')} size={52} o={ten} />}
      {children?.(P)}
    </g>
  );
};

/** Colored segments along the square's bottom edge: x | octagon side | x, with labels under them. */
const BottomSegs: React.FC<{ P: (u: Pt) => Pt; S?: number; X?: number; labels: [string, string, string]; o: number[]; size?: number }> = ({ P, S = 10, X = X0, labels, o, size = 48 }) => {
  const pts = [0, X, S - X, S];
  const cols = [VIO, GRN, VIO];
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const a = P([pts[i], 0]);
        const b = P([pts[i + 1], 0]);
        return (
          <g key={i}>
            <Seg a={[a[0], a[1] + 14]} b={[b[0], b[1] + 14]} color={cols[i]} w={12} o={o[i]} />
            <Lbl p={[(a[0] + b[0]) / 2, a[1] + 56]} text={labels[i]} color={cols[i]} size={size} o={o[i]} />
          </g>
        );
      })}
    </g>
  );
};

// ---------- choices + question card ----------
const CH = ['100\\sqrt2-100', '400\\sqrt2-500', '50+20\\sqrt2', '150-50\\sqrt2', '200\\sqrt2-200'];
type CMark = { i: number; from: number; to?: number; color: string; fill?: boolean };
const ChoiceRow: React.FC<{ x: number; y: number; w: number; start?: number; pulse?: (i: number) => number; size?: number; marks?: CMark[]; o?: number }> = ({ x, y, w, start = 0, pulse, size = 56, marks = [], o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16, opacity: o }}>
      {CH.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * cv((f - pulse(i)) / 26, 0, 1)) : 0;
        let ring = on > 0.05 ? `0 0 0 ${5 * on}px ${GRN}` : '0 4px 14px rgba(30,40,80,0.07)';
        let bg: string = C.card;
        let fg: string = C.ink;
        for (const m of marks) {
          if (m.i !== i) continue;
          const p = ease(f, m.from, 8) * (m.to !== undefined ? fadeTo(f, m.to, 0, 8) : 1);
          if (p > 0.05) {
            ring = `0 0 0 ${7 * p}px ${m.color}`;
            if (m.fill) {
              bg = m.color;
              fg = '#fff';
            }
          }
        }
        return (
          <div key={v} style={{ ...fadeUp(f, start + i * 3, 10), background: bg, color: fg, borderRadius: 18, padding: '6px 20px', display: 'flex', alignItems: 'center', boxShadow: ring, transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: bg === C.card ? MUTED : '#fff', fontSize: 36, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const ColMark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: [number, number] }> = ({ x, y, w, size = 48, start = 0, m = [-999, -999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      The four corners of a square with <ColMark on={m[0]}>side 10</ColMark> are cut off to leave a <ColMark on={m[1]}>regular octagon</ColMark>, as shown. What is the area of the octagon?
    </div>
  );
};

/** Green answer pill with a chime at `start`. */
const AnswerPill: React.FC<{ x: number; y: number; start: number; tex: string; letter?: string; size?: number }> = ({ x, y, start, tex, letter, size = 72 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: 'left center', background: OK, color: '#fff', borderRadius: 999, padding: '8px 40px', display: 'flex', alignItems: 'center', gap: 22, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          {letter && <span style={{ fontSize: size * 0.8, fontWeight: 900 }}>{letter}</span>}
          <Tex tex={tex} size={size} />
        </div>
      )}
    </>
  );
};

// the figure position used in all solution scenes (square 560 px)
const F = { ox: 110, top: 150, k: 56 };

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const lift = ease(f, s(0, 0.12), 16);
  const chip = ease(f, s(0, 0.55), 12);
  return (
    <>
      <Stage>
        <Fig ox={660} top={190} k={60} lift={lift * 0.8} triO={1} />
      </Stage>
      <Chip x={1350} y={430} start={s(0, 0.55)} color={GRN} solid size={110} pad={44}>
        80%?
      </Chip>
      <div style={{ position: 'absolute', left: 1290, top: 560, opacity: 0 * chip }} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const p = ease(f, 0, 26);
  const nm = ease(f, 4, 10) * fadeTo(f, s(1, 0.0), 0, 10);
  return (
    <>
      <Stage>
        <Fig ox={lerp(660, 100, p)} top={lerp(190, 150, p)} k={lerp(60, 52, p)} lift={lerp(0.8, 0, p)} ten={ease(f, s(1, 0.3), 12)} tenY={52} />
      </Stage>
      <QCard x={700} y={140} w={1150} start={2} m={[s(1, 0.25), s(1, 0.7)]} />
      <ChoiceRow x={700} y={440} w={1150} start={6} pulse={(i) => s(2, 0.45 + i * 0.1)} />
      <Chip x={470} y={722} start={0} color={GRN} solid size={48} pad={26}>
        80%?
      </Chip>
      <div style={{ position: 'absolute', left: 1200, top: 650, opacity: nm, transform: `translateY(${(1 - nm) * 20}px)` }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 40, fontWeight: 700, color: MUTED, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const oct = octVerts(10, X0);
  const flash = (j: number) => ease(f, s(0, 0.08 + j * 0.05), 6) * fadeTo(f, s(0, 0.08 + j * 0.05 + 0.06), 0.35, 8);
  const arcs = ease(f, s(0, 0.6), 10);
  const fade = ease(f, s(1, 0), 14);
  return (
    <>
      <Stage>
        <Fig ox={F.ox} top={F.top + 20} k={F.k - 2} triO={1 - 0.75 * fade} ten={1} tenY={52}>
          {(P) => (
            <>
              {oct.map((a, i) => {
                const b = oct[(i + 1) % 8];
                const pa = P(a);
                const pb = P(b);
                return (
                  <g key={i}>
                    <Seg a={pa} b={pb} color={GRN} w={14} o={flash(i)} />
                    <Tick a={pa} b={pb} o={ease(f, s(0, 0.08 + i * 0.05), 6)} color={GRN} />
                    <circle cx={pa[0]} cy={pa[1]} r={12} fill={C.card} stroke={VIO} strokeWidth={5} opacity={arcs} />
                  </g>
                );
              })}
            </>
          )}
        </Fig>
      </Stage>
      <QCard x={700} y={130} w={1150} size={40} start={-30} />
      <ChoiceRow x={700} y={370} w={1150} start={-30} size={56} />
      <Chip x={700} y={700} start={s(0, 0.25)} color={GRN} size={52}>
        8 equal sides
      </Chip>
      <Chip x={1180} y={700} start={s(0, 0.6)} color={VIO} size={52}>
        8 equal corners
      </Chip>
      <Chip x={290} y={410} start={s(1, 0.5)} color={OK} solid size={52}>
        Area = ?
      </Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig ox={90} top={190} k={40} ten={1} tenY={44} />
    </Stage>
    <QCard x={560} y={130} w={780} size={40} start={-30} />
    <ChoiceRow x={560} y={420} w={780} start={-30} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={480} tick={TICK} />
  </>
);

// ---- big corner triangle (zoomed BL corner) ----
const BR_: Pt = [180, 690]; // right angle
const BE: Pt = [560, 690]; // end of the bottom leg
const BU: Pt = [180, 310]; // end of the left leg
const BigTri: React.FC<{ o: number; ang?: number[]; ticks?: number; xl?: number; hyp?: number }> = ({ o, ang = [0, 0, 0], ticks = 0, xl = 0, hyp = 0 }) => (
  <g opacity={o}>
    <Pg pts={[BR_, BE, BU]} fill={VIO} fo={0.2} stroke={VIO} w={8} />
    <Pg pts={[BR_, [BR_[0] + 44, BR_[1]], [BR_[0] + 44, BR_[1] - 44], [BR_[0], BR_[1] - 44]]} stroke={C.ink} w={5} o={ang[2]} />
    <Lbl p={[BR_[0] + 120, BR_[1] - 70]} text="90°" size={52} color={C.ink} o={ang[2]} />
    <Lbl p={[BE[0] - 105, BE[1] - 40]} text="45°" size={52} color={VIO} o={ang[0]} />
    <Lbl p={[BU[0] + 70, BU[1] + 125]} text="45°" size={52} color={VIO} o={ang[1]} />
    <Tick a={BR_} b={BE} o={ticks} color={VIO} />
    <Tick a={BR_} b={BU} o={ticks} color={VIO} />
    <Lbl p={[(BR_[0] + BE[0]) / 2, BR_[1] + 50]} text="x" color={VIO} size={60} o={xl} />
    <Lbl p={[BR_[0] - 52, (BR_[1] + BU[1]) / 2]} text="x" color={VIO} size={60} o={xl} />
    <Lbl p={[(BE[0] + BU[0]) / 2 + 80, (BE[1] + BU[1]) / 2 - 62]} text="x√2" color={GRN} size={60} o={hyp} />
  </g>
);

const Sol1Angles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const fig = ease(f, 0, 12) * fadeTo(f, s(3, 0.0), 0, 12);
  const tri = ease(f, s(3, 0.0) + 4, 12);
  const dg = [0, 1, 2, 3, 4].map((j) => ease(f, s(0, 0.2 + j * 0.12), 8));
  const nums = [0, 1, 2, 3, 4, 5].map((j) => ease(f, s(0, 0.25 + j * 0.12), 8));
  const oct = octVerts(10, X0);
  const a135 = ease(f, s(2, 0.2), 10);
  const a45 = ease(f, s(2, 0.65), 10);
  const bl = ease(f, s(2, 0.55), 12);
  return (
    <>
      <Stage>
        <g opacity={fig}>
          <Fig ox={F.ox} top={F.top} k={F.k} triO={bl * fadeTo(f, s(2, 0.99), 1, 1)} triOn={[0]} ghost={0} sqO={0.25} ten={0}>
            {(P) => {
              const v0 = P(oct[0]);
              const cent = (a: Pt, b: Pt, c: Pt): Pt => P([(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]);
              return (
                <>
                  {[2, 3, 4, 5, 6].map((j, n) => {
                    const q = P(oct[j]);
                    return <Seg key={j} a={v0} b={q} color={VIO} w={6} o={dg[n]} />;
                  })}
                  {[0, 1, 2, 3, 4, 5].map((n) => {
                    const c = cent(oct[0], oct[n + 1], oct[(n + 2) % 8]);
                    return <Lbl key={n} p={n === 0 ? [c[0] + 8, c[1] - 14] : c} text={String(n + 1)} color={C.ink} size={48} o={nums[n]} />;
                  })}
                  <Lbl p={[v0[0] + 100, v0[1] - 38]} text="135°" color={GRN} size={48} o={a135} />
                  <Lbl p={[v0[0] - 62, v0[1] + 52]} text="45°" color={VIO} size={48} o={a45} />
                </>
              );
            }}
          </Fig>
        </g>
        <BigTri o={tri} ang={[ease(f, s(3, 0.12), 10), ease(f, s(3, 0.3), 10), ease(f, s(3, 0.3), 10) * 0 + ease(f, s(3, 0.3), 10)]} ticks={ease(f, s(3, 0.55), 10)} xl={ease(f, s(3, 0.7), 10)} />
      </Stage>
      <Eq x={960} y={250} start={s(1, 0.5)} tex={'6 \\times 180^\\circ = 1080^\\circ'} end={s(2, 0.0)} />
      <Eq x={960} y={170} start={s(2, 0.2)} tex={'1080^\\circ \\div 8 = 135^\\circ'} end={s(3, 0.0)} />
      <Eq x={960} y={290} start={s(2, 0.62)} tex={'180^\\circ - 135^\\circ = 45^\\circ'} end={s(3, 0.0)} />
    </>
  );
};

const Sol1Side: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const tri = ease(f, 0, 10) * fadeTo(f, s(1, 0.0), 0, 12);
  const fig = ease(f, s(1, 0.0), 14);
  const seg = [ease(f, s(1, 0.25), 10), ease(f, s(1, 0.4), 10), ease(f, s(1, 0.5), 10)];
  return (
    <>
      <Stage>
        <BigTri o={tri} ang={[1, 1, 1]} ticks={1} xl={1} hyp={ease(f, s(0, 0.6), 10)} />
        <g opacity={fig}>
          <Fig ox={F.ox} top={F.top} k={F.k} ghost={0}>
            {(P) => (
              <>
                <BottomSegs P={P} labels={['x', 'x√2', 'x']} o={seg} />
                <Lbl p={P([5, 0]).map((v, i) => (i === 1 ? v + 106 : v)) as Pt} text="10" size={52} o={ease(f, s(1, 0.6), 10)} />
              </>
            )}
          </Fig>
        </g>
      </Stage>
      <Eq x={960} y={170} start={s(0, 0.15)} tex={'x^2 + x^2 = 2x^2'} end={s(1, 0.0)} />
      <Eq x={960} y={270} start={s(0, 0.62)} tex={'\\text{slanted side} = x\\sqrt2'} end={s(1, 0.0)} />
      <Eq x={960} y={170} start={s(1, 0.72)} tex={'2x + x\\sqrt2 = 10'} />
      <Eq x={960} y={270} start={s(2, 0.0)} tex={'x(2 + \\sqrt2) = 10'} end={s(3, 0.0)} />
      <Eq x={960} y={370} start={s(2, 0.4)} tex={'x = \\dfrac{10}{2 + \\sqrt2}'} end={s(4, 0.0)} />
      <Eq x={960} y={540} start={s(3, 0.25)} tex={'x = \\dfrac{10(2 - \\sqrt2)}{(2 + \\sqrt2)(2 - \\sqrt2)}'} size={52} end={s(4, 0.0)} />
      <Eq x={960} y={705} start={s(3, 0.6)} tex={'(2 + \\sqrt2)(2 - \\sqrt2) = 4 - 2 = 2'} size={52} end={s(4, 0.0)} />
      <Eq x={960} y={330} start={s(4, 0.15)} tex={'x = \\dfrac{20 - 10\\sqrt2}{2} = 10 - 5\\sqrt2'} />
      <Eq x={960} y={500} start={s(4, 0.55)} tex={'x = 10 - 5\\sqrt2'} box={VIO} />
    </>
  );
};

const Sol1Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const mir = ease(f, s(0, 0.2), 14);
  const pulse = (a: number) => Math.sin(Math.PI * cv((f - a) / 24, 0, 1));
  const p0 = pulse(s(0, 0.55));
  const glow = ease(f, s(4, 0.3), 14);
  const showCorner = s(1, 0.0);
  const mid = (c: string) => `\\textcolor{${c}}{- 2\\cdot 10\\cdot 5\\sqrt2}`;
  const hl = f >= s(2, 0.08);
  return (
    <>
      <Stage>
        <Fig ox={F.ox} top={F.top} k={F.k} triO={1} glow={glow} ghost={0}>
          {(P) => {
            const q = (u: Pt) => P(u);
            return (
              <>
                {/* mirror copy completing the x-by-x square on the BL corner */}
                <Pg pts={[q([X0, 0]), q([X0, X0]), q([0, X0])]} fill={VIO} fo={0.12} stroke={VIO} w={6} o={mir * fadeTo(f, showCorner, 0, 10)} dash="10 10" />
                {[0, 1, 2, 3].map((i) => (
                  <Pg key={i} pts={cornerTris(10, X0)[i].map(q)} stroke={VIO} w={14} o={p0 * 0.9} />
                ))}
                <Lbl p={q([X0 * 0.3, X0 * 0.3 + 0.0])} text="" o={0} />
              </>
            );
          }}
        </Fig>
      </Stage>
      <Eq x={900} y={170} start={s(0, 0.3)} tex={'\\dfrac{x^2}{2}'} end={s(1, 0.0)} />
      <Eq x={900} y={340} start={s(0, 0.6)} tex={'4 \\times \\dfrac{x^2}{2} = 2x^2'} end={s(1, 0.0)} />
      <Eq x={900} y={150} start={s(1, 0.0)} tex={'(a - b)^2 = a^2 - 2ab + b^2'} size={50} color={MUTED} end={s(3, 0.0)} />
      <Eq x={900} y={240} start={s(1, 0.12)} tex={'x^2 = (10 - 5\\sqrt2)^2'} end={s(3, 0.0)} />
      <Eq x={900} y={340} start={s(1, 0.2)} tex={hl ? `= 10^2 \\;${mid('#ef4343')}\\; + (5\\sqrt2)^2` : '= 10^2 - 2\\cdot 10\\cdot 5\\sqrt2 + (5\\sqrt2)^2'} end={s(3, 0.0)} />
      <Eq x={900} y={450} start={s(1, 0.4)} tex={'10^2 = 100'} end={s(3, 0.0)} />
      <Eq x={900} y={540} start={s(1, 0.65)} tex={'(5\\sqrt2)^2 = 25 \\times 2 = 50'} end={s(3, 0.0)} />
      <Eq x={900} y={650} start={s(2, 0.3)} tex={'2\\cdot 10\\cdot 5\\sqrt2 = 100\\sqrt2'} color={RED} end={s(3, 0.0)} />
      <Eq x={900} y={170} start={s(3, 0.15)} tex={'x^2 = 150 - 100\\sqrt2'} />
      <Eq x={900} y={290} start={s(3, 0.55)} tex={'2x^2 = 300 - 200\\sqrt2'} />
      <Chip x={1560} y={296} start={s(3, 0.62)} color={VIO} size={44} pad={22}>
        cut away
      </Chip>
      <Eq x={900} y={440} start={s(4, 0.1)} tex={'100 - (300 - 200\\sqrt2)'} />
      <Eq x={900} y={540} start={s(4, 0.4)} tex={'= 200\\sqrt2 - 200'} />
      <Win from={s(4, 1.0) - 6}>
        <Stage>
          <Confetti x={1130} y={730} start={s(4, 1.0) - 6} seed={11} />
        </Stage>
      </Win>
      <AnswerPill x={900} y={680} start={s(4, 1.0) - 6} tex={'200\\sqrt2 - 200'} letter="E" />
    </>
  );
};

const Sol1Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const yes = ease(f, s(1, 0.75), 10);
  const bar = ease(f, s(1, 0.45), 30);
  const bx = 960;
  const bw = 800;
  return (
    <>
      <Stage>
        <Fig ox={F.ox} top={F.top} k={F.k} ghost={0} />
        <rect x={bx} y={700} width={bw} height={50} rx={14} fill={C.card} stroke={C.line} strokeWidth={4} />
        <rect x={bx} y={700} width={bw * 0.8284 * bar} height={50} rx={14} fill={GRN} opacity={0.85} />
        <Seg a={[bx + bw * 0.8, 680]} b={[bx + bw * 0.8, 770]} color={C.ink} w={7} o={bar} />
        <Lbl p={[bx + bw * 0.8, 650]} text="80" size={48} o={bar} />
      </Stage>
      <div style={{ position: 'absolute', left: 960, top: 540, opacity: 1 }}>
        <div style={{ ...fadeUp(f, 0), background: yes > 0.5 ? OK : C.card, color: yes > 0.5 ? '#fff' : GRN, border: `6px solid ${yes > 0.5 ? OK : GRN}`, borderRadius: 999, padding: '4px 44px', fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap', display: 'inline-block' }}>
          {yes > 0.5 ? '> 80%' : '80%?'}
        </div>
      </div>
      <Eq x={960} y={150} start={s(0, 0.25)} tex={'1.4^2 = 1.96 < 2'} />
      <Eq x={960} y={240} start={s(0, 0.7)} tex={'\\sqrt2 > 1.4'} />
      <Eq x={960} y={330} start={s(1, 0.1)} tex={'200\\sqrt2 > 280'} />
      <Eq x={960} y={420} start={s(1, 0.3)} tex={'200\\sqrt2 - 200 > 80'} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const sl = ease(f, s(0, 0.3), s(1, 0.4) - s(0, 0.3));
  const tl = ease(f, s(1, 0.65), 10);
  const diag = ease(f, s(3, 0.1), 10);
  const bot = [ease(f, s(4, 0.45), 10), ease(f, s(4, 0.55), 10), ease(f, s(4, 0.65), 10)];
  return (
    <>
      <Stage>
        <Fig ox={F.ox} top={F.top} k={F.k} slide={sl}>
          {(P) => {
            const a = P([5 - X0, 5]);
            const b = P([5 + X0, 5]);
            const mid = P([5, 5]);
            const m1 = P([5 + X0 / 2, 5 + X0 / 2]);
            return (
              <>
                <Lbl p={[m1[0] + 52, m1[1] - 42]} text="t" color={GRN} size={64} o={tl} />
                <Seg a={a} b={b} color={RED} w={10} o={diag} />
                <Lbl p={[(a[0] + mid[0]) / 2, a[1] + 42]} text="x" color={VIO} size={52} o={diag} />
                <Lbl p={[(mid[0] + b[0]) / 2, a[1] + 42]} text="x" color={VIO} size={52} o={diag} />
                <BottomSegs P={P} labels={['x', 't', 'x']} o={bot} />
                <Lbl p={P([5, 0]).map((v, i) => (i === 1 ? v + 106 : v)) as Pt} text="10" size={52} o={bot[2]} />
              </>
            );
          }}
        </Fig>
      </Stage>
      <Eq x={960} y={170} start={s(2, 0.3)} tex={'\\text{cut-off area} = t^2'} end={s(5, 0.0)} />
      <Eq x={960} y={260} start={s(3, 0.15)} tex={'\\text{diagonal} = 2x'} end={s(5, 0.0)} />
      <Eq x={960} y={350} start={s(3, 0.5)} tex={'\\text{diagonal} = \\text{side} \\times \\sqrt2'} end={s(5, 0.0)} />
      <Eq x={960} y={460} start={s(4, 0.15)} tex={'2x = t\\sqrt2'} end={s(5, 0.0)} />
      <Eq x={960} y={550} start={s(4, 0.7)} tex={'t + t\\sqrt2 = 10'} end={s(5, 0.0)} />
      <Eq x={960} y={190} start={s(5, 0.15)} tex={'t = \\dfrac{10}{1 + \\sqrt2}'} end={s(7, 0.0)} />
      <Eq x={960} y={390} start={s(5, 0.6)} tex={'t = \\dfrac{10(\\sqrt2 - 1)}{(1 + \\sqrt2)(\\sqrt2 - 1)}'} size={52} end={s(7, 0.0)} />
      <Eq x={960} y={570} start={s(6, 0.1)} tex={'(1 + \\sqrt2)(\\sqrt2 - 1) = 2 - 1 = 1'} size={52} end={s(7, 0.0)} />
      <Eq x={960} y={670} start={s(6, 0.55)} tex={'t = 10\\sqrt2 - 10'} box={GRN} end={s(7, 0.0)} />
      <Eq x={960} y={170} start={s(7, 0.1)} tex={'t = 10(\\sqrt2 - 1)'} />
      <Eq x={960} y={270} start={s(7, 0.45)} tex={'(\\sqrt2 - 1)^2 = 2 - 2\\sqrt2 + 1'} />
      <Eq x={960} y={365} start={s(7, 0.75)} tex={'= 3 - 2\\sqrt2'} />
      <Eq x={960} y={480} start={s(8, 0.1)} tex={'t^2 = 10^2(3 - 2\\sqrt2)'} />
      <Eq x={960} y={570} start={s(8, 0.4)} tex={'= 100(3 - 2\\sqrt2) = 300 - 200\\sqrt2'} size={52} />
      <div style={{ position: 'absolute', left: 960, top: 700, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, s(8, 0.75), 10) }}>
        <svg width={64} height={64} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={OK} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Tex tex={'2x^2 = 300 - 200\\sqrt2'} size={52} color={MUTED} />
      </div>
      <Win from={s(9, 0.0)}>
        <div style={{ position: 'absolute', inset: 0, background: C.bg }} />
        <div style={{ position: 'absolute', left: 100, top: 230, width: 1720, background: C.card, border: `6px solid ${GRN}`, borderRadius: 34, padding: '34px 50px', textAlign: 'center', fontSize: 62, fontWeight: 900, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          Regular octagon in a square
          <br />
          <span style={{ color: GRN }}>→</span> the 4 corners make one square
        </div>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {[0, 1, 2, 3].map((i) => (
            <Pg key={i} pts={[[560 + i * 110, 600], [640 + i * 110, 600], [560 + i * 110, 680]]} fill={VIO} fo={0.4} stroke={VIO} w={6} />
          ))}
          <Seg a={[1040, 640]} b={[1180, 640]} color={C.ink} w={8} />
          <polygon points="1180,620 1220,640 1180,660" fill={C.ink} />
          <Pg pts={[[1400, 570], [1480, 640], [1400, 710], [1320, 640]]} fill={VIO} fo={0.4} stroke={VIO} w={8} />
        </svg>
      </Win>
    </>
  );
};

// ---- traps ----
const MF = { ox: 120, top: 260, k: 36 };
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const ph = f < s(3, 0) ? 0 : f < s(5, 0) ? 1 : f < s(6, 0) ? 2 : 3;
  const aO = ease(f, 0, 10) * fadeTo(f, s(3, 0), 0, 10);
  const bO = ease(f, s(3, 0), 10) * fadeTo(f, s(5, 0), 0, 10);
  const letter = ['A', 'B', 'C', 'D'][ph];
  const line80 = ease(f, s(6, 0.62), 12);
  return (
    <>
      <Chip x={120} y={150} start={0} color={RED} solid size={64} pad={36} key={letter}>
        {letter}
      </Chip>
      <Stage>
        {/* trap A: only the middle band */}
        <g opacity={aO}>
          <Fig ox={MF.ox} top={MF.top} k={MF.k} ghost={0}>
            {(P) => (
              <>
                <Pg pts={[P([0, X0]), P([10, X0]), P([10, 10 - X0]), P([0, 10 - X0])]} fill={RED} fo={0.4} stroke={RED} w={5} />
              </>
            )}
          </Fig>
        </g>
        {/* trap B: four whole x-by-x squares */}
        <g opacity={bO}>
          <Fig ox={MF.ox} top={MF.top} k={MF.k} ghost={0}>
            {(P) => (
              <>
                {[[0, 0], [10 - X0, 0], [10 - X0, 10 - X0], [0, 10 - X0]].map((o, i) => (
                  <g key={i}>
                    <Pg pts={[P(o as Pt), P([o[0] + X0, o[1]]), P([o[0] + X0, o[1] + X0]), P([o[0], o[1] + X0])]} fill={RED} fo={0.22} stroke={RED} w={5} />
                    <Pg pts={cornerTris(10, X0)[i].map((u) => P([u[0], u[1]])) as Pt[]} fill={VIO} fo={0.25} />
                  </g>
                ))}
              </>
            )}
          </Fig>
        </g>
      </Stage>
      {/* A rows */}
      <Eq x={640} y={170} start={s(0, 0.7)} tex={'10 \\times t = 100\\sqrt2 - 100'} end={s(3, 0.0)} />
      <Eq x={640} y={270} start={s(1, 0.25)} tex={'1.4 < \\sqrt2 < 1.5'} end={s(3, 0.0)} />
      <Eq x={640} y={360} start={s(1, 0.6)} tex={'1.5^2 = 2.25'} end={s(3, 0.0)} />
      <Eq x={640} y={470} start={s(2, 0.3)} tex={'100\\sqrt2 - 100 < 150 - 100 = 50'} size={52} end={s(3, 0.0)} />
      <Chip x={640} y={600} start={s(2, 0.7)} color={RED} size={52} end={s(3, 0.0)}>
        less than half
      </Chip>
      {/* B rows */}
      <Eq x={640} y={170} start={s(3, 0.5)} tex={'100 - 4x^2'} end={s(5, 0.0)} />
      <Eq x={640} y={290} start={s(4, 0.1)} tex={'4x^2 = 600 - 400\\sqrt2'} end={s(5, 0.0)} />
      <Chip x={1300} y={296} start={s(4, 0.2)} color={VIO} size={44} pad={22} end={s(5, 0.0)}>
        cut away
      </Chip>
      <Eq x={640} y={400} start={s(4, 0.55)} tex={'100 - (600 - 400\\sqrt2) = 400\\sqrt2 - 500'} size={52} end={s(5, 0.0)} />
      {/* C rows */}
      <Eq x={640} y={200} start={s(5, 0.15)} tex={'20\\sqrt2 < 30'} end={s(6, 0.0)} />
      <Eq x={640} y={310} start={s(5, 0.5)} tex={'50 + 20\\sqrt2 < 80'} end={s(6, 0.0)} />
      {/* D rows */}
      <Eq x={640} y={170} start={s(6, 0.1)} tex={'50\\sqrt2 > 70'} />
      <Eq x={640} y={280} start={s(6, 0.35)} tex={'150 - 50\\sqrt2 < 80'} />
      <div style={{ position: 'absolute', inset: 0, opacity: line80 }}>
        <div style={{ position: 'absolute', left: 640, top: 560, width: 1100, height: 8, background: C.ink, borderRadius: 4 }} />
        <div style={{ position: 'absolute', left: 1760, top: 535, fontSize: 56, fontWeight: 900 }}>80</div>
        <div style={{ position: 'absolute', left: 640, top: 440, fontSize: 48, fontWeight: 800, color: OK, border: `5px solid ${OK}`, borderRadius: 18, padding: '4px 20px', background: C.card }}>
          E: <Tex tex={'> 80'} size={52} />
        </div>
        <div style={{ position: 'absolute', left: 640, top: 600, fontSize: 48, fontWeight: 800, color: RED, border: `5px solid ${RED}`, borderRadius: 18, padding: '4px 20px', background: C.card }}>C</div>
        <div style={{ position: 'absolute', left: 780, top: 600, fontSize: 48, fontWeight: 800, color: RED, border: `5px solid ${RED}`, borderRadius: 18, padding: '4px 20px', background: C.card }}>D</div>
      </div>
    </>
  );
};

// ---- variant ----
const SV = 2 + 2 * R2;
const VK = 560 / SV;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig ox={110} top={150} k={VK * 0.9} S={SV} X={R2} triO={0} ghost={0} sqDash octFill={0.2}>
          {(P) => (
            <>
              <Lbl p={P([SV / 2, 0]).map((v, i) => (i === 1 ? v + 50 : v)) as Pt} text="2" color={GRN} size={64} o={ease(f, 12, 10)} />
              <Seg a={[P([R2, 0])[0], P([0, 0])[1] + 14]} b={[P([SV - R2, 0])[0], P([0, 0])[1] + 14]} color={GRN} w={12} o={ease(f, 12, 10)} />
            </>
          )}
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 780, top: 220, width: 1040, background: C.card, borderRadius: 30, padding: '30px 44px', fontSize: 58, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        A regular octagon has sides of length 2. It was cut from a square, the same way. What is its area?
      </div>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig ox={100} top={200} k={VK * 0.72} S={SV} X={R2} triO={0} ghost={0} sqDash>
          {(P) => <Lbl p={P([SV / 2, 0]).map((v, i) => (i === 1 ? v + 46 : v)) as Pt} text="2" color={GRN} size={56} o={1} />}
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 580, top: 190, width: 760, background: C.card, borderRadius: 30, padding: '26px 40px', fontSize: 50, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, -30) }}>
        A regular octagon has sides of length 2. It was cut from a square, the same way. What is its area?
      </div>
      <Countdown scene={scene} seconds={5} x={1600} y={480} tick={TICK} />
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const sl = ease(f, s(3, 0.05), 40);
  const hypo = ease(f, 6, 12) * fadeTo(f, s(1, 0.0), 0.0, 12);
  const xl = ease(f, s(0, 0.55), 10);
  const bot = [ease(f, s(1, 0.25), 10), ease(f, s(1, 0.4), 10), ease(f, s(1, 0.55), 10)];
  const endF = s(3, 1.0) - 6;
  return (
    <>
      <Stage>
        <Fig ox={150} top={170} k={VK} S={SV} X={R2} slide={sl} ghost={1}>
          {(P) => (
            <>
              <Lbl p={P([R2 / 2 + 0.55, R2 / 2 + 0.55])} text="2" color={GRN} size={64} o={hypo} />
              <BottomSegs P={P} S={SV} X={R2} labels={['√2', '2', '√2']} o={bot} />
              <Lbl p={P([R2 / 2, 0]).map((v, i) => (i === 1 ? v - 40 : v)) as Pt} text="" o={0} />
              <Lbl p={[P([0, R2 / 2])[0] - 62, P([0, R2 / 2])[1]]} text={xl > 0.5 ? '√2' : 'x'} color={VIO} size={52} o={ease(f, 10, 10) * fadeTo(f, s(1, 0.9), 0, 8)} />
            </>
          )}
        </Fig>
      </Stage>
      <Eq x={960} y={150} start={s(0, 0.3)} tex={'x\\sqrt2 = 2 \\;\\Rightarrow\\; x = \\sqrt2'} end={s(3, 0.0)} />
      <Eq x={960} y={240} start={s(0, 0.8)} tex={'\\sqrt2 \\times \\sqrt2 = 2'} size={48} color={MUTED} end={s(3, 0.0)} />
      <Eq x={960} y={340} start={s(1, 0.45)} tex={'\\sqrt2 + 2 + \\sqrt2 = 2 + 2\\sqrt2'} end={s(3, 0.0)} />
      <Eq x={960} y={450} start={s(2, 0.1)} tex={'(2 + 2\\sqrt2)^2'} end={s(3, 0.0)} />
      <Eq x={960} y={535} start={s(2, 0.3)} tex={'= 2^2 + 2\\cdot 2\\cdot 2\\sqrt2 + (2\\sqrt2)^2'} size={52} end={s(3, 0.0)} />
      <Eq x={960} y={625} start={s(2, 0.55)} tex={'= 4 + 8\\sqrt2 + 8 = 12 + 8\\sqrt2'} size={52} end={s(3, 0.0)} />
      <Eq x={960} y={715} start={s(2, 0.7)} tex={'(2\\sqrt2)^2 = 4 \\times 2 = 8'} size={48} color={MUTED} end={s(3, 0.0)} />
      <Eq x={960} y={170} start={s(3, 0.25)} tex={'2^2 = 4'} />
      <Eq x={960} y={290} start={s(3, 0.6)} tex={'12 + 8\\sqrt2 - 4 = 8 + 8\\sqrt2'} />
      <Win from={endF}>
        <Stage>
          <Confetti x={1130} y={620} start={endF} seed={7} />
        </Stage>
      </Win>
      <AnswerPill x={960} y={460} start={endF} tex={'8 + 8\\sqrt2'} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const o = ease(f, s(0, 0.2), 12);
  const sl = ease(f, s(1, 0.5), 30);
  const dim = fadeTo(f, s(2, 0.0), 0, 10);
  return (
    <>
    <div style={{ position: 'absolute', inset: 0, opacity: dim }}>
      <Stage>
        <Fig ox={F.ox} top={F.top} k={F.k} slide={sl} ghost={1}>
          {(P) => <BottomSegs P={P} labels={['leg', 'side', 'leg']} o={[o, o, o]} size={44} />}
        </Fig>
      </Stage>
      <Eq x={900} y={200} start={s(0, 0.5)} tex={'\\text{leg} + \\text{side} + \\text{leg} = \\text{square side}'} size={52} />
      <Eq x={900} y={400} start={s(1, 0.1)} tex={'\\text{leg} = \\dfrac{\\text{side}}{\\sqrt2}'} />
      <Chip x={900} y={610} start={s(1, 0.55)} color={VIO} size={52}>
        4 corners → 1 square
      </Chip>
    </div>
    <SignOff start={at(scene, 2, 0.1)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-angles': Sol1Angles,
  'sol1-side': Sol1Side,
  'sol1-area': Sol1Area,
  'sol1-guess': Sol1Guess,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the square, its green octagon and the four corners popped out. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['80%', <span key="l" style={{ color: VIO }}>Left?</span>]}>
    <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
      <Fig ox={60} top={60} k={52} lift={1.2} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
