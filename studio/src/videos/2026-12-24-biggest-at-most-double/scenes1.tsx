import { Sequence, useCurrentFrame } from 'remotion';
import { fadeUp, range } from '../../lib/anim';
import { Mark } from '../../lib/ui';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Arc, Bracket, Ch5, Chime, Chip, Head, Lbl, Mk, NEVER, px, QUESTION, seg, smallestState, Strip, Svg, Tally, TexAt, TICK, Toggles, type TS } from './parts';

const L = at;
export const X0 = 300;
export const COUNTS = [2, 4, 8, 16, 32, 64, 32, 16, 8, 4, 2, 1];

// ============================================================ intro
const QT = 240; // question card comes up before the intro ends (no new voice)
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SETS = [[2, 7, 11], [1, 5], [3, 4, 9, 12]];
  const ts = [L(scene, 0, 0.12), L(scene, 0, 0.4), L(scene, 0, 0.68)];
  const k = seg(f, ts);
  const live = k >= 0 && f < ts[k] + 26;
  const st = (n: number): TS => (live && SETS[k].includes(n) ? 'join' : 'idle');
  return (
    <>
      <Svg><Strip x0={X0} N={12} st={st} /></Svg>
      <Sequence from={QT} layout="none"><QCard x={100} y={430} w={1720} /></Sequence>
      <Chip x={160} y={470} color={C.violet} size={56} start={L(scene, 0, 0.5)} end={QT - 4}>over 4,000 sets</Chip>
      <Chip x={160} y={590} color={C.primary} size={56} start={L(scene, 1, 0.08)} end={QT - 4}>largest ≤ 2 × smallest</Chip>
      <Chip x={160} y={710} color={C.amber} size={56} start={L(scene, 1, 0.3)} end={QT - 4}>fewer than 200 pass</Chip>
      <Lbl x={1380} y={560} w={900} align="center" size={130} weight={900} color={C.violet} start={L(scene, 1, 0.8)} end={QT - 4}>How many?</Lbl>
    </>
  );
};

