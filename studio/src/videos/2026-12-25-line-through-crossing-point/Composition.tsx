import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark } from '../../lib/grid';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import {
  AMBER, AnsChip, Arc, Arrow2, Chip, ChoiceRow, Dot, Fig, geo, GRAY, GREEN, INK, INSET, Lbl, lerp, MAIN, NEVER, OK, Poly, PURP, PX, R, RED,
  RightMark, Ring, Rings, Seg, SLUG, Tag, TICK, Ticks, VAR, pulse, type G, type V,
} from './parts';

export { SLUG };

const TH = 25; // the tilt pose
const kf = (f: number, xs: number[], ys: number[]) => interpolate(f, xs, ys, { ...clamp, easing: Easing.inOut(Easing.sin) });

/** Fades the figure out and in around a jump cut at frame `at`. */
const Dip: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  const dip = ease(f, a - 5, 5) * (1 - ease(f, a, 5));
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - dip }}>{children}</div>;
};

/** Perpendicular from center k to its chord, with right angle, midpoint and equal ticks (1 tick on the first chord, 2 on the second). */
const Perp: React.FC<{ g: G; k: 1 | 2; p?: number; op?: number; mark?: number; ticks?: number; color?: string }> = ({ g, k, p = 1, op = 1, mark = 1, ticks = 1, color }) => {
  const O = k === 1 ? g.O1 : g.O2, M = k === 1 ? g.M : g.N, E = k === 1 ? g.P : g.Q;
  const col = color ?? (k === 1 ? PURP : INK);
  return (
    <g>
      <Seg a={O} b={M} p={p} color={col} w={6} op={op} />
      <Dot p={O} r={9} color={col} op={op * Math.min(1, p * 3)} />
      <RightMark at={M} to1={O} to2={g.A} op={op * mark * (p >= 1 ? 1 : 0)} size={26} />
      <Dot p={M} r={10} color={col} op={op * (p >= 1 ? 1 : 0)} />
      <Ticks a={M} b={g.A} n={k} color={col} op={ticks * op} />
      <Ticks a={M} b={E} n={k} color={col} op={ticks * op} />
    </g>
  );
};

// ---------- intro ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const th = kf(f, [l(1, 0.05), l(1, 0.5), l(1, 0.95)], [TH, 40, TH]);
  return (
    <>
      <Fig th={th} L={{ rug: 1, ribbon: 1, line: 0, labA: 0, labP: 0, labQ: 0 }}
        svg={(g) => <Rings at={g.A} from={4} />} />
      <Chip y={380} start={l(1, 0.3)} color={GREEN} size={96}>How long?</Chip>
    </>
  );
};

// ---------- question ----------

const PROMPT = 'Two circles with radii 7 and 9 have centers 10 apart, so they cross at two points. Let A be one of these points. A line through A meets the first circle again at P and the second circle again at Q. What is the greatest possible length of PQ?';

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const hi = pulse(f, l(3, 0.05), l(3, 0.95));
  return (
    <>
      <Fig th={TH}
        L={{ rad: ease(f, l(0, 0.25), 20), cen: ease(f, l(0, 0.6), 16), ten: '10', labA: ease(f, l(1, 0.15), 8), segP: ease(f, l(2, 0.25), 18), segQ: ease(f, l(2, 0.55), 18), labP: ease(f, l(2, 0.45), 8), labQ: ease(f, l(2, 0.8), 8) }}
        under={(gg) => <Seg a={gg.P} b={gg.Q} color={AMBER} w={26} op={0.55 * hi} />}
        svg={(gg) => (
          <>
            <Ring at={gg.A} start={l(0, 0.9)} />
            <Ring at={gg.B} start={l(0, 0.9)} />
            <Ring at={gg.A} start={l(1, 0.1)} />
          </>
        )} />
      <div style={{ position: 'absolute', left: PX - 20, top: 100, width: 840, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 30px', fontSize: 38, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 24px rgba(30,40,80,0.07)' }}>{PROMPT}</div>
      <Chip y={540} start={l(3, 0.4)} color={AMBER} bg="rgba(245,158,11,0.16)" size={56}>PQ = ?</Chip>
      <ChoiceRow y={690} start={l(4, 0)} lit={[l(4, 0.17), l(4, 0.35), l(4, 0.52), l(4, 0.68), l(4, 0.86)]} />
    </>
  );
};

