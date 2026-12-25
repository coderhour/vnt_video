import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { PACIFICO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { Answer, Check, Confetti, Pill, Text } from '../../lib/ui';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-isosceles-cd-equals-cb';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VA = C.violet; // top angle a, and angle DCB (they are equal)
const VC = C.blue; // base angle: B, ACB, CDB
const VD = '#e08600'; // angle ACD (the given 30)
const PANEL = 900;

const col = (c: string, t: string) => `{\\color{${c}}${t}}`;
const ca = (t: string) => col(VA, t);
const cc = (t: string) => col(VC, t);
const cd = (t: string) => col(VD, t);

// ---------------- geometry ----------------

type Pt = [number, number];
type Names = 'A' | 'B' | 'C' | 'D';
type Pts = Record<Names, Pt>;

/** Maths coordinates: B=(0,0), C=(2,0), A on the axis of symmetry, D on AB with CD=2; scaled so A is H px above B. */
const geo = (apex: number, bx: number, by: number, H: number) => {
  const h = Math.tan(((180 - apex) / 2) * (Math.PI / 180));
  const qa = 1 + h * h;
  const t = (h * h - 3) / qa; // t = 1 is the other root (D = B)
  const s = H / h;
  const m = (x: number, y: number): Pt => [bx + x * s, by - y * s];
  const P: Pts = { A: m(1, h), B: m(0, 0), C: m(2, 0), D: m(1 - t, h * (1 - t)) };
  return { P, s };
};

type Tick = { a: Names; b: Names; frac: number; n: number; op: number; flash?: number };
type Shade = { pts: Names[]; color: string; op: number };
type ArcS = { v: Names; p: Names; q: Names; rf: number; color: string; op: number; fill?: boolean; w?: number };
type Lab = { v: Names; p?: Names; q?: Names; ang?: number; rf: number; text: string; color: string; op: number; scale?: number; leader?: { ang: number; rf: number } };

const angOf = (V: Pt, Q: Pt) => (Math.atan2(-(Q[1] - V[1]), Q[0] - V[0]) * 180) / Math.PI;
const rad = (d: number) => (d * Math.PI) / 180;
const polar = (V: Pt, a: number, r: number): Pt => [V[0] + r * Math.cos(rad(a)), V[1] - r * Math.sin(rad(a))];
const span = (a1: number, a2: number) => ((((a2 - a1) % 360) + 540) % 360) - 180;

const LETTER_OFF: Record<Names, Pt> = { A: [44, 4], B: [-42, 24], C: [42, 24], D: [-44, -6] };

const Fig: React.FC<{
  apex: number; nts?: boolean; bx: number; by: number; H?: number;
  shades?: Shade[]; ticks?: Tick[]; arcs?: ArcS[]; labels?: Lab[]; op?: number; pulseD?: number;
}> = ({ apex, nts, bx, by, H = nts ? 610 : 630, shades = [], ticks = [], arcs = [], labels = [], op = 1, pulseD = 0 }) => {
  const { P, s } = geo(apex, bx, by, H);
  const line = (a: Names, b: Names, w: number) => <line x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} stroke={C.ink} strokeWidth={w} strokeLinecap="round" />;
  return (
    <Stage>
      <g opacity={op}>
        {shades.map((sh, i) => sh.op > 0 && <polygon key={i} points={sh.pts.map((n) => P[n].join(',')).join(' ')} fill={sh.color} opacity={sh.op} />)}
        {line('A', 'B', 7)}
        {line('A', 'C', 7)}
        {line('B', 'C', 7)}
        {line('C', 'D', 6)}
        {arcs.map((a, i) => {
          if (a.op <= 0) return null;
          const V = P[a.v];
          const a1 = angOf(V, P[a.p]);
          const d = span(a1, angOf(V, P[a.q]));
          const r = a.rf * s;
          const pts = Array.from({ length: 25 }, (_, k) => polar(V, a1 + (d * k) / 24, r));
          const path = pts.map((p, k) => `${k ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
          return (
            <g key={i} opacity={a.op}>
              {a.fill !== false && <path d={`M${V[0]} ${V[1]} ${path.replace('M', 'L')} Z`} fill={a.color} opacity={0.2} />}
              <path d={path} fill="none" stroke={a.color} strokeWidth={a.w ?? 9} strokeLinecap="round" />
            </g>
          );
        })}
        {ticks.map((t, i) => {
          if (t.op <= 0) return null;
          const A = P[t.a];
          const B = P[t.b];
          const cx = A[0] + (B[0] - A[0]) * t.frac;
          const cy = A[1] + (B[1] - A[1]) * t.frac;
          const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
          const ux = (B[0] - A[0]) / L;
          const uy = (B[1] - A[1]) / L;
          const nx = -uy;
          const ny = ux;
          const fl = t.flash ?? 0;
          const half = 17 * (1 + 0.7 * fl);
          return (
            <g key={i} opacity={t.op} stroke={fl > 0.05 ? C.primary : C.ink} strokeWidth={7 + 4 * fl} strokeLinecap="round">
              {Array.from({ length: t.n }, (_, k) => {
                const off = (k - (t.n - 1) / 2) * 17;
                const px = cx + ux * off;
                const py = cy + uy * off;
                return <line key={k} x1={px - nx * half} y1={py - ny * half} x2={px + nx * half} y2={py + ny * half} />;
              })}
            </g>
          );
        })}
        {pulseD > 0.01 && <circle cx={P.D[0]} cy={P.D[1]} r={14 + 26 * pulseD} fill="none" stroke={C.primary} strokeWidth={7} opacity={1 - pulseD * 0.5} />}
        {(['A', 'B', 'C', 'D'] as Names[]).map((n) => (
          <g key={n}>
            <circle cx={P[n][0]} cy={P[n][1]} r={8} fill={C.ink} />
            <text x={P[n][0] + LETTER_OFF[n][0]} y={P[n][1] + LETTER_OFF[n][1]} fontSize={54} fontWeight={900} textAnchor="middle" fill={C.ink} dominantBaseline="central">
              {n}
            </text>
          </g>
        ))}
        {nts && <text x={bx + s} y={by + 50} fontSize={48} fontWeight={700} textAnchor="middle" dominantBaseline="central" fill={C.muted}>not to scale</text>}
        {labels.map((l, i) => {
          if (l.op <= 0 || !l.text) return null;
          const V = P[l.v];
          const a = l.ang ?? angOf(V, P[l.p!]) + span(angOf(V, P[l.p!]), angOf(V, P[l.q!])) / 2;
          const pos = polar(V, a, l.rf * s);
          const sc = l.scale ?? 1;
          const from = l.leader ? polar(V, l.leader.ang, l.leader.rf * s) : null;
          const lead = from ? [from, [from[0] + (pos[0] - from[0]) * 0.62, from[1] + (pos[1] - from[1]) * 0.62]] : null; // stops short of the text
          return (
            <g key={i} opacity={l.op}>
              {lead && <line x1={lead[0][0]} y1={lead[0][1]} x2={lead[1][0]} y2={lead[1][1]} stroke={l.color} strokeWidth={4} />}
              <text
                x={pos[0]} y={pos[1]} fontSize={54} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={l.color}
                stroke={C.bg} strokeWidth={9} paintOrder="stroke" strokeLinejoin="round"
                transform={`translate(${pos[0]} ${pos[1]}) scale(${sc}) translate(${-pos[0]} ${-pos[1]})`}
              >
                {l.text}
              </text>
            </g>
          );
        })}
      </g>
    </Stage>
  );
};

// ---- standard pieces ----
// apexes: OFF = drawn before the pause (off-scale), TRUE = real shape, VOFF = variant (off-scale), VTRUE = variant answer
const OFF = 46;
const TRUE = 40;
const VOFF = 42;
const VTRUE = 48;

const arcA = (op: number): ArcS => ({ v: 'A', p: 'B', q: 'C', rf: 0.45, color: VA, op });
const arcDCB = (op: number): ArcS => ({ v: 'C', p: 'D', q: 'B', rf: 0.38, color: VA, op });
const arcACD = (op: number): ArcS => ({ v: 'C', p: 'A', q: 'D', rf: 0.38, color: VD, op });
const arcACB = (op: number): ArcS => ({ v: 'C', p: 'A', q: 'B', rf: 0.56, color: VC, op, fill: false });
const arcB = (op: number): ArcS => ({ v: 'B', p: 'C', q: 'A', rf: 0.4, color: VC, op });
const arcCDB = (op: number): ArcS => ({ v: 'D', p: 'C', q: 'B', rf: 0.3, color: VC, op });

const labA = (text: string, op: number, scale = 1): Lab => ({ v: 'A', p: 'B', q: 'C', rf: text === '?' ? 0.75 : 1.0, text, color: VA, op, scale });
const labDCB = (text: string, op: number, scale = 1): Lab => ({ v: 'C', p: 'D', q: 'B', rf: 0.88, text, color: VA, op, scale });
const labACD = (text: string, op: number, scale = 1): Lab => ({ v: 'C', p: 'A', q: 'D', rf: 1.4, text, color: VD, op, scale });
const labACB = (text: string, op: number): Lab => ({ v: 'C', ang: 80, rf: 0.85, text, color: VC, op, leader: { ang: 114, rf: 0.56 } });
const labB = (text: string, op: number): Lab => ({ v: 'B', ang: 20, rf: 0.85, text, color: VC, op });
const labCDB = (text: string, op: number): Lab => ({ v: 'D', p: 'C', q: 'B', rf: 0.62, text, color: VC, op });

const pulse = (f: number, start: number, dur = 30) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));

const FB: Pt = [150, 790];
const FBN: Pt = [150, 760]; // figures with "not to scale" underneath

// ---------------- word timing ----------------

type Scene = Parameters<SceneComponent>[0]['scene'];
type Words = Record<string, [string, number][]>;

/** Scene-relative frame of a spoken phrase in line i (words.json). */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

// ---------------- panel helpers ----------------

const Eq: React.FC<{ x?: number; y: number; start: number; tex: string; size?: number }> = ({ x = PANEL, y, start, tex, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number }> = ({ x, y, start, color, children, size = 50 }) => {
  const f = useCurrentFrame();
  return (
    <Pill x={x} y={y} color={color} style={{ ...fadeUp(f, start), fontSize: size, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; children: React.ReactNode; size?: number }> = ({ x, y, w, start, color = C.violet, children, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 22, borderLeft: `12px solid ${color}`, padding: '12px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const QBox: React.FC<{ x: number; y: number; w: number; size?: number; children: React.ReactNode; op?: number }> = ({ x, y, w, size = 48, children, op = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '26px 40px', minHeight: 330, fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: op }}>
    {children}
  </div>
);

const tickSet = (f: number, t1: number, t2: number): Tick[] => [
  { a: 'A', b: 'B', frac: 0.22, n: 1, op: ease(f, t1, 8), flash: pulse(f, t1) },
  { a: 'A', b: 'C', frac: 0.22, n: 1, op: ease(f, t1, 8), flash: pulse(f, t1) },
  { a: 'C', b: 'D', frac: 0.5, n: 2, op: ease(f, t2, 8), flash: pulse(f, t2) },
  { a: 'B', b: 'C', frac: 0.5, n: 2, op: ease(f, t2, 8), flash: pulse(f, t2) },
];
const allTicks = (f: number): Tick[] => tickSet(f, -100, -100);

const SHADE_C = 'rgba(123, 97, 255, 0.28)';

// ---------------- scenes ----------------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = wf(scene, 0, 'marked');
  const q = wf(scene, 0, 'top');
  return (
    <>
      <Fig
        apex={OFF} nts bx={FBN[0]} by={FBN[1]}
        ticks={tickSet(f, 14, 30)}
        arcs={[arcACD(ease(f, g, 10))]}
        labels={[labACD('30°', ease(f, g, 10), 1 + 0.18 * pulse(f, g, 40)), labA('?', ease(f, q, 10))]}
        op={ease(f, 2, 14)}
      />
      <div style={{ position: 'absolute', left: PANEL, top: 220, ...fadeUp(f, 6) }}>
        <div style={{ fontSize: 120, fontWeight: 900 }}>
          <span style={{ color: VD }}>30°</span> <span style={{ color: C.muted }}>→</span> <span style={{ color: VA }}>?</span>
        </div>
        <div style={{ fontSize: 56, fontWeight: 800, color: C.muted, marginTop: 4 }}>find the top angle</div>
      </div>
      <Tag x={PANEL} y={500} start={20} color={C.primary}>AB = AC</Tag>
      <Tag x={PANEL} y={620} start={34} color={C.violet}>CD = CB</Tag>
    </>
  );
};

const CHOICES = ['30°', '35°', '40°', '50°', '70°'];

const Choices: React.FC<{ x: number; y: number; start: number; step?: number }> = ({ x, y, start, step = 6 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start + i * step, 10), background: C.card, borderRadius: 18, padding: '12px 18px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number) => ({ opacity: 0.45 + 0.55 * ease(f, at(scene, i), 10) });
  const t2 = wf(scene, 1, 'equals');
  const g = wf(scene, 2, 'thirty');
  return (
    <>
      <QBox x={60} y={140} w={900} op={ease(f, 4, 10)}>
        <span style={s(0)}>In triangle ABC, side AB equals side AC. </span>
        <span style={s(1)}>Point D is on side AB, so that CD equals CB. </span>
        <span style={s(2)}>Angle ACD is 30°. </span>
        <span style={s(3)}>What is the measure of angle A, the angle at the top?</span>
      </QBox>
      <Choices x={60} y={650} start={50} />
      <div style={{ position: 'absolute', left: 70, top: 735, fontFamily: PACIFICO, fontSize: 64, color: C.violet, ...fadeUp(f, wf(scene, 4, 'vantee')) }}>Vantee</div>
      <Fig
        apex={OFF} nts bx={1150} by={FBN[1]}
        ticks={tickSet(f, wf(scene, 0, 'equals'), t2)}
        arcs={[arcACD(ease(f, g, 10))]}
        labels={[labACD('30°', ease(f, g, 10)), labA('?', ease(f, wf(scene, 3, 'angle'), 10))]}
        pulseD={pulse(f, wf(scene, 1, 'd'), 40)}
      />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const big = wf(scene, 0, 'a b c');
  const small = wf(scene, 1, 'c d b');
  return (
    <>
      <Fig
        apex={OFF} nts bx={FBN[0]} by={FBN[1]}
        shades={[
          { pts: ['A', 'B', 'C'], color: C.primarySoft, op: ease(f, big, 14) },
          { pts: ['C', 'D', 'B'], color: SHADE_C, op: ease(f, small, 14) },
        ]}
        ticks={allTicks(f)}
        arcs={[arcACD(1)]}
        labels={[labACD('30°', 1), labA('?', 1, 1 + 0.35 * pulse(f, wf(scene, 2, 'top'), 36))]}
      />
      <Tag x={PANEL} y={150} start={big} color={C.primary}>big: AB = AC</Tag>
      <Text x={PANEL} y={250} w={900} size={48} weight={700} color={C.muted} style={fadeUp(f, wf(scene, 0, 'equal sides'))}>two equal sides from A</Text>
      <Tag x={PANEL} y={360} start={small} color={C.violet}>small: CD = CB</Tag>
      <Text x={PANEL} y={460} w={900} size={48} weight={700} color={C.muted} style={fadeUp(f, wf(scene, 1, 'equal sides'))}>two equal sides from C</Text>
      <Tag x={PANEL} y={570} start={wf(scene, 2, 'goal')} color={C.green} size={56}>goal: angle A</Tag>
      <Choices x={PANEL} y={710} start={4} step={2} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene; apex: number; given: string; q: React.ReactNode; choices?: boolean }> = ({ scene, apex, given, q, choices }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig
        apex={apex} nts bx={FBN[0] - 50} by={FBN[1]}
        ticks={allTicks(f)}
        arcs={[arcACD(1)]}
        labels={[labACD(given, 1), labA('?', 1)]}
      />
      <QBox x={720} y={170} w={670} op={ease(f, 6, 10)}>{q}</QBox>
      {choices && <Choices x={720} y={690} start={6} step={2} />}
      <Countdown scene={scene} seconds={5} x={1660} y={420} tick={TICK} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <Pause scene={scene} apex={OFF} given="30°" choices q={<>In triangle ABC, AB = AC. D is on AB with CD = CB. Angle ACD is 30°. What is angle A?</>} />
);
const Pause2: SceneComponent = ({ scene }) => (
  <Pause scene={scene} apex={VOFF} given="18°" q={<>Same setup: AB = AC and CD = CB. Angle ACD is 18°. What is the top angle?</>} />
);

const BASE = cc('\\text{base}');

const Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'a');
  const eqs = wf(scene, 1, 'equal');
  return (
    <>
      <Fig
        apex={TRUE} bx={FB[0]} by={FB[1]}
        ticks={allTicks(f).map((t, i) => (i < 2 ? { ...t, flash: pulse(f, at(scene, 1)) } : t))}
        arcs={[arcACD(1), arcA(ease(f, a, 10)), arcB(ease(f, eqs, 12)), arcACB(ease(f, eqs, 12))]}
        labels={[labACD('30°', 1), labA(f < a ? '?' : 'a', 1)]}
      />
      <Eq y={160} start={a} tex={`\\text{top angle} = ${ca('a')}`} />
      <Eq y={270} start={eqs} tex={`\\angle B = \\angle ACB = ${BASE}`} />
      <Eq y={420} start={wf(scene, 2, 'add')} tex={`${ca('a')} + ${BASE} + ${BASE} = 180`} />
      <Eq y={560} start={wf(scene, 2, 'ninety')} tex={`${BASE} = 90 - \\dfrac{${ca('a')}}{2}`} size={64} />
    </>
  );
};

const Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = wf(scene, 0, 'angle c d b');
  const c = wf(scene, 1, 'angle d c b');
  const eq = wf(scene, 2, 'just');
  const aha = wf(scene, 3, 'same');
  const sc = 1 + 0.35 * pulse(f, aha, 36);
  return (
    <>
      <Fig
        apex={TRUE} bx={FB[0]} by={FB[1]}
        shades={[{ pts: ['C', 'D', 'B'], color: 'rgba(60, 131, 246, 0.14)', op: ease(f, wf(scene, 0, 'small'), 12) }]}
        ticks={allTicks(f).map((t, i) => (i >= 2 ? { ...t, flash: pulse(f, wf(scene, 0, 'c d equals')) } : t))}
        arcs={[arcACD(1), arcA(1), arcB(1), arcCDB(ease(f, d, 10)), arcDCB(ease(f, c, 10))]}
        labels={[labACD('30°', 1), labA('a', 1, sc), labDCB('a', ease(f, eq, 10), sc)]}
      />
      <Eq y={135} start={2} tex={`${BASE} = 90 - \\dfrac{${ca('a')}}{2}`} />
      <Eq y={285} start={d} tex={`\\angle CDB = \\angle B = ${BASE}`} />
      <Eq y={385} start={c} tex={`\\angle DCB = 180 - ${BASE} - ${BASE}`} />
      <Eq y={485} start={wf(scene, 2, 'two base')} tex={`${BASE} + ${BASE} = 180 - ${ca('a')}`} />
      <Eq y={590} start={eq} tex={`\\angle DCB = 180 - (180 - ${ca('a')}) = ${ca('a')}`} />
      <Tag x={PANEL} y={720} start={aha} color={VA}>same angle!</Tag>
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = wf(scene, 4, 'forty');
  const rev = f >= l4;
  const chk = wf(scene, 5, 'seventy');
  const bars = wf(scene, 3, 'three halves');
  const twenty = wf(scene, 3, 'twenty');
  const dbl = wf(scene, 3, 'double');
  return (
    <>
      <Fig
        apex={TRUE} bx={FB[0]} by={FB[1]}
        ticks={allTicks(f)}
        arcs={[arcACD(1), arcA(1), arcDCB(1), arcB(1), arcACB(ease(f, wf(scene, 0, 'angle'), 12))]}
        labels={[
          labACD('30°', 1),
          labA(rev ? '40°' : 'a', 1),
          labDCB(rev ? '40°' : 'a', 1),
          { ...labB('70°', ease(f, chk, 10)), ang: 35, rf: 0.72 },
          labACB('70°', ease(f, chk, 10)),
        ]}
      />
      <Eq y={125} start={wf(scene, 0, 'thirty')} tex={`\\angle ACB = ${cd('30')} + ${ca('a')}`} />
      <Eq y={235} start={wf(scene, 1, 'thirty')} tex={`${cd('30')} + ${ca('a')} = 90 - \\dfrac{${ca('a')}}{2}`} />
      <Eq y={390} start={wf(scene, 2, 'take away')} tex={`${ca('a')} + \\dfrac{${ca('a')}}{2} = 90 - ${cd('30')}`} />
      <Eq x={1430} y={375} start={wf(scene, 2, 'sixty')} tex={`1\\dfrac{1}{2}\\,${ca('a')} = 60`} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: PANEL + i * 205, top: 565, width: 195, height: 90, borderRadius: 16, background: i < 2 ? 'rgba(123, 97, 255, 0.22)' : C.card, border: `5px solid ${VA}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, color: VA, ...fadeUp(f, bars + i * 6, 10) }}>
          {f >= twenty ? '20' : 'a/2'}
        </div>
      ))}
      <div style={{ position: 'absolute', left: PANEL, top: 668, width: 400, borderTop: `6px solid ${VA}`, textAlign: 'center', fontSize: 50, fontWeight: 900, color: VA, ...fadeUp(f, dbl, 10) }}>a = 2 × 20</div>
      <Check x={PANEL} y={758} start={wf(scene, 5, 'seventy', 1)}>
        <Tex tex={`70 - 40 = 30\\ \\checkmark`} size={56} />
      </Check>
      <Answer x={1750} y={640} value="40°" start={l4} chime={CHIME} />
      <Confetti x={1750} y={640} start={l4} seed={5} />
      <Tag x={1590} y={778} start={wf(scene, 4, 'choice')} color={C.green}>Choice C</Tag>
    </>
  );
};