// ============================================================ question
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; m?: [number, number] }> = ({ x, y, w, size = 52, m }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0) }}>
      {m ? <><Mark on={m[0]}>How many nonempty subsets of {'{1, 2, 3, …, 12}'}</Mark>{' '}<Mark on={m[1]}>have their largest element at most twice their smallest element?</Mark></> : QUESTION}
    </div>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const show = [L(scene, 3, 0.1), L(scene, 3, 0.4), L(scene, 3, 0.7), L(scene, 4, 0.05), L(scene, 4, 0.55)];
  return (
    <>
      <Svg><Strip x0={X0} N={12} st={() => 'idle'} /></Svg>
      <QCard x={100} y={430} w={1720} m={[L(scene, 0, 0.1), L(scene, 1, 0.1)]} />
      <Ch5 x={100} y={730} show={(i) => show[i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const st = (n: number): TS => {
    if (f < l1) return 'idle';
    if (n === 4) return 'anchor';
    if (f < l2) return n === 5 || n === 8 ? 'join' : 'idle';
    return n === 5 ? 'join' : n === 9 ? 'bad' : 'idle';
  };
  return (
    <>
      <Svg>
        <Strip x0={X0} N={12} st={st} />
        <Arc x0={X0} a={4} b={8} label="×2" start={l1 + 6} dash={8.5} />
      </Svg>
      <Lbl x={960} y={440} w={1700} align="center" size={52} start={L(scene, 0, 0.05)} end={l1}>a subset = any group of these numbers</Lbl>
      <Chip x={620} y={540} color={C.violet} size={50} start={L(scene, 0, 0.5)} end={l1}>nonempty = at least 1 number</Chip>
      <TexAt x={900} y={470} size={84} start={L(scene, 1, 0.45)} end={l2} tex={'8 \\le 2 \\times 4'} w={900} />
      <Mk x={1230} y={485} ok start={L(scene, 1, 0.55)} />
      <TexAt x={900} y={470} size={84} color={C.red} start={L(scene, 2, 0.4)} tex={'9 > 2 \\times 4'} w={900} />
      <Mk x={1230} y={485} ok={false} start={L(scene, 2, 0.5)} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={120} w={1200} size={46} />
    <Ch5 x={100} y={500} w={1200} show={() => 0} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-idea
export const SolIdea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.0), t1b = L(scene, 1, 0.45), t2 = L(scene, 2, 0.4), l5 = L(scene, 5, 0);
  const sT = [l5 + 3, L(scene, 5, 0.28), L(scene, 5, 0.53), L(scene, 5, 0.78), NEVER];
  const SAMPLES = [[4], [4, 6], [4, 5, 8], [4, 5, 6, 7, 8]];
  const k = seg(f, sT);
  const FLIP = [[], [5], [5, 7], [5, 6, 7, 8], []]; // out-sets: all in -> 5 out -> 5,7 out -> all out -> all in
  const fi = Math.min(FLIP.length - 1, Math.max(0, Math.floor((f - L(scene, 3, 0.3)) / 17)));
  const inn = (n: number) => (k >= 0 ? SAMPLES[k].includes(n) : !FLIP[fi].includes(n));
  const st = (n: number): TS => {
    if (f < t1) return 'idle';
    if (n === 4) return 'anchor';
    if (n < 4) return 'off';
    if (n > 8) return f >= t1b ? 'off' : 'idle';
    return f >= t2 ? 'join' : 'idle';
  };
  return (
    <>
      <Svg>
        <Strip x0={X0} N={12} st={st} />
        <Arc x0={X0} a={4} b={8} label="×2" start={t1b} dash={8.5} />
        <Toggles x0={X0} tiles={[5, 6, 7, 8]} isIn={inn} start={L(scene, 3, 0.3)} />
        <Bracket x0={X0} from={5} to={8} y={450} start={L(scene, 3, 0.55)} />
      </Svg>
      <Head x0={X0} word="smallest" val={f >= t1 ? 4 : undefined} start={L(scene, 0, 0.2)} />
      <Lbl x={px(X0, 6.5)} y={484} w={600} align="center" size={46} start={L(scene, 3, 0.55)}>2 choices each</Lbl>
      <TexAt x={960} y={600} size={80} start={L(scene, 4, 0.25)} end={l5} tex={'2 \\times 2 \\times 2 \\times 2 = 16'} />
      {SAMPLES.map((s, i) => (
        <span key={i}>
          <TexAt x={900} y={600} size={72} w={700} start={sT[i]} end={sT[i + 1]} tex={`\\{${s.join(',\\,')}\\}`} />
          <Mk x={1260} y={612} ok start={sT[i] + 8} />
        </span>
      ))}
    </>
  );
};

// ============================================================ sol1-low
export const SolLow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const a4 = [L(scene, 4, 0.0), L(scene, 4, 0.2), L(scene, 4, 0.42), L(scene, 4, 0.66)]; // anchors 3..6
  const k4 = seg(f, a4);
  const s = f < l1 ? 4 : f < l2 ? 1 : f < l4 ? 2 : 3 + Math.max(0, k4);
  const arcT = f < l1 ? NEVER : f < l2 ? l1 + 6 : f < l4 ? l2 + 6 : a4[Math.max(0, k4)] + 4;
  const items: [number, number, number][] = [[4, 16, 0], [1, 2, L(scene, 1, 0.85)], [2, 4, L(scene, 2, 0.9)], [3, 8, a4[0] + 14], [5, 32, a4[2] + 14], [6, 64, a4[3] + 14]];
  return (
    <>
      <Svg>
        <Strip x0={X0} N={12} st={smallestState(s)} />
        <Arc key={arcT} x0={X0} a={s} b={2 * s} label="×2" start={arcT} dash={2 * s + 0.5} />
        <Tally x0={X0} N={12} show={0} items={items} />
      </Svg>
      <Head x0={X0} word="smallest" val={s} start={0} />
      <Lbl x={px(X0, 1) - 180} y={640} w={236} align="center" size={38} color={C.muted} start={l3 + 4}>can join</Lbl>
      {range(6).map((k) => <Lbl key={k} x={px(X0, k + 1)} y={632} w={120} align="center" size={52} start={l3 + 6 + k * 5}>{k + 1}</Lbl>)}
      {range(5).map((k) => <Lbl key={`p${k}`} x={px(X0, k + 1.5)} y={676} w={120} align="center" size={36} color={C.primary} start={l3 + 14 + k * 5}>+1</Lbl>)}
      {range(5).map((k) => <Lbl key={`x${k}`} x={px(X0, k + 1.5)} y={608} w={120} align="center" size={36} color={C.violet} start={l3 + 22 + k * 5}>×2</Lbl>)}
    </>
  );
};

// ============================================================ sol1-high
export const SolHigh: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const a3 = [L(scene, 3, 0.0), L(scene, 3, 0.25), L(scene, 3, 0.47), L(scene, 3, 0.7)]; // anchors 8..11
  const k3 = seg(f, a3);
  const s = f < l3 ? 7 : f < l4 ? 8 + Math.max(0, k3) : 12;
  const joinT = L(scene, 1, 0.3);
  const st = (n: number): TS => {
    if (s === 7) return n === 7 ? 'anchor' : n < 7 ? 'off' : f >= joinT ? 'join' : 'idle';
    return smallestState(s)(n);
  };
  const items: [number, number, number][] = [...COUNTS.slice(0, 6).map((v, i): [number, number, number] => [i + 1, v, 0]), [7, 32, L(scene, 1, 0.8)], [8, 16, a3[0] + 14], [9, 8, a3[1] + 14], [10, 4, a3[2] + 14], [11, 2, a3[3] + 14], [12, 1, L(scene, 4, 0.8)]];
  return (
    <>
      <Svg>
        <Strip x0={X0} N={12} st={st} />
        {f < l3 ? <Arc x0={X0} a={7} b={14} label="×2" start={6} ghost={{ n: 14, text: '14' }} wall={12.5} /> : <line x1={px(X0, 12.5)} x2={px(X0, 12.5)} y1={200} y2={400} stroke={C.ink} strokeWidth={12} strokeLinecap="round" />}
        <Tally x0={X0} N={12} show={0} items={items} />
      </Svg>
      <Head x0={X0} word="smallest" val={s} start={0} />
      <Lbl x={px(X0, 1) - 180} y={640} w={236} align="center" size={38} color={C.muted} start={0}>can join</Lbl>
      {range(6).map((k) => <Lbl key={k} x={px(X0, k + 1)} y={632} w={120} align="center" size={52} start={0}>{k + 1}</Lbl>)}
      {range(6).map((k) => <Lbl key={`j${k}`} x={px(X0, k + 7)} y={632} w={120} align="center" size={52} start={l2 + 8 + k * 8}>{5 - k}</Lbl>)}
      {range(5).map((k) => <Lbl key={`d${k}`} x={px(X0, k + 7.5)} y={608} w={120} align="center" size={36} color={C.violet} start={l2 + 20 + k * 8}>÷2</Lbl>)}
      <Chip x={px(X0, 9)} y={710} color={C.violet} size={52} start={L(scene, 4, 0.5)}>{'{12}'}</Chip>
    </>
  );
};