// ---------- asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const a = l(0, 0.1), b = l(1, 0.95);
  const th = kf(f, [a, a + (b - a) * 0.33, a + (b - a) * 0.66, b], [TH, 42, 8, TH]);
  const hi = ease(f, l(1, 0), 10);
  const pin = ease(f, l(0, 0.05), 10);
  return (
    <>
      <Fig th={th} L={{ cen: 1, ten: '10' }}
        under={(g) => <Seg a={g.P} b={g.Q} color={AMBER} w={26} op={0.55 * hi} />}
        svg={(g) => (
          <>
            <circle cx={g.A[0]} cy={g.A[1]} r={28} fill="none" stroke={INK} strokeWidth={6} opacity={pin} />
            <Ring at={g.A} start={l(0, 0.05)} />
          </>
        )} />
      <Tag y={200} start={l(0, 0.1)} size={52}>The circles stay put.</Tag>
      <Tag y={290} start={l(0, 0.45)} size={52} color={PURP}>Only the line turns.</Tag>
      <Chip y={470} start={l(1, 0.3)} color={AMBER} bg="rgba(245,158,11,0.16)" size={56}>longest PQ = ?</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig th={TH} L={{ cen: 1, ten: '10', rad: 1 }} under={(g) => <Seg a={g.P} b={g.Q} color={AMBER} w={26} op={0.55} />} />
    <Chip y={105} start={0} color={AMBER} bg="rgba(245,158,11,0.16)" size={46}>longest PQ = ?</Chip>
    <Countdown scene={scene} seconds={5} x={1420} y={440} tick={TICK} />
    <ChoiceRow y={690} start={0} size={44} />
  </>
);

// ---------- solution 1 ----------

const Mid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const dim2 = 1 - 0.75 * ease(f, l(0, 0.6), 20) * (1 - ease(f, l(4, 0), 16));
  const c1 = 1 - 0.4 * ease(f, l(4, 0.05), 16);
  const rd = ease(f, l(3, 0.05), 14) * (1 - ease(f, l(4, 0.15), 14));
  const g = geo(MAIN, TH);
  // fold: triangle O1-M-A turns over the perpendicular onto O1-M-P
  const s = ease(f, l(3, 0.55), 30);
  const ax: V = [g.M[0] - g.O1[0], g.M[1] - g.O1[1]];
  const al = Math.hypot(ax[0], ax[1]);
  const u: V = [ax[0] / al, ax[1] / al];
  const v: V = [-u[1], u[0]];
  const w: V = [g.A[0] - g.O1[0], g.A[1] - g.O1[1]];
  const par = w[0] * u[0] + w[1] * u[1], perp = w[0] * v[0] + w[1] * v[1];
  const At: V = [g.O1[0] + par * u[0] + perp * Math.cos(Math.PI * s) * v[0], g.O1[1] + par * u[1] + perp * Math.cos(Math.PI * s) * v[1]];
  const tarr = (O: V, Pt: V, R: number): V => { const d: V = [Pt[0] - O[0], Pt[1] - O[1]]; return [-d[1] / R, d[0] / R]; };
  const mv = pulse(f, l(0, 0.1), l(0, 0.7));
  return (
    <>
      <Fig th={TH} L={{ cen: 1, ten: '10', c2: dim2, f2: dim2, c1, f1: c1 }}
        under={(gg) => (
          <>
            <Seg a={gg.A} b={gg.P} p={ease(f, l(1, 0.1), 14)} color={PURP} w={16} op={0.9} />
            <Seg a={gg.A} b={gg.Q} p={ease(f, l(4, 0.2), 14)} color={INK} w={16} op={0.9} />
          </>
        )}
        svg={(gg) => (
          <>
            <Arrow2 at={gg.P} u={tarr(gg.O1, gg.P, gg.R1)} op={mv} color={AMBER} />
            <Arrow2 at={gg.Q} u={tarr(gg.O2, gg.Q, gg.R2)} op={mv} color={AMBER} />
            <Ring at={gg.P} start={l(0, 0.1)} /><Ring at={gg.Q} start={l(0, 0.1)} />
            <Ring at={gg.A} start={l(1, 0.3)} /><Ring at={gg.P} start={l(1, 0.3)} />
            <Perp g={gg} k={1} p={ease(f, l(2, 0.15), 18)} mark={ease(f, l(2, 0.55), 8)} ticks={ease(f, l(2, 0.7), 10)} />
            <Seg a={gg.O1} b={gg.P} color={PURP} w={5} op={rd} p={rd} />
            <Seg a={gg.O1} b={gg.A} color={PURP} w={5} op={rd} p={rd} />
            <Poly pts={[gg.O1, gg.M, At]} fill="rgba(245,158,11,0.30)" op={ease(f, l(3, 0.4), 10) * (1 - ease(f, l(4, 0.15), 14))} />
            <Poly pts={[gg.O1, gg.A, gg.P]} fill="rgba(123,97,255,0.12)" op={ease(f, l(3, 0.2), 14) * (1 - ease(f, l(4, 0.15), 14))} />
            <Perp g={gg} k={2} p={ease(f, l(4, 0.3), 18)} mark={ease(f, l(4, 0.6), 8)} ticks={ease(f, l(4, 0.7), 10)} />
          </>
        )}
        html={(gg) => (
          <>
            <Lbl x={(gg.O1[0] + gg.P[0]) / 2 - 26} y={(gg.O1[1] + gg.P[1]) / 2 - 26} tex="7" op={rd} color={PURP} size={48} />
            <Lbl x={(gg.O1[0] + gg.A[0]) / 2 + 30} y={(gg.O1[1] + gg.A[1]) / 2 - 8} tex="7" op={rd} color={PURP} size={48} />
          </>
        )} />
      <Tag y={150} start={l(1, 0.2)} end={l(2, 0)} size={50} color={PURP}>chord AP</Tag>
      <Tag y={150} start={l(2, 0.3)} end={l(4, 0)} size={50} color={PURP}>center ⟂ chord: midpoint</Tag>
      <Tag y={150} start={l(4, 0.2)} size={50}>a midpoint on each chord</Tag>
    </>
  );
};