const Exterior: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = pulse(f, wf(scene, 1, 'two far'), 70);
  const d = wf(scene, 2, 'a plus');
  const lb = wf(scene, 3, 'a plus');
  const lc = wf(scene, 3, 'angle a c b');
  return (
    <>
      <Fig
        apex={TRUE} bx={FB[0]} by={FB[1]}
        shades={[{ pts: ['A', 'C', 'D'], color: 'rgba(245, 159, 10, 0.18)', op: ease(f, wf(scene, 0, 'triangle'), 12) }]}
        ticks={allTicks(f)}
        arcs={[arcACD(1), arcA(1), arcCDB(ease(f, wf(scene, 2, 'angle'), 10)), arcB(ease(f, lb, 12)), arcACB(ease(f, lc, 12))]}
        labels={[
          labACD('30°', 1, 1 + 0.25 * e),
          labA('a', 1, 1 + 0.25 * e),
          labCDB('a+30', ease(f, d, 10)),
          labB('a+30', ease(f, lb, 10)),
          labACB('a+30', ease(f, lc, 10)),
        ]}
      />
      <Card x={PANEL} y={135} w={960} start={wf(scene, 1, 'outside')}>
        Outside angle = the two far inside angles added
      </Card>
      <Eq y={320} start={d} tex={`\\angle CDB = ${ca('a')} + ${cd('30')}`} />
      <Eq y={420} start={wf(scene, 4, 'adds up')} tex={`(${cc('a+30')}) + (${cc('a+30')}) + ${ca('a')} = 180`} />
      <Eq y={520} start={wf(scene, 4, 'three a')} tex={'3a + 60 = 180'} />
      <Eq y={620} start={wf(scene, 5, 'three a')} tex={'3a = 120'} />
      <Eq y={720} start={wf(scene, 5, 'forty')} tex={`a = ${col(C.green, '40')}`} size={62} />
      <Tag x={1330} y={640} start={wf(scene, 6, 'saves')} color={C.primary}>no fractions!</Tag>
    </>
  );
};