// ============================================================ sol1-sum
export const SolSum: SceneComponent = ({ scene }) => {
  const l2e = scene.lines[2].from + scene.lines[2].frames - 6;
  return (
    <>
      <Svg>
        <Strip x0={X0} N={12} st={() => 'idle'} />
        <Tally x0={X0} N={12} show={0} items={COUNTS.map((v, i): [number, number, number] => [i + 1, v, 0])} />
        <Bracket x0={X0} from={1} to={6} start={L(scene, 0, 0.1)} />
        <Bracket x0={X0} from={7} to={12} start={L(scene, 1, 0.1)} color={C.primary} />
      </Svg>
      <TexAt x={600} y={660} w={1000} size={48} start={L(scene, 0, 0.55)} tex={'2+4+8+16+32+64=126'} />
      <TexAt x={1420} y={660} w={1000} size={48} color={C.primary} start={L(scene, 1, 0.55)} tex={'32+16+8+4+2+1=63'} />
      <TexAt x={760} y={770} w={900} size={72} start={L(scene, 2, 0.05)} tex={'126 + 63 = \\phantom{189}'} />
      <TexAt x={760} y={770} w={900} size={72} start={L(scene, 2, 0.5)} tex={'\\phantom{126 + 63 = }189'} />
      <Chip x={1180} y={780} color={C.green} solid size={56} start={l2e - 10}>E 189</Chip>
      <Chime at={l2e} />
    </>
  );
};
