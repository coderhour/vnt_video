import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, mulberry32, pop } from '../../lib/anim';
import { Explainer, at as atBase, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Answer, Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

// Long narration lines were split in two for 2-line captions: SPLIT[scene][old line] = number of parts, so every
// at(scene, oldLine, t) below still means "this part of the old line" (t spans all its parts).
const SPLIT: Record<string, number[]> = {"question": [1, 1, 2, 1, 1, 1, 1, 1, 1, 1], "asked": [1, 2], "sol1b": [2, 2, 2, 1, 2], "sol1c": [1, 1, 2, 1], "traps": [2, 2, 2, 1, 1, 2], "variant": [1, 2, 1, 2, 2], "variant-sol": [2, 1, 1, 1, 1]};
const at = (scene: Scene, i: number, t = 0) => {
  const p = SPLIT[scene.id];
  if (!p) return atBase(scene, i, t);
  let k = 0;
  for (let j = 0; j < i; j++) k += p[j] ?? 1;
  const m = p[i] ?? 1;
  const a = scene.lines[k];
  if (!a) return scene.frames;
  const z = scene.lines[k + m - 1];
  return a.from + Math.round((z.from + z.frames - a.from) * t);
};

export const SLUG = '2026-11-15-sat-random-assignment';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const GREEN = C.primary;
export const VIO = C.violet;
export const ORANGE = '#ff7a1a';
export const AGE = ['#8fb4e3', '#9bd0a8', '#c4a1e0', '#9fb7bd']; // four muted "kinds" of camper (age, height, past injuries...)

// ---------- seeded crowds (no Math.random) ----------
export type R = { x: number; y: number; w: number; h: number };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const unit = (t: number) => Math.max(0, Math.min(1, t));

export const shuffled = (n: number, seed: number): number[] => {
  const a = Array.from({ length: n }, (_, i) => i);
  const r = mulberry32(seed);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** n jittered points inside a rectangle, in shuffled order. */
export const scatter = (n: number, rc: R, seed: number): Pt[] => {
  const rnd = mulberry32(seed);
  const cols = Math.max(1, Math.round(Math.sqrt((n * rc.w) / rc.h)));
  const rows = Math.ceil(n / cols);
  const cw = rc.w / cols;
  const ch = rc.h / rows;
  const pts: Pt[] = [];
  for (let i = 0; i < cols * rows; i++) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    pts.push([rc.x + (c + 0.5 + (rnd() - 0.5) * 0.6) * cw, rc.y + (r + 0.5 + (rnd() - 0.5) * 0.6) * ch]);
  }
  const o = shuffled(pts.length, seed + 1);
  return o.slice(0, n).map((k) => pts[k]);
};

export const groupRects = (study: R): [R, R] => [
  { x: study.x, y: study.y, w: study.w * 0.47, h: study.h },
  { x: study.x + study.w * 0.53, y: study.y, w: study.w * 0.47, h: study.h },
];

// ----- A: the 200-camper shuffle (intro, sol1b) -----
type Shuf = { color: number[]; orange: boolean[]; p0: Pt[]; p1: Pt[]; delay: number[]; jx: number[]; jy: number[]; leftOrange: number };
const buildShuf = (study: R, withOrange: boolean, want: number): Shuf => {
  const n = 200;
  const [L, Rr] = groupRects(study);
  const color = Array.from({ length: n }, (_, i) => i % 4);
  const orangeSet = new Set(withOrange ? shuffled(n, 99).slice(0, 40) : []);
  let order: number[] = [];
  let leftOrange = 0;
  for (let seed = 1; seed < 4000; seed++) {
    order = shuffled(n, seed * 7 + 3);
    const cnt = [0, 0, 0, 0];
    leftOrange = 0;
    for (const i of order.slice(0, 100)) {
      cnt[color[i]]++;
      if (orangeSet.has(i)) leftOrange++;
    }
    if (!cnt.every((c) => c >= 22 && c <= 28)) continue;
    if (withOrange && leftOrange !== want) continue;
    break;
  }
  const side = new Array(n).fill(0);
  const slot = new Array(n).fill(0);
  order.forEach((i, k) => {
    side[i] = k < 100 ? 0 : 1;
    slot[i] = k % 100;
  });
  const p0 = scatter(n, study, 5);
  const pL = scatter(100, L, 6);
  const pR = scatter(100, Rr, 8);
  const rnd = mulberry32(31);
  return {
    color,
    orange: color.map((_, i) => orangeSet.has(i)),
    p0,
    p1: color.map((_, i) => (side[i] === 0 ? pL[slot[i]] : pR[slot[i]])),
    delay: color.map(() => rnd()),
    jx: color.map(() => (rnd() - 0.5) * 150),
    jy: color.map(() => (rnd() - 0.5) * 110),
    leftOrange,
  };
};

const INTRO_STUDY: R = { x: 160, y: 330, w: 1600, h: 380 };
const S1B_STUDY: R = { x: 160, y: 270, w: 1600, h: 280 };
const INTRO = buildShuf(INTRO_STUDY, false, 0);
const S1B = buildShuf(S1B_STUDY, true, 19);
const S1B_LEFT = S1B.leftOrange;
const S1B_RIGHT = 40 - S1B.leftOrange;

const ShuffleDots: React.FC<{ m: Shuf; s: number; r: number; orangeO?: number }> = ({ m, s, r, orangeO = 0 }) => (
  <>
    {m.p0.map((p0, i) => {
      const e = smooth(unit((s - m.delay[i] * 0.4) / 0.6));
      const sw = Math.sin(Math.PI * e);
      const q = m.p1[i];
      const x = lerp(p0[0], q[0], e) + sw * m.jx[i];
      const y = lerp(p0[1], q[1], e) + sw * m.jy[i];
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={AGE[m.color[i]]} />
          {m.orange[i] && orangeO > 0 && <circle cx={x} cy={y} r={r * 1.3} fill={ORANGE} opacity={orangeO} />}
        </g>
      );
    })}
  </>
);

export const Box: React.FC<{ rc: R; stroke?: string; o?: number; dash?: boolean; w?: number; fill?: string; rx?: number }> = ({ rc, stroke = C.line, o = 1, dash, w = 5, fill = C.card, rx = 22 }) =>
  o <= 0 ? null : <rect x={rc.x} y={rc.y} width={rc.w} height={rc.h} rx={rx} fill={fill} stroke={stroke} strokeWidth={w} strokeDasharray={dash ? '18 12' : undefined} opacity={o} />;