const Double: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const sw = l(2, 0.1), back = l(3, 0.95);
  const th = f < sw ? TH : f < back ? -60 : TH;
  const pose = f >= sw && f < back;
  const gp = ease(f, l(0, 0.1), 18);
  const parts = ease(f, l(0, 0.5), 14);
  const bars = ease(f, l(3, 0.3), 24);
  const hi = pulse(f, l(1, 0.05), l(1, 0.95));
  return (
    <>
      <Dip at={sw}><Dip at={back}>
        <Fig th={th} L={{ cen: 1, ten: th === TH ? '10' : '', ...(pose && { labA: 0, labP: 0.001, labQ: 0.001 }) }}
          under={(g) => (
            <>
              <Seg a={g.P} b={g.Q} color={AMBER} w={26} op={0.5 * hi} />
              <Seg a={g.A} b={g.P} color={PURP} w={22} op={0.22 * parts} />
              <Seg a={g.A} b={g.Q} color={INK} w={22} op={0.2 * parts} />
            </>
          )}
          svg={(g) => (
            <>
              <Perp g={g} k={1} op={0.55} ticks={0} /><Perp g={g} k={2} op={0.55} ticks={0} />
              <Seg a={g.M} b={g.N} p={gp} color={GREEN} w={16} />
              {pose && <><Dot p={g.P} /><Dot p={g.Q} /></>}
              <Seg a={g.M} b={g.A} p={parts} color={PURP} w={8} /><Seg a={g.A} b={g.N} p={parts} color={INK} w={8} />
              <Seg a={[g.A[0] + g.n[0] * 44, g.A[1] + g.n[1] * 44]} b={[g.P[0] + g.n[0] * 44, g.P[1] + g.n[1] * 44]} p={bars} color={PURP} w={10} />
              <Seg a={[g.A[0] + g.n[0] * 72, g.A[1] + g.n[1] * 72]} b={[g.Q[0] + g.n[0] * 72, g.Q[1] + g.n[1] * 72]} p={bars} color={INK} w={10} />
            </>
          )}
          html={(g) => pose ? (
            <>
              <Lbl x={g.A[0] - 50} y={g.A[1] - 50} tex="A" />
              <Lbl x={g.P[0] - 60} y={g.P[1] + 25} tex="P" />
              <Lbl x={g.Q[0] + 62} y={g.Q[1] - 12} tex="Q" />
              <Lbl x={(g.M[0] + g.N[0]) / 2 - 110} y={(g.M[1] + g.N[1]) / 2 - 60} tex="\text{gap}" color={GREEN} op={gp} size={52} />
            </>
          ) : (
            <Lbl x={(g.M[0] + g.N[0]) / 2 - g.n[0] * 56} y={(g.M[1] + g.N[1]) / 2 - g.n[1] * 56} tex="\text{gap}" color={GREEN} op={gp} size={52} />
          )} />
      </Dip></Dip>
      <R y={150} tex="\text{gap}=\dfrac12AP+\dfrac12AQ" start={l(0, 0.4)} end={sw} size={52} />
      <R y={290} tex="PQ=AP+AQ" start={l(1, 0.1)} end={sw} size={54} />
      <R y={400} tex="PQ=2\times\text{gap}" start={l(1, 0.55)} end={sw} size={60} color={GREEN} />
      <Tag y={150} start={sw + 6} end={l(3, 0)} size={48} color={RED}>P and Q on the same side of A</Tag>
      <R y={150} tex="PQ=AQ-AP" start={l(3, 0.1)} end={back} size={54} />
      <R y={270} tex="\text{gap}=\dfrac12AQ-\dfrac12AP" start={l(3, 0.45)} end={back} size={52} />
      <R y={400} tex="PQ=2\times\text{gap}\;\checkmark" start={l(3, 0.8)} end={back} size={58} color={GREEN} />
    </>
  );
};