const TrapRow: React.FC<{ y: number; start: number; strike: number; letter: string; value: string; children: React.ReactNode }> = ({ y, start, strike, letter, value, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1060, height: 96, display: 'flex', alignItems: 'center', gap: 28, background: C.card, borderRadius: 22, padding: '0 28px', boxSizing: 'border-box', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      <div style={{ position: 'relative', width: 180 }}>
        <span style={{ color: C.muted, marginRight: 14 }}>{letter}</span>
        {value}
        <div style={{ position: 'absolute', left: -6, top: '52%', height: 8, borderRadius: 4, background: C.red, width: `${ease(f, strike, 12) * 100}%` }} />
      </div>
      <div>{children}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'choice a');
  const e = wf(scene, 2, 'choice e');
  const b = wf(scene, 3, 'choice b');
  const d = wf(scene, 4, 'choice d');
  const both = wf(scene, 5, 'both');
  const half = wf(scene, 3, 'cut it');
  const base = wf(scene, 2, 'base angle');
  const rule = wf(scene, 6, 'base angle');
  const t50 = wf(scene, 7, 'fifty');
  const t65 = wf(scene, 7, 'sixty-five');
  const t15 = wf(scene, 7, 'fifteen');
  const tOk = t15 + 10; // on screen for 2 s before the scene ends
  const row = (y: number, color: string, start: number, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1060, height: 80, borderRadius: 20, background: color === C.green ? 'rgba(33,196,93,0.14)' : 'rgba(239,67,67,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
  return (
    <>
      <TrapRow y={125} start={a} strike={wf(scene, 1, 'not')} letter="A" value="30°">
        {f < at(scene, 1) ? 'the angle we were given' : 'given, not asked for'}
      </TrapRow>
      <TrapRow y={228} start={e} strike={wf(scene, 2, 'we want')} letter="E" value="70°">base angle at B, not the top</TrapRow>
      <TrapRow y={331} start={b} strike={half + 10} letter="B" value="35°">
        <span style={{ opacity: ease(f, half, 10) }}>half the base angle: 70 ÷ 2 = 35</span>
      </TrapRow>
      <TrapRow y={434} start={d} strike={both} letter="D" value="50°">
        {f < both ? <span style={{ opacity: ease(f, wf(scene, 4, 'added'), 10) }}>30 added once: 3a + 30 = 180</span> : <span>both base angles: 30 + 30 = 60</span>}
      </TrapRow>
      <Card x={60} y={538} w={1060} start={rule} color={C.primary}>Test: base angle − top angle = 30</Card>
      {row(640, C.red, t50, <>
        <span style={{ color: VA }}>top 50°</span>
        <span style={{ color: VC, opacity: ease(f, t65, 10) }}>base 65°</span>
        <span style={{ color: C.red, opacity: ease(f, t15, 10) }}>65 − 50 = 15 ✗</span>
      </>)}
      {row(735, C.green, tOk, <>
        <span style={{ color: VA }}>top 40°</span>
        <span style={{ color: VC }}>base 70°</span>
        <span style={{ color: C.green }}>70 − 40 = 30 ✓</span>
      </>)}
      <Fig
        apex={TRUE} bx={1300} by={770} H={560}
        ticks={allTicks(f)}
        arcs={[arcACD(ease(f, a, 10)), arcB(ease(f, base, 12)), arcACB(ease(f, both, 12))]}
        labels={[
          labACD('30°', ease(f, a, 10), 1 + 0.25 * pulse(f, wf(scene, 0, 'thirty'), 36)),
          labA('?', ease(f, wf(scene, 1, 'asked'), 10)),
          labB(f < both ? '70°' : 'a+30', ease(f, base, 10)),
          labACB('a+30', ease(f, both, 10)),
        ]}
        op={ease(f, 4, 12)}
      />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number) => ({ opacity: ease(f, at(scene, i), 10) });
  const g = wf(scene, 1, 'eighteen');
  return (
    <>
      <Fig
        apex={VOFF} nts bx={FBN[0]} by={FBN[1]}
        ticks={tickSet(f, wf(scene, 0, 'a b equals'), wf(scene, 0, 'c d equals'))}
        arcs={[arcACD(ease(f, g, 10))]}
        labels={[labACD('18°', ease(f, g, 10)), labA('?', ease(f, wf(scene, 1, 'top'), 10))]}
      />
      <Tag x={PANEL} y={150} start={4} color={C.violet}>Your turn</Tag>
      <QBox x={PANEL} y={280} w={900} op={ease(f, 6, 10)}>
        <span style={s(0)}>Same setup: AB = AC and CD = CB. </span>
        <span style={s(1)}>Angle ACD is 18°. What is the top angle?</span>
      </QBox>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = wf(scene, 0, 'a plus');
  const lb = wf(scene, 1, 'angle b');
  const lc = wf(scene, 1, 'angle a c b');
  const both = wf(scene, 1, 'a plus');
  const done = wf(scene, 4, 'forty-eight');
  const chk = wf(scene, 5, 'sixty-six');
  const v = f >= chk ? '66°' : 'a+18';
  return (
    <>
      <Fig
        apex={VTRUE} bx={FB[0]} by={FB[1]}
        ticks={allTicks(f)}
        arcs={[arcACD(1), arcA(1), arcCDB(ease(f, wf(scene, 0, 'outside'), 10)), arcB(ease(f, lb, 12)), arcACB(ease(f, lc, 12))]}
        labels={[
          labACD('18°', 1),
          { ...labA(f >= done ? '48°' : 'a', 1), rf: 0.74 },
          labCDB(v, ease(f, d, 10)),
          labB(v, ease(f, both, 10)),
          labACB(v, ease(f, both, 10)),
        ]}
      />
      <Eq y={140} start={d} tex={`\\angle CDB = ${ca('a')} + ${cd('18')}`} />
      <Eq y={240} start={both} tex={`\\angle B = \\angle ACB = ${cc('a+18')}`} />
      <Eq y={340} start={wf(scene, 2, 'add up')} tex={`(${cc('a+18')}) + (${cc('a+18')}) + ${ca('a')} = 180`} />
      <Eq y={440} start={wf(scene, 2, 'three a')} tex={'3a + 36 = 180'} />
      <Eq y={540} start={wf(scene, 3, 'three a')} tex={'3a = 144'} />
      <Eq y={640} start={done} tex={`a = ${col(C.green, '48')}`} size={64} />
      <Check x={PANEL} y={750} start={wf(scene, 5, 'sixty-six', 1)}>
        <Tex tex={'66 - 48 = 18\\ \\checkmark'} size={56} />
      </Check>
      <Answer x={1730} y={600} value="48°" start={done} chime={CHIME} />
      <Confetti x={1730} y={600} start={done} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2), 0, 12);
  const eq = wf(scene, 0, 'equal angles');
  const name = wf(scene, 1, 'letter');
  const chase = wf(scene, 1, 'chase');
  const sc = 1 + 0.35 * pulse(f, chase, 36);
  return (
    <>
      <div style={{ opacity: out }}>
        <Fig
          apex={TRUE} bx={FB[0]} by={FB[1]}
          shades={[
            { pts: ['A', 'B', 'C'], color: C.primarySoft, op: ease(f, 6, 14) },
            { pts: ['C', 'D', 'B'], color: SHADE_C, op: ease(f, 6, 14) },
          ]}
          ticks={allTicks(f)}
          arcs={[arcB(ease(f, eq, 12)), arcACB(ease(f, eq, 12)), arcA(ease(f, name, 10)), arcDCB(ease(f, chase, 10))]}
          labels={[labA('a', ease(f, name, 10), sc), labDCB('a', ease(f, chase, 10), sc)]}
        />
        <Text x={PANEL} y={150} w={900} size={56} weight={900} color={C.primary} style={fadeUp(f, 6)}>The big idea</Text>
        <Card x={PANEL} y={260} w={900} start={eq - 20} color={C.primary}>equal sides → equal angles</Card>
        <Card x={PANEL} y={420} w={900} start={wf(scene, 1, 'name')} color={C.violet}>name the unknown, chase it around</Card>
      </div>
      <SignOff start={at(scene, 2) + 8} text="Keep chasing!" />
      <Confetti x={960} y={380} start={at(scene, 2) + 14} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  big: Big,
  small: Small,
  solve: Solve,
  exterior: Exterior,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: the off-scale figure with the 30° clue and the unknown top angle, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["What's on", <span style={{ color: C.red }}>top?</span>]}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.6667)', transformOrigin: '0 0' }}>
      <Fig apex={OFF} nts bx={1017} by={970} H={880} ticks={allTicks(0)} arcs={[arcACD(1)]} labels={[labACD('30°', 1), labA('?', 1)]} />
    </div>
  </ThumbFrame>
);