export const Label: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ x, y, text, size = 38, color = C.ink, o = 1, anchor = 'start', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={x} y={y - (text.split('\n').length - 1) * size * 1.05} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor}>
      {text.split('\n').map((t, k) => <tspan key={k} x={x} dy={k === 0 ? 0 : size * 1.05}>{t}</tspan>)}
    </text>
  );

// ----- B: camp -> study -> two groups (question, sol1, variant) -----
type Crowd = { color: number[]; sel: number[]; pc: Pt[]; ps: Pt[]; pg: Pt[]; delay: number[]; eager: boolean[]; study: R };
export const buildCrowd = (camp: R, study: R, nCamp: number, nSel: number, nLeft: number, seed: number, eagerMode: boolean): Crowd => {
  const rnd = mulberry32(seed);
  const color = Array.from({ length: nCamp }, () => Math.floor(rnd() * 4));
  const sel = shuffled(nCamp, seed + 1).slice(0, nSel);
  const [L, Rr] = groupRects(study);
  const eager = new Array(nSel).fill(false);
  let leftSet: number[] = [];
  if (eagerMode) {
    const o = shuffled(nSel, seed + 5);
    const eg = o.slice(0, 9);
    eg.forEach((j) => (eager[j] = true));
    const rest = o.slice(9);
    leftSet = [...eg.slice(0, 8), ...rest.slice(0, nLeft - 8)];
  } else {
    const cnt = [0, 0, 0, 0];
    sel.forEach((i) => cnt[color[i]]++);
    for (let s2 = 1; s2 < 4000; s2++) {
      const o = shuffled(nSel, seed * 13 + s2);
      const lc = [0, 0, 0, 0];
      o.slice(0, nLeft).forEach((j) => lc[color[sel[j]]]++);
      leftSet = o.slice(0, nLeft);
      if (lc.every((c, k) => Math.abs(c - cnt[k] / 2) <= 1.2)) break;
    }
  }
  const isLeft = new Set(leftSet);
  const pL = scatter(nLeft, L, seed + 2);
  const pR = scatter(nSel - nLeft, Rr, seed + 3);
  let a = 0;
  let b = 0;
  const pg: Pt[] = sel.map((_, j) => (isLeft.has(j) ? pL[a++] : pR[b++]));
  const dr = mulberry32(seed + 9);
  return { color, sel, pc: scatter(nCamp, camp, seed + 4), ps: scatter(nSel, study, seed + 6), pg, delay: sel.map(() => dr()), eager, study };
};

const Q_CAMP: R = { x: 50, y: 150, w: 480, h: 120 };
const Q_STUDY: R = { x: 50, y: 345, w: 480, h: 100 };
const S1_CAMP: R = { x: 100, y: 235, w: 780, h: 290 };
const S1_STUDY: R = { x: 100, y: 625, w: 780, h: 185 };
const V_CAMP: R = { x: 90, y: 200, w: 780, h: 190 };
const V_STUDY: R = { x: 90, y: 500, w: 780, h: 220 };
const CQ = buildCrowd(Q_CAMP, Q_STUDY, 300, 40, 20, 11, false);
const CS1 = buildCrowd(S1_CAMP, S1_STUDY, 300, 40, 20, 11, false);
const CV = buildCrowd(V_CAMP, V_STUDY, 300, 30, 12, 21, true);

export const CrowdFig: React.FC<{
  m: Crowd; camp: R; lift: number; split: number; hi?: number; r: number; rs: number; ls: number;
  campLabel: string; studyLabel: string; groupLabels: [string, string]; groupColors: [string, string]; labelsO?: number; book?: number; studyBox?: number;
}> = ({ m, camp, lift, split, hi = 0, r, rs, ls, campLabel, studyLabel, groupLabels, groupColors, labelsO = 1, book = 0, studyBox = 1 }) => {
  const [L, Rr] = groupRects(m.study);
  const selIdx = new Map(m.sel.map((i, j) => [i, j]));
  const labY = m.study.y - 14;
  return (
    <>
      <Box rc={camp} />
      <Label x={camp.x} y={camp.y - 14} text={campLabel} size={ls} o={labelsO} />
      <Box rc={m.study} o={lift * (1 - split) * studyBox} />
      <Box rc={L} stroke={groupColors[0]} o={split} />
      <Box rc={Rr} stroke={groupColors[1]} o={split} />
      <Label x={m.study.x} y={labY} text={studyLabel} size={ls} o={lift * (1 - Math.min(1, split * 6)) * labelsO * studyBox} />
      <Label x={L.x} y={labY} text={groupLabels[0]} size={ls} color={groupColors[0]} o={split * labelsO} />
      <Label x={Rr.x} y={labY} text={groupLabels[1]} size={ls} color={groupColors[1]} o={split * labelsO} />
      {m.pc.map((p, i) => {
        const j = selIdx.get(i);
        if (j === undefined) return <circle key={i} cx={p[0]} cy={p[1]} r={r} fill={AGE[m.color[i]]} opacity={0.9} />;
        return (
          <g key={i}>
            <circle cx={p[0]} cy={p[1]} r={r} fill={AGE[m.color[i]]} opacity={lift > 0 ? 0.2 : 0.9} />
            {hi > 0 && lift <= 0 && <circle cx={p[0]} cy={p[1]} r={r * 2.1} fill="none" stroke={VIO} strokeWidth={Math.max(2, r * 0.6)} opacity={hi} />}
          </g>
        );
      })}
      {m.sel.map((i, j) => {
        if (lift <= 0) return null;
        const e1 = smooth(unit((lift - m.delay[j] * 0.3) / 0.7));
        const e2 = smooth(unit((split - m.delay[j] * 0.4) / 0.6));
        const p1: Pt = [lerp(m.pc[i][0], m.ps[j][0], e1), lerp(m.pc[i][1], m.ps[j][1], e1) - Math.sin(Math.PI * e1) * 36];
        const x = lerp(p1[0], m.pg[j][0], e2);
        const y = lerp(p1[1], m.pg[j][1], e2);
        const rr = lerp(r, rs, e1);
        return (
          <g key={`s${i}`}>
            <circle cx={x} cy={y} r={rr} fill={AGE[m.color[i]]} stroke={C.card} strokeWidth={2} />
            {m.eager[j] && book > 0 && (
              <g opacity={book} transform={`translate(${x - rr * 1.3} ${y - rr * 3.3})`}>
                <rect x={0} y={rr * 1.1} width={rr * 2.8} height={rr * 0.8} rx={2} fill={C.amber} />
                <rect x={rr * 0.2} y={0} width={rr * 2.4} height={rr * 0.9} rx={2} fill={C.red} />
              </g>
            )}
          </g>
        );
      })}
    </>
  );
};