const Shadow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g0 = geo(MAIN, TH);
  const glow = pulse(f, l(0, 0.35), l(0, 0.95));
  const sl = ease(f, l(1, 0.15), 40);
  const tri = ease(f, l(2, 0.1), 16);
  const off: V = [g0.O1[0] - g0.M[0], g0.O1[1] - g0.M[1]];
  const mv = (p: V, s: number): V => [p[0] + off[0] * s, p[1] + off[1] * s];
  const pu: V = [off[0] / Math.hypot(...off), off[1] / Math.hypot(...off)];
  return (
    <>
      <Fig th={TH} L={{ cen: 1, ten: '10' }}
        under={(g) => (
          <>
            <Seg a={g.O1} b={g.M} color={AMBER} w={22} op={0.55 * glow} />
            <Seg a={g.O2} b={g.N} color={AMBER} w={22} op={0.55 * glow} />
          </>
        )}
        svg={(g) => (
          <>
            <Perp g={g} k={1} ticks={0} /><Perp g={g} k={2} ticks={0} />
            <RightMark at={g.N} to1={g.O2} to2={g.A} size={26} />
            <Seg a={g.M} b={g.N} color={GREEN} w={8} op={0.55} />
            <Poly pts={[g.M, g.N, g.K, g.O1]} fill="rgba(12,194,129,0.08)" stroke={GREEN} w={3} dash="10 10" op={sl > 0.02 ? Math.min(1, sl * 2) * (1 - 0.0) : 0} />
            <Arrow2 at={lerp(g.O1, g.M, 0.5)} u={pu} op={ease(f, l(0, 0.5), 8) * (1 - ease(f, l(1, 0), 10))} color={GREEN} />
            <Arrow2 at={lerp(g.O2, g.N, 0.5)} u={pu} op={ease(f, l(0, 0.5), 8) * (1 - ease(f, l(1, 0), 10))} color={GREEN} />
            <Seg a={mv(g.M, sl)} b={mv(g.N, sl)} color={GREEN} w={16} op={sl > 0 ? 1 : 0} />
            <Dot p={mv(g.M, sl)} r={9} color={GREEN} op={sl > 0 ? 1 : 0} /><Dot p={mv(g.N, sl)} r={9} color={GREEN} op={sl > 0 ? 1 : 0} />
            <Poly pts={[g.O1, g.K, g.O2]} fill="rgba(245,158,11,0.26)" op={tri} stroke={AMBER} w={5} />
            <RightMark at={g.K} to1={g.O1} to2={g.O2} size={26} op={ease(f, l(2, 0.3), 8)} />
          </>
        )}
        html={(g) => <Lbl x={(g.O1[0] + g.K[0]) / 2 + g.n[0] * 56} y={(g.O1[1] + g.K[1]) / 2 + g.n[1] * 56} tex="\text{gap}" color={GREEN} size={50} op={ease(f, l(2, 0.45), 8)} />} />
      <Tag y={170} start={l(0, 0.4)} end={l(1, 0)} size={48} color={AMBER}>both perpendicular to the line: parallel</Tag>
      <Tag y={170} start={l(1, 0.5)} end={l(2, 0)} size={48} color={GREEN}>same gap, new place</Tag>
      <R y={200} tex="\text{leg}\le\text{longest side}" start={l(3, 0.1)} size={56} />
      <R y={330} tex="\text{gap}\le10" start={l(3, 0.55)} size={64} color={GREEN} />
    </>
  );
};

const Reach: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const th = interpolate(f, [l(0, 0.25), l(0, 0.95)], [TH, 0], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const rect = ease(f, l(1, 0.15), 16);
  return (
    <>
      <Fig th={th} L={{ cen: 1, ten: '10' }}
        svg={(g) => (
          <>
            <Poly pts={[g.M, g.N, g.O2, g.O1]} fill="rgba(12,194,129,0.14)" op={rect} />
            <Poly pts={[g.O1, g.K, g.O2]} fill="rgba(245,158,11,0.26)" stroke={AMBER} w={5} op={1 - rect} />
            <Perp g={g} k={1} ticks={0} /><Perp g={g} k={2} ticks={0} />
            <RightMark at={g.N} to1={g.O2} to2={g.A} size={26} />
            <Seg a={g.M} b={g.N} color={GREEN} w={16} />
            <RightMark at={g.K} to1={g.O1} to2={g.O2} size={26} op={(1 - rect) * Math.min(1, th / 8)} />
          </>
        )}
        html={(g) => <Lbl x={(g.M[0] + g.N[0]) / 2} y={(g.M[1] + g.N[1]) / 2 + 60} tex="\text{gap}" color={GREEN} size={52} />} />
      <R y={170} tex="\text{gap}=10" start={l(1, 0.5)} size={64} color={GREEN} />
      <R y={290} tex="PQ=2\times10" start={l(2, 0.2)} size={64} />
      <R y={290} x={PX + 440} tex="=20" start={l(2, 0.55)} size={64} color={GREEN} />
      <AnsChip x={PX} y={430} start={l(2, 1) - 8} chime={l(2, 1) - 8} tex="20" letter="D" />
    </>
  );
};

// ---------- solution 2 ----------

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const th = f < l(3, 0.05) ? TH
    : f < l(4, 0.0) ? kf(f, [l(3, 0.05), l(3, 0.4), l(3, 0.7), l(3, 1)], [TH, 40, -15, TH])
    : f < l(5, 0.1) ? TH
    : interpolate(f, [l(5, 0.1), l(5, 0.5)], [TH, 0], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const e = (i: number, t: number, d = 14) => ease(f, l(i, t), d);
  const gone = (i: number) => 1 - ease(f, l(i, 0), 10);
  const trace: V[] = [];
  for (let t = -15; t <= 40; t += 2.5) trace.push(geo(MAIN, t).P);
  const tr = e(3, 0.1, 40) * gone(5);
  const minis = [-15, 10, 35].map((t, i) => ({ g: geo({ ...MAIN, U: 8, ox: 1170 + i * 250, oy: 610 }, t), s: e(4, 0.4 + i * 0.15) }));
  const flat = e(5, 0.55, 8);
  return (
    <>
      <Fig th={th} L={{ cen: 1, ten: '10', labB: e(0, 0.3, 8) }}
        under={(g) => (
          <>
            <Poly pts={[g.B, g.P, g.Q]} fill="rgba(245,158,11,0.14)" op={e(1, 0.5, 16)} />
            <Seg a={g.O1} b={g.O2} color={AMBER} w={22} op={0.5 * pulse(f, l(8, 0.05), l(8, 0.95))} />
            <Seg a={g.P} b={g.Q} color={AMBER} w={22} op={0.5 * pulse(f, l(8, 0.05), l(8, 0.95))} />
          </>
        )}
        svg={(g) => (
          <>
            <polyline points={trace.map((p) => p.join(',')).join(' ')} fill="none" stroke={PURP} strokeWidth={12} strokeLinecap="round" opacity={0.5 * tr} />
            <Ring at={g.B} start={l(0, 0.25)} />
            <Seg a={g.B} b={g.P} p={e(1, 0.1, 16)} color={AMBER} w={7} />
            <Seg a={g.B} b={g.Q} p={e(1, 0.3, 16)} color={AMBER} w={7} />
            <Seg a={g.P} b={g.A} color={AMBER} w={14} op={0.5 * pulse(f, l(2, 0.15), l(2, 0.9))} />
            <Seg a={g.P} b={g.B} color={AMBER} w={14} op={0.5 * pulse(f, l(2, 0.15), l(2, 0.9))} />
            <Seg a={g.A} b={g.B} color={PURP} w={6} dash="12 10" op={e(2, 0.5, 10) * gone(5)} />
            <Arc c={g.P} p1={g.A} p2={g.B} r={74} color={RED} op={e(2, 0.3, 10) * gone(5)} />
            <Arc c={g.Q} p1={g.A} p2={g.B} r={74} color={OK} op={e(4, 0.05, 10) * gone(5)} />
            {/* flat pose: diameters and right angles */}
            <Seg a={g.B} b={g.P} color={PURP} w={10} op={flat * 0.55} />
            <RightMark at={g.A} to1={g.P} to2={g.B} size={30} op={e(6, 0.15, 8)} />
            <RightMark at={g.A} to1={g.Q} to2={g.B} size={30} op={e(6, 0.55, 8)} />
            <Seg a={g.B} b={g.Q} color={INK} w={10} op={e(7, 0.1, 14) * 0.55} />
            <Ticks a={g.B} b={g.O1} n={1} color={PURP} op={e(7, 0.35, 8)} /><Ticks a={g.O1} b={g.P} n={1} color={PURP} op={e(7, 0.35, 8)} />
            <Ticks a={g.B} b={g.O2} n={2} color={INK} op={e(7, 0.35, 8)} /><Ticks a={g.O2} b={g.Q} n={2} color={INK} op={e(7, 0.35, 8)} />
            <Ring at={g.O1} start={l(7, 0.5)} color={PURP} /><Ring at={g.O2} start={l(7, 0.5)} color={INK} />
          </>
        )} />
      {/* the same-shape triangles, side by side in the panel */}
      <Stage>
        {minis.map((m, i) => (
          <g key={i} opacity={m.s * gone(5)}>
            <Poly pts={[m.g.B, m.g.P, m.g.Q]} fill="rgba(245,158,11,0.2)" stroke={AMBER} w={5} />
            <Arc c={m.g.P} p1={m.g.A} p2={m.g.B} r={32} color={RED} w={6} />
            <Arc c={m.g.Q} p1={m.g.A} p2={m.g.B} r={32} color={OK} w={6} />
          </g>
        ))}
      </Stage>
      <Tag y={150} start={l(3, 0.35)} end={l(5, 0)} size={48}>same chord AB → same angle</Tag>
      <Tag y={750} start={l(4, 0.75)} end={l(5, 0)} size={52} color={AMBER}>same shape</Tag>
      <R y={150} tex="BP=14" start={l(5, 0.7)} end={l(8, 0)} size={64} color={PURP} />
      <Tag y={270} start={l(6, 0.2)} end={l(8, 0)} size={48}>angle on a diameter = 90°</Tag>
      <R y={380} tex="180^\circ-90^\circ=90^\circ" start={l(6, 0.6)} end={l(8, 0)} size={52} />
      <R y={500} tex="BQ=18" start={l(7, 0.5)} end={l(8, 0)} size={64} />
      <R y={170} tex="10=\dfrac12PQ" start={l(8, 0.3)} end={l(9, 0)} size={62} />
      <R y={340} tex="PQ=20\;\checkmark" start={l(8, 0.7)} end={l(9, 0)} size={66} color={GREEN} />
      {/* L9: the steep inset */}
      <Inset f={f} start={l(9, 0.05)} end={l(10, 0)} />
      <R y={170} tex="PQ<AQ\le18<20" start={l(9, 0.5)} end={l(10, 0)} size={62} />
      <Chip y={230} start={l(10, 0.2)} color={PURP} size={42} w={800}>Midpoints → one crossing point</Chip>
      <Chip y={400} start={l(10, 0.6)} color={AMBER} size={42} w={800}>Growing triangle → A and B</Chip>
    </>
  );
};