// ---------- choice cards ----------
const CARDS = [
  { l: 'A', name: 'This camp, likely cause', full: 'For campers at this camp, the new routine likely lowers the number of injuries.' },
  { l: 'B', name: 'All 1,500 campers', full: 'The result likely applies to all 1,500 campers at the camp.' },
  { l: 'C', name: 'Every age, whole country', full: 'The new routine would lower injuries for athletes of every age in the country.' },
  { l: 'D', name: 'Not just luck', full: 'The difference is not likely due only to which campers ended up in each group.' },
];
const VCARDS = [
  { l: 'A', name: 'Club causes more reading' },
  { l: 'B', name: 'All 3,000 members: club members likely read more' },
  { l: 'C', name: 'Every library in the country' },
  { l: 'D', name: 'Gap not likely due to who chose' },
];

export const Mk: React.FC<{ kind: 'ok' | 'no'; at: number; x: number; y: number; size?: number }> = ({ kind, at: s, x, y, size = 64 }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  if (f < s) return null;
  const col = kind === 'ok' ? C.green : C.red;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})` }}>
      <circle cx={32} cy={32} r={32} fill={col} />
      {kind === 'ok' ? <path d="M17 33 L28 44 L47 21" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

type CardProps = {
  i: number; x: number; y: number; w: number; h: number; start: number; names?: { l: string; name: string }[]; nameSize?: number;
  sentence?: string; sent?: number; hl?: number; mark?: { kind: 'ok' | 'no'; at: number }; tag?: { text: string; at: number; color: string }; red?: number; sentSize?: number;
};
const Card: React.FC<CardProps> = ({ i, x, y, w, h, start, names = CARDS, nameSize = 44, sentence, sent = 0, hl = 0, mark, tag, red = 0, sentSize = 30 }) => {
  const f = useCurrentFrame();
  const c = names[i];
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 18px', border: `6px solid ${red > 0 ? C.red : hl > 0 ? VIO : C.line}`, boxShadow: red > 0 ? '0 8px 28px rgba(239,67,67,0.25)' : '0 6px 20px rgba(30,40,80,0.07)', display: 'flex', flexWrap: 'wrap', gap: '0 14px', alignContent: 'flex-start', overflow: 'hidden', ...fadeUp(f, start, 12) }}>
        <div style={{ flex: 'none', width: 56, height: 56, borderRadius: 28, background: C.violetSoft, color: VIO, fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c.l}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: nameSize, fontWeight: 900, lineHeight: 1.12 }}>{c.name}</div>
        </div>
        {sentence && sent > 0 && <div style={{ flexBasis: '100%', marginTop: 8, fontSize: sentSize, fontWeight: 600, lineHeight: 1.25, color: C.ink, opacity: sent }}>{sentence}</div>}
      </div>
      {mark && <Mk kind={mark.kind} at={mark.at} x={x + w - 54} y={y - 26} />}
      {tag && f >= tag.at && (
        <div style={{ position: 'absolute', left: x, top: y + h + 12, width: w, textAlign: 'center', fontSize: 34, fontWeight: 900, color: tag.color, whiteSpace: 'nowrap', ...fadeUp(f, tag.at, 10) }}>{tag.text}</div>
      )}
    </>
  );
};

const CARD_W = 410;
const cardX = (i: number) => 100 + i * 436;

// ---------- prompt ----------
const Prompt: React.FC<{ x: number; y: number; w: number; size: number; f: number; start?: number; mark?: number; red?: number }> = ({ x, y, w, size, f, start = 0, mark = 1e9, red = 1e9 }) => {
  const p = ease(f, red, 22);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      A sports camp picked 200 of its 1,500 campers at random. Half of the 200 were assigned at random to a new stretching routine, and the other half kept the usual warm-up. Over the summer, the stretching group had far fewer injuries. Which claim{' '}
      {red < 1e8 ? (
        <span style={{ fontWeight: 900, backgroundImage: `linear-gradient(${C.red}, ${C.red})`, backgroundSize: `${p * 100}% 6px`, backgroundPosition: '0 100%', backgroundRepeat: 'no-repeat' }}>
          can <span style={{ color: C.red }}>NOT</span> be supported
        </span>
      ) : (
        <Mark on={mark}>
          can <b>NOT</b> be supported
        </Mark>
      )}{' '}
      by this study?
    </div>
  );
};

// ---------- pot and spoon ----------
const PotSpoon: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <path d="M40 110 H290 V215 Q290 260 245 260 H85 Q40 260 40 215 Z" fill="#d7dbe8" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    <rect x={28} y={96} width={274} height={26} rx={13} fill="#c4c9db" stroke={C.ink} strokeWidth={6} />
    <path d="M40 150 H10 M290 150 H320" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
    {scatter(14, { x: 70, y: 150, w: 190, h: 90 }, 4).map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={11} fill={AGE[k % 4]} />)}
    <path d="M285 -20 L215 118" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
    <ellipse cx={205} cy={132} rx={34} ry={20} transform="rotate(-62 205 132)" fill="#fff" stroke={C.ink} strokeWidth={6} />
    {[0, 1, 2].map((k) => <circle key={k} cx={200 + k * 8} cy={126 + k * 6} r={8} fill={AGE[(k + 1) % 4]} />)}
  </g>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = ease(f, at(scene, 0, 0.14), 90);
  const [L, Rr] = groupRects(INTRO_STUDY);
  const tag = ease(f, at(scene, 0, 0.6), 14);
  const chip = ease(f, at(scene, 1, 0.55), 14);
  return (
    <>
      <Stage>
        <Box rc={INTRO_STUDY} o={1 - s} />
        <Label x={INTRO_STUDY.x} y={INTRO_STUDY.y - 16} text="Study · 200" size={46} o={1 - s} />
        <Box rc={L} stroke={GREEN} o={s} />
        <Box rc={Rr} stroke={VIO} o={s} />
        <Label x={L.x} y={L.y - 16} text="Stretching · 100" size={46} color={GREEN} o={s} />
        <Label x={Rr.x} y={Rr.y - 16} text="Usual warm-up · 100" size={46} color={VIO} o={s} />
        <ShuffleDots m={INTRO} s={s} r={11} />
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 745, display: 'flex', justifyContent: 'center', opacity: tag, transform: `translateY(${(1 - tag) * 20}px)` }}>
        <div style={{ background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '8px 40px', fontSize: 46, fontWeight: 800, color: C.muted }}>chance only · nothing measured</div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 105, display: 'flex', justifyContent: 'center', opacity: chip, transform: `scale(${0.9 + 0.1 * chip})` }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '8px 46px', fontSize: 58, fontWeight: 900 }}>Which claim goes too far?</div>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = ease(f, at(scene, 1, 0.5), 45);
  const split = ease(f, at(scene, 2, 0.55), 45);
  const tag = ease(f, at(scene, 3, 0.4), 12);
  const hi = ease(f, at(scene, 1, 0.1), 10);
  const reading = (i: number) => {
    const a = at(scene, 5 + i, 0);
    const b = at(scene, 6 + i, 0);
    return ease(f, a, 10) * (1 - ease(f, b, 10));
  };
  return (
    <>
      <Stage>
        <CrowdFig m={CQ} camp={Q_CAMP} lift={lift} split={split} hi={hi} r={3.6} rs={6} ls={30}
          campLabel="CAMP · 1,500 campers" studyLabel="Study · 200" groupLabels={['Stretching\n100', 'Usual warm-up\n100']} groupColors={[GREEN, VIO]} />
      </Stage>
      <div style={{ position: 'absolute', left: 50, top: 452, fontSize: 32, fontWeight: 900, color: GREEN, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 3, 0.4)), opacity: tag }}>↑ far fewer injuries</div>
      <Prompt x={560} y={195} w={1290} size={36} f={f} start={4} mark={at(scene, 4, 0.5)} />
      <div style={{ position: 'absolute', left: 560, top: 96, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 9, 0.05)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 72, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 36, fontWeight: 700, color: C.muted, marginLeft: 20 }}>your math tutor</span>
      </div>
      {CARDS.map((c, i) => {
        const rd = reading(i);
        return <Card key={i} i={i} x={cardX(i)} y={505} w={CARD_W} h={180 + ([105, 70, 160, 65][i]) * rd} start={at(scene, 1, 0.3) + i * 4} sentence={c.full} sent={rd} hl={rd > 0.1 ? 1 : 0} />;
      })}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Prompt x={100} y={150} w={1720} size={40} f={f} red={at(scene, 0, 0.12)} />
      <div style={{ position: 'absolute', left: 100, top: 445, whiteSpace: 'nowrap', background: VIO, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 48, fontWeight: 900, ...fadeUp(f, at(scene, 0, 0.4)) }}>
        3 are backed · find the 1 that isn't
      </div>
      {CARDS.map((_, i) => <Card key={i} i={i} x={cardX(i)} y={580} w={CARD_W} h={170} start={at(scene, 1, 0.05) + i * 6} />)}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Prompt x={100} y={140} w={1040} size={34} f={f} start={2} mark={1e9} />
      {CARDS.map((_, i) => <Card key={i} i={i} x={100 + (i % 2) * 530} y={545 + Math.floor(i / 2) * 150} w={510} h={132} start={6 + i * 3} />)}
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

const Header: React.FC<{ text: string; f: number; start: number }> = ({ text, f, start }) => (
  <div style={{ position: 'absolute', left: 100, top: 120, whiteSpace: 'nowrap', fontSize: 50, fontWeight: 900, color: VIO, ...fadeUp(f, start) }}>{text}</div>
);

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = ease(f, at(scene, 1, 0.45), 50);
  const arrowO = ease(f, at(scene, 1, 0.35), 10);
  const pot = ease(f, at(scene, 2, 0.35), 14);
  const bound = ease(f, at(scene, 3, 0.3), 16);
  return (
    <>
      <Header text="Q1: Who was sampled? How?" f={f} start={4} />
      <Stage>
        <CrowdFig m={CS1} camp={S1_CAMP} lift={lift} split={0} r={5.5} rs={9} ls={34}
          campLabel="CAMP · 1,500 campers" studyLabel="Study · 200" groupLabels={['', '']} groupColors={[GREEN, VIO]} />
        <g opacity={arrowO}>
          <path d="M490 548 V606" stroke={VIO} strokeWidth={9} strokeLinecap="round" />
          <path d="M470 590 L490 612 L510 590" stroke={VIO} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <Label x={525} y={590} text="at random" size={40} color={VIO} o={arrowO} />
        <rect x={S1_CAMP.x - 18} y={S1_CAMP.y - 56} width={S1_CAMP.w + 36} height={S1_CAMP.h + 76} rx={30} fill="none" stroke={C.amber} strokeWidth={7} strokeDasharray="22 14" opacity={bound} />
        <PotSpoon x={1030} y={215} o={pot} />
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 520, width: 800, fontSize: 52, fontWeight: 800, lineHeight: 1.25, ...fadeUp(f, at(scene, 2, 0.45)) }}>
        random sample = <span style={{ color: GREEN }}>a fair taste</span> of the camp
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 690, width: 870, boxSizing: 'border-box', background: C.card, border: `6px dashed ${C.amber}`, borderRadius: 26, padding: '12px 24px', fontSize: 40, whiteSpace: 'nowrap', fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, at(scene, 3, 0.3)) }}>
        result reaches: <span style={{ color: C.amber }}>this camp (all 1,500)</span>
      </div>
    </>
  );
};

const S1B_L: R = groupRects(S1B_STUDY)[0];
const S1B_R: R = groupRects(S1B_STUDY)[1];

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const orange = ease(f, at(scene, 1, 0.3), 14);
  const s = ease(f, at(scene, 1, 0.66), 90);
  const cnt = ease(f, at(scene, 2, 0.1), 12);
  const band = ease(f, at(scene, 2, 0.35), 16);
  const lop = ease(f, at(scene, 3, 0.3), 14);
  const gone = ease(f, at(scene, 4, 0.05), 10);
  const last = ease(f, at(scene, 4, 0.2), 14);
  const bx = (v: number) => 160 + v * 19;
  const ry = 745;
  return (
    <>
      <Header text="Q2: Who got the stretching? Random draw → random assignment" f={f} start={4} />
      <Stage>
        <Box rc={S1B_STUDY} o={1 - s} />
        <Label x={S1B_STUDY.x} y={S1B_STUDY.y - 14} text="Study · 200" size={40} o={1 - s} />
        <Box rc={S1B_L} stroke={GREEN} o={s} />
        <Box rc={S1B_R} stroke={VIO} o={s} />
        <Label x={S1B_L.x} y={S1B_L.y - 14} text="Stretching · 100" size={40} color={GREEN} o={s} />
        <Label x={S1B_R.x} y={S1B_R.y - 14} text="Usual warm-up · 100" size={40} color={VIO} o={s} />
        <ShuffleDots m={S1B} s={s} r={9.5} orangeO={orange} />
        {/* range bar 14 ... 26 */}
        <g opacity={band * (1 - gone)}>
          <line x1={bx(0)} y1={ry} x2={bx(40)} y2={ry} stroke={C.line} strokeWidth={12} strokeLinecap="round" />
          <line x1={bx(14)} y1={ry} x2={bx(26)} y2={ry} stroke={GREEN} strokeWidth={16} strokeLinecap="round" />
          <circle cx={bx(S1B_LEFT)} cy={ry} r={15} fill={ORANGE} stroke="#fff" strokeWidth={4} />
          <Label x={bx(14)} y={ry + 62} text="14" size={48} anchor="middle" />
          <Label x={bx(26)} y={ry + 62} text="26" size={48} anchor="middle" />
          <Label x={bx(0)} y={ry + 62} text="0" size={40} anchor="middle" color={C.muted} />
          <Label x={bx(40)} y={ry + 62} text="40" size={40} anchor="middle" color={C.muted} />
        </g>
        <g opacity={lop * (1 - gone)}>
          <circle cx={bx(10)} cy={ry} r={15} fill={C.red} stroke="#fff" strokeWidth={4} />
          <Label x={bx(10)} y={ry + 62} text="10" size={48} anchor="middle" color={C.red} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 160, top: 650, whiteSpace: 'nowrap', fontSize: 44, fontWeight: 900, color: GREEN, opacity: band * (1 - gone) }}>≈ 98 shuffles in 100</div>
      <div style={{ position: 'absolute', left: 1010, top: 648, whiteSpace: 'nowrap', opacity: lop * 0.7 * (1 - gone) }}>
        <div style={{ fontSize: 66, fontWeight: 900, color: C.red }}>10 | 30</div>
        <div style={{ fontSize: 44, fontWeight: 800, color: C.red }}>fewer than 1 in 1,000</div>
      </div>
      {[[S1B_L, S1B_LEFT], [S1B_R, S1B_RIGHT]].map(([rc, n], k) => (
        <div key={k} style={{ position: 'absolute', left: (rc as R).x, width: (rc as R).w, top: S1B_STUDY.y + S1B_STUDY.h + 14, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 16, opacity: cnt * (1 - 0.0) }}>
          <span style={{ width: 22, height: 22, borderRadius: 11, background: ORANGE, display: 'inline-block', alignSelf: 'center' }} />
          <span style={{ fontSize: 64, fontWeight: 900 }}>{n as number}</span>
          <span style={{ fontSize: 38, fontWeight: 800, color: C.muted }}>hurt easily</span>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 160, top: 700, width: 1600, boxSizing: 'border-box', background: C.card, border: `6px solid ${GREEN}`, borderRadius: 28, padding: '14px 36px', fontSize: 46, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, at(scene, 4, 0.2)), opacity: last }}>
        groups start alike → far fewer injuries points to the routine <span style={{ color: GREEN }}>(likely cause)</span>
      </div>
    </>
  );
};

// ----- people icons for the country picture -----
const People: React.FC<{ x: number; y: number; n: number; color: string; label: string; o: number }> = ({ x, y, n, color, label, o }) => (
  <g opacity={o}>
    {Array.from({ length: n }, (_, k) => {
      const px = x + (k - (n - 1) / 2) * 44;
      return (
        <g key={k}>
          <circle cx={px} cy={y - 26} r={14} fill={color} />
          <path d={`M${px - 17} ${y + 18} Q${px - 17} ${y - 8} ${px} ${y - 8} Q${px + 17} ${y - 8} ${px + 17} ${y + 18} Z`} fill={color} />
        </g>
      );
    })}
    <Label x={x} y={y + 62} text={label} size={38} anchor="middle" />
  </g>
);

export const COUNTRY = 'M250 560 C250 430 430 380 650 400 C860 360 1190 380 1430 430 C1570 470 1570 650 1490 730 C1390 810 1080 830 820 820 C560 830 300 790 250 700 Z';
const CAMP_BIG: R = { x: 260, y: 420, w: 480, h: 300 };

const Sol1c: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const zoom = ease(f, at(scene, 2, 0.05), 30);
  const sc = lerp(1, 0.46, zoom);
  const tx = lerp(0, 395, zoom);
  const ty = lerp(0, 228, zoom);
  const country = ease(f, at(scene, 2, 0.1), 24);
  const ppl = ease(f, at(scene, 2, 0.5), 18);
  const arrow = ease(f, at(scene, 2, 0.75), 16);
  const camp = shuffled(1, 1) && scatter(150, CAMP_BIG, 3);
  const red = ease(f, at(scene, 3, 0.0), 10);
  return (
    <>
      <Stage>
        <g transform="translate(103 48) scale(0.88)">
        <path d={COUNTRY} fill="#e9eef9" stroke="#c6d1ea" strokeWidth={6} opacity={country} />
        <Label x={900} y={812} text="the whole country" size={34} color={C.muted} o={ppl} anchor="middle" />
        <g transform={`translate(${tx} ${ty}) scale(${sc})`}>
          <Box rc={CAMP_BIG} />
          {camp.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={6} fill={AGE[i % 4]} opacity={0.9} />)}
          <rect x={CAMP_BIG.x - 18} y={CAMP_BIG.y - 18} width={CAMP_BIG.w + 36} height={CAMP_BIG.h + 36} rx={30} fill="none" stroke={C.amber} strokeWidth={7 / sc} strokeDasharray="22 14" />
        </g>
        <Label x={tx + 500 * sc} y={ty + 738 * sc + 44} text="this camp" size={34} color={C.amber} anchor="middle" />
        <People x={360} y={640} n={4} color="#7aa0d6" label="adults" o={ppl} />
        <People x={1280} y={600} n={4} color="#d98c5f" label="pros" o={ppl} />
        <People x={960} y={700} n={5} color="#8a6fd0" label="other camps" o={ppl} />
        </g>
        <g opacity={arrow}>
          <path d="M1177 375 V520" stroke={C.red} strokeWidth={10} strokeLinecap="round" strokeDasharray="1 0" />
          <path d="M1152 495 L1177 530 L1202 495" stroke={C.red} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      {CARDS.map((_, i) => (
        <Card key={i} i={i} x={cardX(i)} y={125} w={CARD_W} h={178} start={2 + i * 3}
          red={i === 2 ? red : 0}
          mark={i === 0 ? { kind: 'ok', at: at(scene, 0, 0.25) } : i === 1 ? { kind: 'ok', at: at(scene, 1, 0.5) } : i === 2 ? { kind: 'no', at: at(scene, 3, 0.55) } : { kind: 'ok', at: at(scene, 0, 0.75) }}
          tag={i === 0 ? { text: 'Q1 ✓  Q2 ✓', at: at(scene, 0, 0.3), color: C.green } : i === 3 ? { text: 'Q2 ✓', at: at(scene, 0, 0.8), color: C.green } : i === 1 ? { text: 'Q1 ✓, no cause claim', at: at(scene, 1, 0.55), color: C.green } : i === 2 ? { text: 'can NOT be supported', at: at(scene, 3, 0.1), color: C.red } : undefined} />
      ))}
      <Answer x={1730} y={620} value="C" start={at(scene, 3, 0.9)} chime={CHIME} />
      <Confetti x={1730} y={620} start={at(scene, 3, 0.9)} seed={13} />
    </>
  );
};

// ----- the 2×2 grid -----
const CELLS = [
  { a: 'cause ✓', b: 'for the whole camp', col: C.green },
  { a: 'link only', b: 'for the whole group', col: C.blue },
  { a: 'cause ✓', b: 'only the people studied', col: C.green },
  { a: 'link only', b: 'only the people studied', col: C.blue },
];
const Grid: React.FC<{ f: number; x: number; y: number; cw: number; ch: number; fs: number; hs: number; frame: number; axes: number; cells: number[]; hi?: number; camp?: number; tl?: string }> = ({ f, x, y, cw, ch, fs, hs, frame, axes, cells, hi = -1, camp = 0, tl }) => (
  <>
    <div style={{ position: 'absolute', left: x, width: cw * 2, top: y - 190, textAlign: 'center', fontSize: hs, fontWeight: 900, color: VIO, ...fadeUp(f, axes) }}>Random assignment?</div>
    {['Yes', 'No'].map((t, k) => <div key={t} style={{ position: 'absolute', left: x + k * cw, width: cw, top: y - 120, textAlign: 'center', fontSize: hs + 12, fontWeight: 900, ...fadeUp(f, axes + 4 + k * 4) }}>{t}</div>)}
    {['Yes', 'No'].map((t, k) => (
      <div key={t} style={{ position: 'absolute', left: x - cw * 0.5 - 65, width: cw * 0.5 + 20, top: y + k * ch + ch / 2 - 62, textAlign: 'right', ...fadeUp(f, axes + 8 + k * 4) }}>
        <div style={{ fontSize: hs - 6, fontWeight: 900, color: GREEN, lineHeight: 1.1 }}>Random sample?</div>
        <div style={{ fontSize: hs + 12, fontWeight: 900 }}>{t}</div>
      </div>
    ))}
    {CELLS.map((c, i) => {
      const cx = x + (i % 2) * cw;
      const cy = y + Math.floor(i / 2) * ch;
      const o = cells[i];
      return (
        <div key={i} style={{ position: 'absolute', left: cx + 6, top: cy + 6, width: cw - 12, height: ch - 12, boxSizing: 'border-box', borderRadius: 26, border: `${hi === i ? 10 : 5}px solid ${hi === i ? C.amber : o > 0 ? c.col : C.line}`, background: o > 0 && i === 0 ? 'rgba(33,196,93,0.16)' : C.card, boxShadow: hi === i ? '0 0 0 8px rgba(245,159,10,0.25)' : '0 6px 18px rgba(30,40,80,0.06)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, opacity: frame }}>
          <div style={{ opacity: o, fontSize: fs + 6, fontWeight: 900, color: c.col }}>{c.a}</div>
          <div style={{ opacity: o, fontSize: fs, fontWeight: 800, textAlign: 'center', lineHeight: 1.15, padding: '0 10px' }}>{i === 0 && tl ? tl : c.b}</div>
        </div>
      );
    })}
    {camp > 0 && (
      <div style={{ position: 'absolute', left: x + 14, top: y + ch - 74, display: 'flex', alignItems: 'center', gap: 10, opacity: camp }}>
        <svg width={56} height={44} viewBox="0 0 56 44">{scatter(12, { x: 4, y: 4, w: 48, h: 36 }, 2).map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={5} fill={AGE[k % 4]} />)}</svg>
        <span style={{ fontSize: 32, fontWeight: 900, color: C.green }}>← our camp</span>
      </div>
    )}
  </>
);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gx = 520;
  const gy = 335;
  const cw = 430;
  const ch = 235;
  const frame = ease(f, at(scene, 0, 0.35), 16);
  const axes = at(scene, 1, 0.1);
  const cells = [2, 3, 4, 5].map((l) => ease(f, at(scene, l, 0.3), 14));
  const edge = ease(f, at(scene, 6, 0.1), 14);
  const slide = ease(f, at(scene, 6, 0.3), 36);
  const cx = lerp(1930, 1430, slide);
  const stopped = f >= at(scene, 6, 0.3) + 36;
  const badge = ease(f, at(scene, 7, 0.3), 14);
  return (
    <>
      <Grid f={f} x={gx} y={gy} cw={cw} ch={ch} fs={34} hs={42} frame={frame} axes={axes} cells={cells} camp={cells[0]} />
      <Stage>
        <rect x={gx - 14} y={gy - 14} width={cw * 2 + 28} height={ch * 2 + 28} rx={34} fill="none" stroke={C.amber} strokeWidth={8} strokeDasharray="24 14" opacity={edge} />
      </Stage>
      <div style={{ position: 'absolute', left: 1430, top: 520, fontSize: 38, fontWeight: 900, color: C.amber, whiteSpace: 'nowrap', opacity: edge }}>← camp's edge</div>
      <div style={{ position: 'absolute', left: cx, top: 340, width: 430, height: 150, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '12px 18px', border: `6px solid ${stopped ? C.red : C.line}`, display: 'flex', gap: 14, alignItems: 'flex-start', boxShadow: '0 6px 20px rgba(30,40,80,0.1)', opacity: slide > 0 ? 1 : 0 }}>
        <div style={{ flex: 'none', width: 56, height: 56, borderRadius: 28, background: C.violetSoft, color: VIO, fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>C</div>
        <div style={{ fontSize: 44, fontWeight: 900, lineHeight: 1.12 }}>Every age, whole country</div>
      </div>
      {stopped && <Mk kind="no" at={at(scene, 6, 0.3) + 36} x={cx + 430 - 54} y={340 - 26} />}
      <div style={{ position: 'absolute', left: 1430, top: 640, width: 430, boxSizing: 'border-box', background: C.card, border: `6px solid ${GREEN}`, borderRadius: 26, padding: '12px 22px', fontSize: 40, fontWeight: 900, lineHeight: 1.25, opacity: badge, transform: `translateY(${(1 - badge) * 20}px)` }}>
        cause words + who words → <span style={{ color: GREEN }}>sketch the grid</span>
      </div>
    </>
  );
};

// ----- traps -----
const TRAP_X = [100, 690, 1280];
const Stamp: React.FC<{ o: number }> = ({ o }) => (
  <div style={{ position: 'absolute', right: 14, top: -34, background: C.card, transform: 'rotate(-5deg)', border: `6px solid ${C.green}`, color: C.green, borderRadius: 14, padding: '2px 14px', fontSize: 34, fontWeight: 900, letterSpacing: 2, opacity: o }}>✓ BACKED</div>
);
const TrapCard: React.FC<{ k: number; i: number; start: number; stamp: number; children: React.ReactNode }> = ({ k, i, start, stamp, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: TRAP_X[k], top: 225, width: 560, height: 410, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${C.line}`, padding: '18px 24px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <div style={{ flex: 'none', width: 56, height: 56, borderRadius: 28, background: C.violetSoft, color: VIO, fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{CARDS[i].l}</div>
        <div style={{ fontSize: 40, fontWeight: 900, lineHeight: 1.1, width: 240 }}>{CARDS[i].name}</div>
      </div>
      <Stamp o={stamp} />
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = (d: number) => ease(f, at(scene, 0, 0.25) + d, 10);
  const noT = ease(f, at(scene, 0, 0.55), 12);
  const line = (l: number, t = 0.3) => fadeUp(f, at(scene, l, t));
  const hiD = at(scene, 3, 0.5);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 105, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, opacity: noT, transform: `scale(${0.92 + 0.08 * noT})` }}>
        <div style={{ fontSize: 58, fontWeight: 900 }}>Backed claims are</div>
        <div style={{ background: C.red, color: '#fff', borderRadius: 24, padding: '0 36px', fontSize: 72, fontWeight: 900, letterSpacing: 4 }}>NOT</div>
        <div style={{ fontSize: 58, fontWeight: 900 }}>the answer</div>
      </div>
      <TrapCard k={0} i={0} start={at(scene, 0, 0.1)} stamp={st(0)}>
        <div style={{ marginTop: 44, fontSize: 36, fontWeight: 800, color: C.red, lineHeight: 1.2, ...line(1) }}>trap: “studies can't show cause”</div>
        <div style={{ marginTop: 22, fontSize: 38, fontWeight: 800, lineHeight: 1.2, ...line(1, 0.65) }}>random assignment → <span style={{ color: GREEN }}>cause</span> · and it says <i>likely</i></div>
      </TrapCard>
      <TrapCard k={1} i={1} start={at(scene, 0, 0.2)} stamp={st(6)}>
        <div style={{ marginTop: 44, fontSize: 36, fontWeight: 800, color: C.red, lineHeight: 1.2, ...line(2) }}>trap: “200 is too few”</div>
        <div style={{ marginTop: 22, fontSize: 38, fontWeight: 800, lineHeight: 1.2, ...line(2, 0.65) }}>random sample of 200 = <span style={{ color: GREEN }}>a fair picture</span> of the camp</div>
      </TrapCard>
      <TrapCard k={2} i={3} start={at(scene, 0, 0.3)} stamp={st(12)}>
        <div style={{ marginTop: 28, fontSize: 32, fontWeight: 700, lineHeight: 1.25, ...line(3) }}>
          The difference is <Mark on={hiD}><b>not likely due only to</b></Mark> which campers ended up in each group.
        </div>
        <div style={{ marginTop: 18, fontSize: 38, fontWeight: 900, lineHeight: 1.2, ...line(4) }}>= probably not just a lucky split</div>
        <div style={{ marginTop: 6, fontSize: 36, fontWeight: 800, color: GREEN, ...line(4, 0.6) }}>← random assignment</div>
      </TrapCard>
      <div style={{ position: 'absolute', left: 100, top: 665, width: 1740, boxSizing: 'border-box', background: C.card, borderRadius: 28, borderLeft: `14px solid ${VIO}`, padding: '14px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...line(5, 0.1) }}>
        <div style={{ fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap' }}><span style={{ color: GREEN }}>random SAMPLING</span> → who it covers</div>
        <div style={{ fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap', marginTop: 4, ...line(5, 0.5) }}><span style={{ color: VIO }}>random ASSIGNMENT</span> → cause?</div>
      </div>
    </>
  );
};

// ----- variant -----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = ease(f, at(scene, 1, 0.3), 45);
  const split = ease(f, at(scene, 1, 0.62), 60);
  const walk = ease(f, at(scene, 1, 0.6), 10) * (1 - ease(f, at(scene, 2, 0), 10));
  return (
    <>
      <Stage>
        <CrowdFig m={CV} camp={V_CAMP} lift={lift} split={split} r={5.5} rs={10} ls={36}
          campLabel="LIBRARY · 3,000 members" studyLabel="120 at random" groupLabels={['Club', 'No club']} groupColors={[C.blue, C.muted]} />
        <g opacity={walk}>
          <path d="M330 405 Q250 430 220 470" stroke={C.blue} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M630 405 Q710 430 740 470" stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
        <Label x={480} y={438} text="chose" size={40} color={C.ink} anchor="middle" o={walk} />
      </Stage>
      <div style={{ position: 'absolute', left: 990, top: 130, fontSize: 52, fontWeight: 900, color: C.blue, ...fadeUp(f, at(scene, 2, 0.2)) }}>club members read more books</div>
      <div style={{ position: 'absolute', left: 990, top: 215, fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 2, 0.5)) }}>
        Which claim <span style={{ color: C.green }}>CAN</span> be supported?
      </div>
      {VCARDS.map((_, i) => <Card key={i} i={i} x={990 + (i % 2) * 450} y={330 + Math.floor(i / 2) * 235} w={430} h={215} start={at(scene, 3, 0.1) + i * (i < 2 ? 8 : 0) + (i >= 2 ? at(scene, 4, 0.1) - at(scene, 3, 0.1) + (i - 2) * 8 : 0)} names={VCARDS} nameSize={38} />)}
    </>
  );
};

const VPause: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1040, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '26px 40px', fontSize: 38, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
        A library picked 120 of its 3,000 members at random. Each member chose whether to join a reading club. Club members read more books. Which claim <b style={{ color: C.green }}>CAN</b> be supported?
      </div>
      {VCARDS.map((_, i) => <Card key={i} i={i} x={100 + (i % 2) * 530} y={450 + Math.floor(i / 2) * 195} w={510} h={175} start={6 + i * 3} names={VCARDS} nameSize={38} />)}
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

const VS_CAMP: R = { x: 90, y: 190, w: 780, h: 190 };
const VS_STUDY: R = { x: 90, y: 510, w: 780, h: 210 };
const CVS = buildCrowd(VS_CAMP, VS_STUDY, 300, 30, 12, 21, true);

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bound = ease(f, at(scene, 0, 0.35), 16);
  const book = ease(f, at(scene, 1, 0.35), 14);
  const split = ease(f, at(scene, 1, 0.55), 70);
  const shown = 1 - ease(f, at(scene, 4, 0.05), 12);
  const grid = ease(f, at(scene, 4, 0.1), 16);
  return (
    <>
      <div style={{ opacity: shown }}>
        <Stage>
          <rect x={VS_CAMP.x - 18} y={VS_CAMP.y - 50} width={VS_CAMP.w + 36} height={VS_CAMP.h + 70} rx={30} fill="none" stroke={C.amber} strokeWidth={7} strokeDasharray="22 14" opacity={bound} />
          <CrowdFig m={CVS} camp={VS_CAMP} lift={1} split={split} r={5.5} rs={10} ls={36} book={book}
            campLabel="LIBRARY · 3,000 members" studyLabel="120 at random" groupLabels={['Club', 'No club']} groupColors={[C.blue, C.muted]} />
        </Stage>
        <div style={{ position: 'absolute', left: 90, top: 410, whiteSpace: 'nowrap', fontSize: 38, fontWeight: 900, color: C.amber, opacity: bound }}>result reaches: this library (all 3,000)</div>
        <div style={{ position: 'absolute', left: 90, top: 745, whiteSpace: 'nowrap', fontSize: 40, fontWeight: 900, opacity: ease(f, at(scene, 1, 0.1), 12) }}>
          random assignment? <span style={{ color: C.red }}>No: they chose</span>
        </div>
        <div style={{ position: 'absolute', left: 90, top: 800, whiteSpace: 'nowrap', fontSize: 38, fontWeight: 900, opacity: ease(f, at(scene, 2, 0.3), 14) }}>
          club could do nothing, gap still appears
        </div>
      </div>
      <div style={{ opacity: grid }}>
        <Grid f={f} x={300} y={370} cw={340} ch={190} fs={36} hs={40} frame={1} axes={-100} cells={[1, 1, 1, 1]} hi={1} tl="for the whole group" />
      </div>
      {VCARDS.map((_, i) => (
        <Card key={i} i={i} x={990} y={140 + i * 118} w={880} h={104} start={2 + i * 3} names={VCARDS} nameSize={38}
          mark={i === 2 ? { kind: 'no', at: at(scene, 0, 0.9) } : i === 0 ? { kind: 'no', at: at(scene, 2, 0.6) } : i === 3 ? { kind: 'no', at: at(scene, 3, 0.5) } : { kind: 'ok', at: at(scene, 4, 0.5) }} />
      ))}
      <Answer x={1730} y={725} value="B" start={at(scene, 4, 0.9)} chime={CHIME} />
      <Confetti x={1730} y={725} start={at(scene, 4, 0.9)} seed={7} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [
    { q: 'Who was sampled, and how?', a: 'who the result covers', color: GREEN, l: 1 },
    { q: 'Randomly assigned?', a: 'can you say cause?', color: VIO, l: 2 },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 190, top: 220 + i * 230, width: 1540, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '34px 50px', borderLeft: `14px solid ${r.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', whiteSpace: 'nowrap', ...fadeUp(f, at(scene, r.l, 0.1)) }}>
          <div style={{ fontSize: 54, fontWeight: 900, color: r.color }}>{r.q}</div>
          <div style={{ fontSize: 54, fontWeight: 800 }}>→ {r.a}</div>
        </div>
      ))}
      <SignOff start={at(scene, 3, 0.1)} text="Ask both questions!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  sol1b: Sol1b,
  sol1c: Sol1c,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: VPause,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="SAT-style · Level 5" /> : null;

// YouTube thumbnail: the camp split into two coloured groups with a "?" between; no letters, no grid, no map.
const THUMB_L: R = { x: 8, y: 150, w: 280, h: 400 };
const THUMB_R: R = { x: 392, y: 150, w: 280, h: 400 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="SAT Math Practice" lines={['Cause or', <span key="l" style={{ color: VIO }}>just luck?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Box rc={THUMB_L} stroke={GREEN} w={10} />
      <Box rc={THUMB_R} stroke={VIO} w={10} />
      {scatter(34, { x: 24, y: 168, w: 248, h: 364 }, 3).map((p, k) => <circle key={`a${k}`} cx={p[0]} cy={p[1]} r={17} fill={AGE[k % 4]} />)}
      {scatter(34, { x: 408, y: 168, w: 248, h: 364 }, 5).map((p, k) => <circle key={`b${k}`} cx={p[0]} cy={p[1]} r={17} fill={AGE[(k + 1) % 4]} />)}
      <text x={340} y={400} fill={C.amber} fontFamily={NUNITO} fontWeight={900} fontSize={190} textAnchor="middle">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
void fadeTo;
void interpolate;
void clamp;
void Text;