const Inset: React.FC<{ f: number; start: number; end: number }> = ({ f, start, end }) => {
  const o = ease(f, start, 12) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Fig s={INSET} th={-60} L={{ cen: 0 }} lbl={48}
        under={(gg) => (
          <>
            <Seg a={gg.A} b={gg.Q} color={INK} w={14} op={0.45} />
            <Seg a={gg.P} b={gg.Q} color={AMBER} w={9} />
          </>
        )} />
    </div>
  );
};

// ---------- traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number, t: number, d = 14) => ease(f, l(i, t), d);
  const win = (i: number) => e(i, 0.05, 10) * (1 - e(i + 1, 0, 10));
  const g = geo(MAIN, 0);
  const dy = 14;
  return (
    <>
      <Fig th={0} L={{ cen: 1, ten: '10' }}
        svg={(gg) => (
          <>
            <Seg a={gg.M} b={gg.N} color={GREEN} w={16} op={win(0)} p={e(0, 0.1, 16)} />
            <Seg a={gg.B} b={gg.P} color={RED} w={9} dash="16 12" op={win(1)} p={e(1, 0.1, 20)} />
            <Seg a={gg.A} b={gg.Q} color={AMBER} w={16} op={win(1) * pulse(f, l(1, 0.55), l(1, 0.95))} />
            <Seg a={gg.O1} b={gg.A} color={RED} w={10} op={win(2)} p={e(2, 0.15, 14)} />
            <Seg a={gg.A} b={gg.O2} color={RED} w={10} op={win(2)} p={e(2, 0.4, 14)} />
            <circle cx={gg.A[0]} cy={gg.A[1]} r={34} fill="none" stroke={RED} strokeWidth={7} opacity={win(2) * e(2, 0.65, 10)} />
            <Seg a={[gg.O1[0] - gg.R1, gg.O1[1] - dy]} b={[gg.O1[0] + gg.R1, gg.O1[1] - dy]} color={RED} w={9} dash="14 10" op={win(3)} p={e(3, 0.1, 16)} />
            <Seg a={[gg.O2[0] - gg.R2, gg.O2[1] + dy]} b={[gg.O2[0] + gg.R2, gg.O2[1] + dy]} color={RED} w={9} dash="14 10" op={win(3)} p={e(3, 0.35, 16)} />
            <Seg a={[gg.O1[0] - gg.R1 - 20, gg.O1[1]]} b={[gg.O2[0] + gg.R2 + 20, gg.O2[1]]} color={RED} w={8} op={e(4, 0.05, 20)} />
            <Seg a={gg.A} b={[gg.A[0], gg.O1[1]]} color={RED} w={6} dash="10 10" op={e(4, 0.4, 12)} />
            <XMark at={[gg.A[0], gg.O1[1]]} size={50} opacity={e(4, 0.65, 8)} />
          </>
        )} />
      <Chip y={120} start={l(0, 0.05)} end={l(1, 0)} color={RED} size={52}>A · 10</Chip>
      <R y={270} tex="\text{gap}=10" start={l(0, 0.35)} end={l(1, 0)} size={56} color={GREEN} />
      <R y={380} tex="PQ=2\times10" start={l(0, 0.65)} end={l(1, 0)} size={56} />
      <Chip y={120} start={l(1, 0.05)} end={l(2, 0)} color={RED} size={52}>B · 14</Chip>
      <R y={270} tex="7+7=14" start={l(1, 0.3)} end={l(2, 0)} size={60} color={RED} />
      <Chip y={120} start={l(2, 0.05)} end={l(3, 0)} color={RED} size={52}>C · 16</Chip>
      <R y={270} tex="7+9=16" start={l(2, 0.5)} end={l(3, 0)} size={60} color={RED} />
      <Chip y={120} start={l(3, 0.05)} end={l(4, 0)} color={RED} size={52}>E · 32</Chip>
      <R y={270} tex="14+18=32" start={l(3, 0.5)} end={l(4, 0)} size={60} color={RED} />
      <Tag y={150} start={l(4, 0.1)} size={50} color={RED}>that line misses A</Tag>
    </>
  );
};

// ---------- variant ----------

const VQ = 'Radii 8 and 15, and the radii to A make a right angle.';

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number, t: number, d = 14) => ease(f, l(i, t), d);
  return (
    <>
      <Fig s={VAR} th={20} L={{ cen: 1, ten: '?', line: e(1, 0.1, 6), segP: e(1, 0.1, 20), segQ: e(1, 0.35, 20), labP: e(1, 0.3, 8), labQ: e(1, 0.55, 8) }}
        svg={(g) => (
          <>
            <Seg a={g.O1} b={g.A} p={e(0, 0.2, 14)} color={PURP} w={7} />
            <Seg a={g.O2} b={g.A} p={e(0, 0.4, 14)} color={INK} w={7} />
            <RightMark at={g.A} to1={g.O1} to2={g.O2} size={28} op={e(0, 0.7, 8)} />
          </>
        )}
        html={(g) => (
          <>
            <Lbl x={(g.O1[0] + g.A[0]) / 2 - 34} y={(g.O1[1] + g.A[1]) / 2 - 8} tex="8" color={PURP} size={52} op={e(0, 0.35, 8)} />
            <Lbl x={(g.O2[0] + g.A[0]) / 2 + 40} y={(g.O2[1] + g.A[1]) / 2 - 8} tex="15" size={52} op={e(0, 0.55, 8)} />
          </>
        )} />
      <Tag y={150} start={l(0, 0.1)} w={800} size={46}>{VQ}</Tag>
      <Chip y={400} start={l(1, 0.5)} color={AMBER} bg="rgba(245,158,11,0.16)" size={56}>greatest PQ = ?</Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fig s={VAR} th={20} L={{ cen: 1, ten: '?' }}
      svg={(g) => (
        <>
          <Seg a={g.O1} b={g.A} color={PURP} w={7} /><Seg a={g.O2} b={g.A} color={INK} w={7} />
          <RightMark at={g.A} to1={g.O1} to2={g.O2} size={28} />
        </>
      )}
      html={(g) => (
        <>
          <Lbl x={(g.O1[0] + g.A[0]) / 2 - 34} y={(g.O1[1] + g.A[1]) / 2 - 8} tex="8" color={PURP} size={52} />
          <Lbl x={(g.O2[0] + g.A[0]) / 2 + 40} y={(g.O2[1] + g.A[1]) / 2 - 8} tex="15" size={52} />
        </>
      )} />
    <Chip y={120} start={0} color={AMBER} bg="rgba(245,158,11,0.16)" size={46}>distance between centers = ?</Chip>
    <Countdown scene={scene} seconds={5} x={1420} y={640} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number, t: number, d = 14) => ease(f, l(i, t), d);
  const th = interpolate(f, [l(4, 0.1), l(4, 0.55)], [20, 0], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const tri = e(1, 0.2, 16);
  return (
    <>
      <Fig s={VAR} th={th} L={{ cen: 1, ten: f >= l(3, 0.6) ? '17' : '?' }}
        svg={(g) => (
          <>
            <Poly pts={[g.O1, g.A, g.O2]} fill="rgba(245,158,11,0.24)" stroke={AMBER} w={5} op={tri * (1 - e(4, 0.1, 10))} />
            <Seg a={g.O1} b={g.A} color={PURP} w={7} op={1 - e(4, 0.1, 10)} /><Seg a={g.O2} b={g.A} color={INK} w={7} op={1 - e(4, 0.1, 10)} />
            <RightMark at={g.A} to1={g.O1} to2={g.O2} size={28} op={1 - e(4, 0.1, 10)} />
          </>
        )}
        html={(g) => (
          <>
            <Lbl x={(g.O1[0] + g.A[0]) / 2 - 34} y={(g.O1[1] + g.A[1]) / 2 - 8} tex="8" color={PURP} size={52} op={1 - e(4, 0.1, 10)} />
            <Lbl x={(g.O2[0] + g.A[0]) / 2 + 40} y={(g.O2[1] + g.A[1]) / 2 - 8} tex="15" size={52} op={1 - e(4, 0.1, 10)} />
          </>
        )} />
      <R y={140} tex="PQ=2\times\text{gap}" start={l(0, 0.15)} size={56} />
      <Tag y={250} start={l(0, 0.55)} size={44} w={800}>gap ≤ distance between centers</Tag>
      <R y={370} tex="8^2+15^2=64+225" start={l(2, 0.15)} size={56} />
      <R y={480} tex="=289=17^2" start={l(3, 0.15)} size={60} />
      <R y={590} tex="PQ=2\times17" start={l(4, 0.6)} size={62} />
      <R y={590} x={PX + 440} tex="=34" start={l(4, 0.88)} size={62} color={GREEN} />
      <AnsChip x={PX} y={710} start={l(4, 1) - 8} chime={l(4, 1) - 8} tex="34" letter="" />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number, t: number, d = 14) => ease(f, l(i, t), d);
  return (
    <>
      <Fig th={TH} L={{ cen: 1, ten: '10' }}
        under={(g) => (
          <>
            <Seg a={g.A} b={g.P} color={PURP} w={20} op={0.3 * e(0, 0.2)} />
            <Seg a={g.A} b={g.Q} color={INK} w={20} op={0.25 * e(0, 0.2)} />
          </>
        )}
        svg={(g) => (
          <>
            <Perp g={g} k={1} p={e(0, 0.2, 18)} mark={e(0, 0.6, 8)} ticks={e(0, 0.65, 8)} />
            <Perp g={g} k={2} p={e(0, 0.45, 18)} mark={e(0, 0.8, 8)} ticks={e(0, 0.85, 8)} />
            <Seg a={g.M} b={g.N} p={e(1, 0.15, 18)} color={GREEN} w={16} />
          </>
        )}
        html={(g) => <Lbl x={(g.M[0] + g.N[0]) / 2 - g.n[0] * 56} y={(g.M[1] + g.N[1]) / 2 - g.n[1] * 56} tex="\text{gap}" color={GREEN} size={52} op={e(1, 0.2, 8)} />} />
      <Tag y={150} start={l(0, 0.2)} size={50}>chord → midpoint</Tag>
      <R y={290} tex="PQ=2\times\text{gap}" start={l(1, 0.4)} size={66} color={GREEN} />
      <R y={410} tex="\text{gap}\le\text{distance between centers}" start={l(2, 0.2)} size={46} />
      <SignOff start={at(scene, 3, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-mid': Mid,
  'sol1-double': Double,
  'sol1-shadow': Shadow,
  'sol1-reach': Reach,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two rugs with a wide green ribbon through the crossing point, radii 7 and 9 drawn down to the lower rims. No answer, no 10, no 20.
export const Thumb: React.FC = () => {
  const g = geo({ ...MAIN, ox: 190, oy: 250, U: 26 }, TH);
  const rimLow = (O: V, r: number, dx: number): V => [O[0] + dx, O[1] + Math.sqrt(r * r - dx * dx)];
  const a1 = rimLow(g.O1, g.R1, 0), a2 = rimLow(g.O2, g.R2, 0);
  const lab = (x: number, y: number, t: string, col: string) => (
    <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={64} textAnchor="middle" dominantBaseline="central" fill={col} paintOrder="stroke" stroke="#fff" strokeWidth={12}>{t}</text>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Where to', <span key="s" style={{ color: C.red }}>stop?</span>]}>
      <svg viewBox="0 0 700 520" style={{ width: '100%', height: '100%' }}>
        <defs><clipPath id="tclip"><circle cx={g.O1[0]} cy={g.O1[1]} r={g.R1} /><circle cx={g.O2[0]} cy={g.O2[1]} r={g.R2} /></clipPath></defs>
        <circle cx={g.O1[0]} cy={g.O1[1]} r={g.R1} fill="rgba(123,97,255,0.28)" stroke={PURP} strokeWidth={9} />
        <circle cx={g.O2[0]} cy={g.O2[1]} r={g.R2} fill="rgba(150,140,130,0.32)" stroke={INK} strokeWidth={9} />
        <g clipPath="url(#tclip)"><line x1={g.P[0]} y1={g.P[1]} x2={g.Q[0]} y2={g.Q[1]} stroke={GREEN} strokeWidth={34} /></g>
        <line x1={g.O1[0]} y1={g.O1[1]} x2={a1[0]} y2={a1[1]} stroke={PURP} strokeWidth={8} strokeLinecap="round" />
        <line x1={g.O2[0]} y1={g.O2[1]} x2={a2[0]} y2={a2[1]} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <circle cx={g.A[0]} cy={g.A[1]} r={17} fill={INK} stroke="#fff" strokeWidth={5} />
        {lab(g.O1[0] + 38, (g.O1[1] + a1[1]) / 2, '7', PURP)}
        {lab(g.O2[0] + 38, (g.O2[1] + a2[1]) / 2, '9', INK)}
      </svg>
    </ThumbFrame>
  );
};
