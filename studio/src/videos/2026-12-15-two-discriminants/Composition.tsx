import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Choices, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-two-discriminants';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- colours (one per region, the whole video) ----------
const PUR = C.violet; // both negative
const ZER = C.blue; // zero lines (blue, not the brand green: it sits too close to the both-positive green)
const AMB = C.amber; // mixed signs
const GRN = C.green; // both positive
const RED = C.red;
const GREY = '#cdd2de';

// ---------- maths ----------
const ok = (b: number, c: number) => b * b > 4 * c && c * c > 4 * b;
const cls = (b: number, c: number): 'neg' | 'zero' | 'mixL' | 'mixR' | 'pos' =>
  b < 0 && c < 0 ? 'neg' : b === 0 || c === 0 ? 'zero' : b < 0 ? 'mixL' : c < 0 ? 'mixR' : 'pos';
const REG = { neg: PUR, zero: ZER, mixL: AMB, mixR: AMB, pos: GRN };
const regColor = (b: number, c: number) => REG[cls(b, c)];
const cnt = (k: number) => Math.ceil((k * k) / 4) - 1; // values of c in 1..: c < k^2/4, capped at 10
const COUNT = (k: number) => Math.min(10, cnt(k));
const LIMITS = ['\\dfrac14', '1', '\\dfrac94', '4', '\\dfrac{25}4', '9', '\\dfrac{49}4', '16', '\\dfrac{81}4', '25'];
const A0 = -9999; // "always on"

// ---------- the (b, c) grid ----------
type G = { ox: number; oy: number; sp: number; n: number };
const GM: G = { ox: 520, oy: 500, sp: 33, n: 10 }; // main: b across, c up (maths y-up)
const GS: G = { ox: 330, oy: 470, sp: 24, n: 10 }; // question card
const G6: G = { ox: 520, oy: 490, sp: 50, n: 6 }; // variant
const px = (g: G, b: number) => g.ox + b * g.sp;
const py = (g: G, c: number) => g.oy - c * g.sp;

type D = { fill?: string; o?: number; r?: number; ring?: string; ringW?: number; ringR?: number } | undefined;

const GridView: React.FC<{ g: G; dot: (b: number, c: number) => D; under?: React.ReactNode; over?: React.ReactNode; labels?: boolean }> = ({ g, dot, under, over, labels = true }) => {
  const e = (g.n + 0.8) * g.sp;
  return (
    <>
      <line x1={g.ox - e} y1={g.oy} x2={g.ox + e} y2={g.oy} stroke={C.line} strokeWidth={3} />
      <line x1={g.ox} y1={g.oy + e} x2={g.ox} y2={g.oy - e} stroke={C.line} strokeWidth={3} />
      {under}
      {range(2 * g.n + 1).map((i) =>
        range(2 * g.n + 1).map((j) => {
          const b = i - g.n;
          const c = j - g.n;
          const d = dot(b, c);
          const x = px(g, b);
          const y = py(g, c);
          return (
            <g key={`${b},${c}`}>
              <circle cx={x} cy={y} r={g.sp * 0.16} fill={GREY} />
              {d?.fill && <circle cx={x} cy={y} r={d.r ?? g.sp * 0.37} fill={d.fill} opacity={d.o ?? 1} />}
              {d?.ring && <circle cx={x} cy={y} r={d.ringR ?? g.sp * 0.5} fill="none" stroke={d.ring} strokeWidth={d.ringW ?? 4} />}
            </g>
          );
        }),
      )}
      {over}
      {labels && (
        <>
          <text x={g.ox + e + 22} y={g.oy} fontFamily={NUNITO} fontWeight={900} fontSize={40} fill={C.muted} textAnchor="middle" dominantBaseline="central">b</text>
          <text x={g.ox + 26} y={g.oy - e - 6} fontFamily={NUNITO} fontWeight={900} fontSize={40} fill={C.muted} textAnchor="middle" dominantBaseline="central">c</text>
        </>
      )}
    </>
  );
};

/** soft rectangle over a block of the grid, b0..b1 × c0..c1 (inclusive) */
const Block: React.FC<{ g: G; b0: number; b1: number; c0: number; c1: number; color: string; o: number; stroke?: boolean }> = ({ g, b0, b1, c0, c1, color, o, stroke }) =>
  o <= 0 ? null : (
    <rect x={px(g, b0 - 0.5)} y={py(g, c1 + 0.5)} width={(b1 - b0 + 1) * g.sp} height={(c1 - c0 + 1) * g.sp} rx={10} fill={color} opacity={o * 0.16} stroke={stroke ? color : 'none'} strokeWidth={4} />
  );

const QMark: React.FC<{ g: G; b: number; c: number; color: string; o: number; size?: number }> = ({ g, b, c, color, o, size = 150 }) => (
  <text x={px(g, b)} y={py(g, c) + size * 0.12} fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={color} opacity={o} textAnchor="middle" dominantBaseline="central">?</text>
);

const Curve: React.FC<{ g: G; mirror?: boolean; p: number; color: string; w?: number; dash?: string; o?: number }> = ({ g, mirror, p, color, w = 5, dash, o = 1 }) => {
  if (p <= 0) return null;
  const pts = range(121).map((i) => {
    const t = -Math.sqrt(40) + (i * 2 * Math.sqrt(40)) / 120; // |t| <= 6.32: stays on the grid
    return mirror ? [px(g, (t * t) / 4), py(g, t)] : [px(g, t), py(g, (t * t) / 4)];
  });
  const d = pts.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ');
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={dash ?? `${p} 2`} opacity={o} />;
};

/** dot drawing from a start-frame function (null = not shown) */
const filledBy = (f: number, start: (b: number, c: number) => number | null, color: (b: number, c: number) => string = regColor) => (b: number, c: number): D => {
  const s = start(b, c);
  if (s === null) return undefined;
  const o = ease(f, s, 8);
  return o > 0 ? { fill: color(b, c), o } : undefined;
};

// ---------- panel pieces ----------
const Item: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end, children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 12);
  if (o <= 0 || f < start - 1) return null;
  const s = fadeUp(f, start);
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>{children}</div>;
};

const T: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 56, color }) => <Tex tex={tex} size={size} color={color ?? C.ink} />;

const Rules: React.FC<{ s1?: number; s2?: number; c1?: number; c2?: number }> = ({ s1 = A0, s2 = A0, c1, c2 }) => {
  const f = useCurrentFrame();
  const card = (x: number, s: number, label: string, tex: string, chk?: number) => {
    const o = ease(f, s, 12);
    if (o <= 0) return null;
    const hit = chk !== undefined && ease(f, chk, 10);
    return (
      <div style={{ position: 'absolute', left: x, top: 116, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: C.card, borderRadius: 20, padding: '6px 22px', display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', border: `4px solid ${hit ? C.primary : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
        <span style={{ fontSize: 34, fontWeight: 800, color: C.muted }}>{label}</span>
        <Tex tex={tex} size={52} />
        {hit ? <span style={{ color: C.primary, fontSize: 46, fontWeight: 900 }}>✓</span> : null}
      </div>
    );
  };
  return (
    <>
      {card(950, s1, 'Rule 1', 'b^2>4c', c1)}
      {card(1400, s2, 'Rule 2', 'c^2>4b', c2)}
    </>
  );
};

const CardBox: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; children: React.ReactNode }> = ({ x, y, w, h, color, start, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 26, background: C.card, border: `5px solid ${color}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...s }}>
      {children}
    </div>
  );
};

// ---------- scenes ----------

const EQ1 = 'x^2+bx+c=0';
const EQ2 = 'x^2+cx+b=0';

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = ease(f, at(scene, 0, 0.12), 14);
  return (
    <>
      <Stage>
        <GridView
          g={GM}
          dot={() => undefined}
          under={
            <>
              <Block g={GM} b0={-10} b1={-1} c0={-10} c1={-1} color={PUR} o={o * 1.4} stroke />
              <Block g={GM} b0={1} b1={10} c0={1} c1={10} color={GRN} o={o * 1.4} stroke />
            </>
          }
          over={
            <>
              <text x={px(GM, -5.5)} y={py(GM, -3.2)} fontFamily={NUNITO} fontWeight={900} fontSize={34} fill={PUR} opacity={o} textAnchor="middle">both negative</text>
              <text x={px(GM, 5.5)} y={py(GM, 7.8)} fontFamily={NUNITO} fontWeight={900} fontSize={34} fill={GRN} opacity={o} textAnchor="middle">both positive</text>
              <QMark g={GM} b={-5.5} c={-6.6} color={PUR} o={o} />
              <QMark g={GM} b={5.5} c={4.4} color={GRN} o={o} />
            </>
          }
        />
      </Stage>
      <Item x={980} y={190} start={4}><T tex={EQ1} size={70} /></Item>
      <Item x={980} y={310} start={10}><T tex={EQ2} size={70} /></Item>
      <Text x={980} y={450} w={880} size={42} color={C.muted} style={fadeUp(f, at(scene, 0, 0.45))}>
        integers b and c, from −10 to 10. Both equations need two different real roots.
      </Text>
      <Pill x={980} y={620} color={C.violet} style={{ ...fadeUp(f, at(scene, 1, 0.05)), fontSize: 56, padding: '14px 44px' }}>Guess now!</Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // everything the intro showed stays; parts not yet read are dimmed, then lit as Vantee reads them
  const lit = (line: number, t = 0) => 0.4 + 0.6 * ease(f, at(scene, line, t), 10);
  return (
    <>
      <Stage>
        <GridView
          g={GM}
          dot={() => undefined}
          under={
            <>
              <Block g={GM} b0={-10} b1={-1} c0={-10} c1={-1} color={PUR} o={1.4} stroke />
              <Block g={GM} b0={1} b1={10} c0={1} c1={10} color={GRN} o={1.4} stroke />
            </>
          }
          over={
            <>
              <QMark g={GM} b={-5.5} c={-6.6} color={PUR} o={1} />
              <QMark g={GM} b={5.5} c={4.4} color={GRN} o={1} />
            </>
          }
        />
      </Stage>
      <div style={{ opacity: lit(2, 0.3) }}><Item x={980} y={190} start={-30}><T tex={EQ1} size={70} /></Item></div>
      <div style={{ opacity: lit(3, 0.3) }}><Item x={980} y={310} start={-30}><T tex={EQ2} size={70} /></Item></div>
      <Text x={980} y={450} w={880} size={42} color={C.muted} style={{ opacity: lit(1, 0.2) }}>
        integers b and c, from −10 to 10. Both equations need two different real roots.
      </Text>
      <Text x={980} y={590} w={880} size={42} style={{ opacity: lit(4, 0.1) }}>
        For how many ordered pairs (b, c) do <span style={{ color: PUR, fontWeight: 900 }}>BOTH</span> equations have two different real roots?
      </Text>
      <div style={{ opacity: lit(5, 0.1) }}>
        <Choices x={700} y={790} start={() => -30} items={['242', '262', '272', '302', '344']} />
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fill = (b: number, c: number): D => {
    const s = at(scene, 0, 0.3) + ((c + 10) * 21 + (b + 10)) * 0.25;
    const o = ease(f, s, 8);
    if (b === -1 && c === 2) return { fill: PUR, o: Math.max(o * 0.5, ease(f, at(scene, 1, 0.3), 8)), r: GM.sp * 0.42, ring: PUR, ringW: 4 * ease(f, at(scene, 1, 0.3), 8) };
    if (b === 2 && c === -1) return { fill: AMB, o: Math.max(o * 0.5, ease(f, at(scene, 1, 0.45), 8)), r: GM.sp * 0.42, ring: AMB, ringW: 4 * ease(f, at(scene, 1, 0.45), 8) };
    return o > 0 ? { fill: C.blue, o: o * 0.45, r: GM.sp * 0.22 } : undefined;
  };
  return (
    <>
      <Stage><GridView g={GM} dot={fill} /></Stage>
      <Text x={980} y={170} w={880} size={44} color={C.muted} style={fadeUp(f, at(scene, 0, 0.1))}>b: 21 values, −10 … 10</Text>
      <Text x={980} y={235} w={880} size={44} color={C.muted} style={fadeUp(f, at(scene, 0, 0.2))}>c: 21 values, −10 … 10</Text>
      <Item x={980} y={330} start={at(scene, 0, 0.55)}><T tex={'21\\times21=441'} size={104} color={C.blue} /></Item>
      <Item x={980} y={510} start={at(scene, 1, 0.3)}><T tex={'(-1,2)\\ne(2,-1)'} size={62} /></Item>
      <Item x={980} y={600} start={at(scene, 1, 0.3)}><span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>order matters</span></Item>
      <Item x={980} y={690} start={at(scene, 1, 0.6)}>
        <span style={{ fontSize: 44, fontWeight: 800 }}>two <span style={{ color: RED }}>DIFFERENT</span> real roots, in both equations</span>
      </Item>
    </>
  );
};

const Pause = (prompt: string, g: G, extra?: (f: number) => React.ReactNode, cy = 620): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage><GridView g={g} dot={() => undefined} /></Stage>
      <Text x={960} y={112} w={920} size={44} style={fadeUp(f, 6)}>{prompt}</Text>
      <Item x={1000} y={165} start={10}><T tex={EQ1} size={54} /></Item>
      <Item x={1000} y={240} start={14}><T tex={EQ2} size={54} /></Item>
      {extra?.(f)}
      <Countdown scene={scene} seconds={5} x={1420} y={cy} tick={TICK} />
    </>
  );
};

const Setup: SceneComponent = ({ scene }) => {
  return (
    <>
      <Stage><GridView g={GM} dot={() => undefined} /></Stage>
      <Item x={960} y={290} start={at(scene, 0, 0.1)}><span style={{ fontSize: 46, fontWeight: 800 }}>Two different real roots</span></Item>
      <Item x={960} y={360} start={at(scene, 0, 0.55)}><T tex={'\\text{discriminant}>0'} size={64} color={C.blue} /></Item>
      <Item x={960} y={470} start={at(scene, 1, 0.35)}><T tex={'x^2+bx+c=0\\;\\to\\;b^2-4c>0'} size={50} /></Item>
      <Item x={960} y={590} start={at(scene, 3, 0.15)}><T tex={'x^2+cx+b=0\\;\\to\\;c^2-4b>0'} size={50} /></Item>
      <Item x={960} y={690} start={at(scene, 3, 0.35)}><span style={{ fontSize: 40, fontWeight: 800, color: PUR }}>swap b ↔ c</span></Item>
      <Rules s1={at(scene, 2, 0.3)} s2={at(scene, 3, 0.6)} />
    </>
  );
};

const Neg: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = ease(f, at(scene, 0, 0.3), 14);
  const start = (b: number, c: number) => (cls(b, c) === 'neg' ? at(scene, 1, 0.1) + ((c + 10) * 10 + (b + 10)) * 0.9 : null);
  return (
    <>
      <Stage>
        <GridView g={GM} dot={filledBy(f, start)} under={<Block g={GM} b0={-10} b1={-1} c0={-10} c1={-1} color={PUR} o={o * 1.4} stroke />} />
      </Stage>
      <Rules />
      <Check x={960} y={240} start={at(scene, 0, 0.5)}><span style={{ color: PUR }}>Rule 1</span><T tex={'b^2\\ge0>4c'} size={52} /></Check>
      <Check x={960} y={325} start={at(scene, 0, 0.75)}><span style={{ color: PUR }}>Rule 2</span><T tex={'c^2\\ge0>4b'} size={52} /></Check>
      <Item x={960} y={470} start={at(scene, 1, 0.45)}><T tex={'10\\times10=100'} size={110} color={PUR} /></Item>
    </>
  );
};

const Zero: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const start = (b: number, c: number) => {
    const k = cls(b, c);
    if (k === 'neg') return A0;
    if (b === 0 && c < 0) return at(scene, 0, 0.55) + -c * 2;
    if (c === 0 && b < 0) return at(scene, 2, 0.12) + -b * 2;
    return null;
  };
  const base = filledBy(f, start);
  const dot = (b: number, c: number): D => {
    const d = base(b, c);
    if (d) return d;
    if (b === 0 && c > 0) return { fill: '#aab0bf', o: ease(f, at(scene, 0, 0.55), 10), r: GM.sp * 0.22 };
    if (c === 0 && b > 0) return { fill: '#aab0bf', o: ease(f, at(scene, 2, 0.12), 10), r: GM.sp * 0.22 };
    if (b === 0 && c === 0) return { ring: RED, ringW: 6 * ease(f, at(scene, 2, 0.6), 8), ringR: GM.sp * 0.55 };
    return undefined;
  };
  const colO = ease(f, at(scene, 0, 0.1), 12) * (1 - ease(f, at(scene, 2, 0), 12));
  const rowO = ease(f, at(scene, 2, 0.05), 12);
  return (
    <>
      <Stage>
        <GridView g={GM} dot={dot} under={<><Block g={GM} b0={0} b1={0} c0={-10} c1={10} color={ZER} o={colO * 2} /><Block g={GM} b0={-10} b1={10} c0={0} c1={0} color={ZER} o={rowO * 2} /><Block g={GM} b0={-10} b1={-1} c0={-10} c1={-1} color={PUR} o={0.8} /></>} />
      </Stage>
      <Rules />
      <Item x={960} y={225} start={at(scene, 0, 0.1)}><span style={{ fontSize: 40, fontWeight: 800, color: ZER }}>b = 0: the vertical axis</span></Item>
      <Item x={960} y={285} start={at(scene, 0, 0.45)}><T tex={'0>4c\\;\\Rightarrow\\;c<0'} size={58} /></Item>
      <Item x={960} y={385} start={at(scene, 1, 0.3)}><T tex={'c^2>0\\;\\checkmark\\;\\Rightarrow\\;10\\text{ pairs}'} size={56} color={ZER} /></Item>
      <Item x={960} y={500} start={at(scene, 2, 0.05)}><span style={{ fontSize: 40, fontWeight: 800, color: ZER }}>c = 0: the horizontal axis</span></Item>
      <Item x={960} y={555} start={at(scene, 2, 0.12)}><T tex={'+10'} size={62} color={ZER} /></Item>
      <Item x={1180} y={555} start={at(scene, 2, 0.6)}><T tex={'(0,0):\\;0>0\\;\\times'} size={58} color={RED} /></Item>
      <Item x={960} y={680} start={at(scene, 2, 0.8)}><T tex={'100+20'} size={96} /></Item>
    </>
  );
};

const stairs = (f: number, scene: Scene): ((b: number, c: number) => number | null) => {
  const col = (k: number) => (k <= 2 ? at(scene, 3, 0.45 + 0.35 * (k - 1)) : k === 3 ? at(scene, 4, 0.15) : k === 4 ? at(scene, 4, 0.6) : k === 5 ? at(scene, 5, 0.15) : k === 6 ? at(scene, 5, 0.6) : at(scene, 6, 0.1) + (k - 7) * 12);
  void f;
  return (b, c) => {
    const k = cls(b, c);
    if (k === 'neg') return A0;
    if (k === 'zero') return ok(b, c) ? A0 : null;
    if (k === 'mixL') return ok(b, c) ? col(-b) + c * 1.5 : null;
    if (k === 'mixR') return ok(b, c) ? at(scene, 8, 0.2) + (b + c) * 2 : null;
    return null;
  };
};

const Mixed: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = stairs(f, scene);
  const colX = (k: number) => 1085 + (k - 1) * 84;
  const colStart = (k: number) => (k <= 2 ? at(scene, 3, 0.45 + 0.35 * (k - 1)) : k === 3 ? at(scene, 4, 0.15) : k === 4 ? at(scene, 4, 0.6) : k === 5 ? at(scene, 5, 0.15) : k === 6 ? at(scene, 5, 0.6) : at(scene, 6, 0.1) + (k - 7) * 12);
  const blockO = ease(f, at(scene, 0, 0.2), 12);
  return (
    <>
      <Stage>
        <GridView
          g={GM}
          dot={filledBy(f, st)}
          under={
            <>
              <Block g={GM} b0={-10} b1={-1} c0={1} c1={10} color={AMB} o={blockO * 1.4} stroke />
              <Block g={GM} b0={1} b1={10} c0={-10} c1={-1} color={AMB} o={ease(f, at(scene, 8, 0), 12) * 1.4} stroke />
              <Curve g={GM} p={ease(f, at(scene, 2, 0.3), 30)} color={AMB} w={4} dash="0.02 0.02" o={0.55} />
            </>
          }
        />
      </Stage>
      <Rules c2={at(scene, 0, 0.4)} />
      <Check x={960} y={200} start={at(scene, 0, 0.45)}><T tex={'c^2>0>4b'} size={52} /><span style={{ fontSize: 38, color: C.muted }}>Rule 2 is free</span></Check>
      <Item x={960} y={265} start={at(scene, 1, 0.5)}><T tex={'b=-k:\\;\\;k^2>4c'} size={54} /></Item>
      <Item x={1530} y={252} start={at(scene, 2, 0.4)}><T tex={'c<\\dfrac{k^2}{4}'} size={60} color={AMB} /></Item>
      {range(3).map((i) => (
        <Item key={i} x={950} y={[482, 560, 690][i]} start={at(scene, 3, 0.2)}>
          <span style={{ fontSize: 34, fontWeight: 800, color: C.muted }}>{['k', 'limit', 'count'][i]}</span>
        </Item>
      ))}
      {range(10).map((i) => {
        const k = i + 1;
        const s = colStart(k) - 4;
        return (
          <div key={k}>
            <Item x={colX(k) - 35} y={470} start={s}><span style={{ fontSize: 48, fontWeight: 900, color: PUR, display: 'inline-block', width: 70, textAlign: 'center' }}>{k}</span></Item>
            <Item x={colX(k) - 40} y={535} start={s + 2}><div style={{ width: 80, textAlign: 'center' }}><T tex={LIMITS[i]} size={52} /></div></Item>
            <Item x={colX(k) - 35} y={680} start={s + 4}><span style={{ fontSize: 56, fontWeight: 900, color: AMB, display: 'inline-block', width: 70, textAlign: 'center' }}>{COUNT(k)}</span></Item>
          </div>
        );
      })}
      <Item x={960} y={790} start={at(scene, 7, 0.35)}><T tex={'2+3+6+8+40=59'} size={54} color={AMB} /></Item>
      <Item x={1670} y={803} start={at(scene, 7, 0.4)} end={at(scene, 8, 0.05)}><span style={{ fontSize: 38, fontWeight: 800, color: C.muted }}>40 = 4 × 10</span></Item>
      <Item x={1670} y={790} start={at(scene, 8, 0.25)}><T tex={'+59'} size={62} color={AMB} /></Item>
    </>
  );
};

const posStart = (scene: Scene) => (s: number) =>
  s === 5 ? at(scene, 4, 0.2) : s === 6 ? at(scene, 4, 0.65) : s === 7 ? at(scene, 5, 0.1) : s === 8 ? at(scene, 5, 0.45) : s === 9 ? at(scene, 5, 0.62) : at(scene, 5, 0.74);

const Pos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ps = posStart(scene);
  const start = (b: number, c: number) => {
    const k = cls(b, c);
    if (k === 'pos') return ok(b, c) ? ps(Math.min(b, c)) + Math.max(b, c) * 1.2 : null;
    if (k === 'mixR') return ok(b, c) ? A0 : null;
    return ok(b, c) ? A0 : null;
  };
  const base = filledBy(f, start);
  const dot = (b: number, c: number): D => {
    const d = base(b, c);
    if (d) return d;
    if (cls(b, c) === 'pos' && Math.min(b, c) <= 4) return { fill: '#d4d8e2', o: ease(f, at(scene, 2, 0.35), 12), r: GM.sp * 0.28 };
    return undefined;
  };
  const gone = at(scene, 4, 0);
  const rows: [number, string, string, string][] = [[5, '25/4', '5, 6', '3'], [6, '9', '6, 7, 8', '5'], [7, '49/4', '7 – 10', '7'], [8, '16', '8 – 10', '5'], [9, '81/4', '9, 10', '3'], [10, '25', '10', '1']];
  return (
    <>
      <Stage>
        <GridView g={GM} dot={dot} under={<Block g={GM} b0={1} b1={10} c0={1} c1={10} color={GRN} o={ease(f, at(scene, 0, 0.1), 12) * 1.2} stroke />} />
      </Stage>
      <Rules />
      <Item x={960} y={225} start={at(scene, 0, 0.5)} end={gone}><T tex={'\\text{small}^2>4\\times\\text{big}'} size={54} /></Item>
      <Item x={960} y={305} start={at(scene, 1, 0.2)} end={gone}><T tex={'4\\times\\text{big}\\ge4\\times\\text{small}'} size={50} /></Item>
      <Item x={960} y={375} start={at(scene, 1, 0.6)} end={gone}><T tex={'\\Rightarrow\\;\\text{small}^2>4\\times\\text{small}'} size={50} /></Item>
      <Item x={960} y={465} start={at(scene, 2, 0.3)} end={gone}><T tex={'\\text{small}\\ge5'} size={66} color={GRN} /></Item>
      <Item x={960} y={565} start={at(scene, 3, 0.25)} end={gone}><T tex={'\\text{big}^2\\ge\\text{small}^2>4\\times\\text{big}'} size={48} /></Item>
      <Item x={960} y={635} start={at(scene, 3, 0.55)} end={gone}><span style={{ color: GRN, fontSize: 46, fontWeight: 900 }}>✓ the bigger number’s rule holds too</span></Item>
      {/* table */}
      {['small', 'big <', 'big', 'pairs'].map((h, i) => (
        <Item key={h} x={[960, 1090, 1310, 1560][i]} y={225} start={at(scene, 4, 0.05)}><span style={{ fontSize: 38, fontWeight: 800, color: C.muted }}>{h}</span></Item>
      ))}
      {rows.map(([s, lim, big, n], i) => (
        <Item key={s} x={960} y={285 + i * 62} start={ps(s) - 4}>
          <div style={{ display: 'flex', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>
            <span style={{ width: 130, color: GRN }}>{s}</span>
            <span style={{ width: 220, color: C.muted }}>{lim}</span>
            <span style={{ width: 250 }}>{big}</span>
            <span style={{ color: GRN }}>{n}</span>
          </div>
        </Item>
      ))}
      <Item x={960} y={665} start={at(scene, 4, 0.3)} end={at(scene, 4, 0.7)}><T tex={'(5,5),\\;(5,6),\\;(6,5)'} size={50} /></Item>
      <Item x={960} y={680} start={at(scene, 5, 0.7)}><T tex={'3+5+7+5+3+1=24'} size={58} color={GRN} /></Item>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = pop(f, at(scene, 0, 0.55));
  const sel = ease(f, at(scene, 2, 0.88), 8);
  const chip = (x: number, label: string, color: string, num: string, s: number) => (
    <CardBox x={x} y={215} w={420} h={185} color={color} start={s}>
      <div style={{ textAlign: 'center', paddingTop: 12 }}>
        <div style={{ fontSize: 36, fontWeight: 900, color }}>{label}</div>
        <div style={{ fontSize: 110, fontWeight: 900, color, lineHeight: 1.1, transform: label === 'both negative' ? `scale(${0.8 + 0.2 * b})` : undefined }}>{num}</div>
      </div>
    </CardBox>
  );
  return (
    <>
      <Stage>
        <GridView g={GM} dot={(bb, cc) => (ok(bb, cc) ? { fill: regColor(bb, cc) } : undefined)} />
      </Stage>
      <Rules />
      {chip(960, 'both negative', PUR, '100', at(scene, 0, 0.35))}
      {chip(1420, 'both positive', GRN, '24', at(scene, 0, 0.75))}
      <Item x={960} y={440} start={at(scene, 1, 0.35)}><T tex={'100+20+59+59+24'} size={62} /></Item>
      <Item x={960} y={545} start={at(scene, 2, 0.25)}><T tex={'=262'} size={120} color={GRN} /></Item>
      <div style={{ position: 'absolute', left: 960, top: 725, display: 'flex', gap: 20, ...fadeUp(f, at(scene, 2, 0)) }}>
        {['242', '262', '272', '302', '344'].map((v, i) => (
          <div key={v} style={{ background: i === 1 && sel > 0 ? C.green : C.card, color: i === 1 && sel > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 22px', fontSize: 42, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: i === 1 && sel > 0 ? '#fff' : C.muted, fontSize: 30, marginRight: 10 }}>{'ABCDE'[i]}</span>{v}
          </div>
        ))}
      </div>
      <Sequence from={at(scene, 2, 1)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const miss1 = (b: number, c: number) => b * b <= 4 * c; // on or above c = b^2/4
const miss2 = (b: number, c: number) => c * c <= 4 * b; // on or right of b = c^2/4

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dot = (b: number, c: number): D => {
    const m1 = miss1(b, c);
    const m2 = miss2(b, c);
    const s1 = at(scene, 1, 0.35) + Math.abs(b) * 5 + c * 0.4;
    const s2 = at(scene, 4, 0.1) + Math.abs(c) * 5 + b * 0.4;
    let o = 0;
    if (m1) o = Math.max(o, ease(f, s1, 8));
    if (m2) o = Math.max(o, ease(f, s2, 8));
    const both = m1 && m2;
    const glow = both ? ease(f, at(scene, 4, 0.6), 10) : 0;
    const four = b === 4 && c === 4 ? ease(f, at(scene, 1, 0.8), 8) : 0;
    const d: D = {};
    if (o > 0) { d.fill = RED; d.o = o; }
    if (glow > 0) { d.ring = AMB; d.ringW = 7 * glow; d.ringR = GM.sp * 0.58; }
    else if (four > 0) { d.ring = C.ink; d.ringW = 5 * four; d.ringR = GM.sp * 0.58; }
    return d.fill || d.ring ? d : undefined;
  };
  return (
    <>
      <Stage>
        <GridView
          g={GM}
          labels={false}
          dot={dot}
          under={
            <>
              <Curve g={GM} p={ease(f, at(scene, 1, 0), 36)} color={RED} />
              <Curve g={GM} mirror p={ease(f, at(scene, 4, 0), 36)} color={RED} />
            </>
          }
        />
      </Stage>
      <Item x={960} y={150} start={at(scene, 0, 0.5)}><T tex={'441-\\text{misses}'} size={72} /></Item>
      <Item x={960} y={250} start={at(scene, 1, 0.4)} end={at(scene, 2, 0.15)}><T tex={'c\\ge\\dfrac{b^2}{4}\\;\\Rightarrow\\;\\text{miss}'} size={56} color={RED} /></Item>
      <Item x={960} y={400} start={at(scene, 1, 0.8)} end={at(scene, 2, 0.15)}><T tex={'(4,4):\\;16=16,\\;\\text{not}>'} size={52} /></Item>
      <Item x={960} y={290} start={at(scene, 2, 0.3)} end={at(scene, 3, 0.1)}><T tex={'11\\mid10,\\;10,\\;8,\\;7,\\;4,\\;2'} size={64} color={RED} /></Item>
      <Item x={960} y={250} start={at(scene, 3, 0.1)} end={at(scene, 7, 0)}><T tex={'10+10+8+7+4+2=41'} size={54} /></Item>
      <Item x={960} y={340} start={at(scene, 3, 0.45)} end={at(scene, 7, 0)}><T tex={'11+2\\times41=93'} size={70} color={RED} /></Item>
      <Item x={960} y={440} start={at(scene, 4, 0.1)} end={at(scene, 7, 0)}><T tex={'\\text{mirror: }+93'} size={60} color={RED} /></Item>
      <Item x={960} y={520} start={at(scene, 4, 0.65)} end={at(scene, 7, 0)}><T tex={'7\\text{ miss both}'} size={56} color={AMB} /></Item>
      <Item x={960} y={600} start={at(scene, 5, 0.3)} end={at(scene, 7, 0)}><T tex={'93+93-7=179'} size={72} /></Item>
      <Item x={960} y={695} start={at(scene, 6, 0.2)}><T tex={'441-179=262'} size={80} color={GRN} /></Item>
      <CardBox x={960} y={260} w={860} h={110} color={PUR} start={at(scene, 7, 0.15)}>
        <div style={{ fontSize: 44, fontWeight: 900, padding: '24px 30px', color: PUR }}>Sign cases: fast by hand</div>
      </CardBox>
      <CardBox x={960} y={410} w={860} h={110} color={RED} start={at(scene, 7, 0.45)}>
        <div style={{ fontSize: 44, fontWeight: 900, padding: '24px 30px', color: RED }}>Curves: a great double check</div>
      </CardBox>
    </>
  );
};

// zero-discriminant dots (10): exactly one discriminant is 0 and the other is not negative
const ZERO_DISC: [number, number][] = [];
for (let b = -10; b <= 10; b++) for (let c = -10; c <= 10; c++) if (b * b >= 4 * c && c * c >= 4 * b && !ok(b, c)) ZERO_DISC.push([b, c]);

const TrapCard: React.FC<{ letter: string; value: string; start: number; end: number; h?: number; children: React.ReactNode }> = ({ letter, value, start, end, h = 470, children }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, end, 10);
  if (o <= 0 || f < start - 1) return null;
  return (
    <div style={{ position: 'absolute', left: 960, top: 150, width: 880, height: h, borderRadius: 28, background: C.card, border: `5px solid ${RED}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start), opacity: ease(f, start, 12) * o }}>
      <div style={{ margin: '22px 0 0 30px', display: 'inline-block', background: RED, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 50, fontWeight: 900 }}>{letter}  {value}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const inA = f < at(scene, 1, 0);
  const inC = f >= at(scene, 1, 0) && f < at(scene, 3, 0);
  const inE = f >= at(scene, 3, 0) && f < at(scene, 5, 0);
  const dot = (b: number, c: number): D => {
    if (inC) {
      if (ZERO_DISC.some(([x, y]) => x === b && y === c)) return { fill: '#fff', o: 1, r: GM.sp * 0.2, ring: RED, ringW: 5 * ease(f, at(scene, 1, 0.3), 8), ringR: GM.sp * 0.5 };
      return ok(b, c) ? { fill: regColor(b, c), o: 0.45 } : undefined;
    }
    if (inE) {
      if (b === -1 && c === 10) return { fill: RED, o: 1, ring: RED, ringW: 6, ringR: GM.sp * 0.6 };
      if (cls(b, c) === 'mixL' || cls(b, c) === 'mixR') return ok(b, c) ? { fill: AMB } : { fill: RED, o: 0.3, r: GM.sp * 0.24 };
      return ok(b, c) ? { fill: regColor(b, c), o: 0.45 } : undefined;
    }
    if (ok(b, c)) {
      if (inA && cls(b, c) === 'zero') return { fill: ZER, o: 0.2 };
      return { fill: regColor(b, c) };
    }
    return undefined;
  };
  return (
    <>
      <Stage><GridView g={GM} dot={dot} /></Stage>
      <TrapCard letter="A" value="242" start={at(scene, 0, 0.25)} end={at(scene, 1, 0.05)}>
        <div style={{ padding: '26px 30px' }}>
          <T tex={'262-20=242'} size={96} color={RED} />
          <div style={{ fontSize: 44, fontWeight: 800, marginTop: 30 }}>leaves out the <span style={{ color: ZER }}>20</span> zero pairs</div>
        </div>
      </TrapCard>
      <TrapCard letter="C" value="272" h={600} start={at(scene, 1, 0.25)} end={at(scene, 3, 0.05)}>
        <div style={{ padding: '26px 30px' }}>
          <T tex={'262+10=272'} size={96} color={RED} />
          <div style={{ fontSize: 44, fontWeight: 800, marginTop: 20 }}>10 pairs with discriminant exactly 0</div>
          <div style={{ marginTop: 20, opacity: ease(f, at(scene, 2, 0.45), 12) }}>
            <T tex={'(4,4):\\;4^2-4\\cdot4=0'} size={62} />
            <div style={{ fontSize: 42, fontWeight: 800, color: C.muted, marginTop: 8 }}>one repeated root</div>
          </div>
        </div>
      </TrapCard>
      <TrapCard letter="E" value="344" h={600} start={at(scene, 3, 0.25)} end={at(scene, 5, 0.05)}>
        <div style={{ padding: '26px 30px' }}>
          <T tex={'100+20+100+100+24=344'} size={70} color={RED} />
          <div style={{ fontSize: 42, fontWeight: 800, marginTop: 20 }}>assumes every mixed pair works</div>
          <div style={{ marginTop: 24, opacity: ease(f, at(scene, 4, 0.1), 12) }}>
            <T tex={'(-1,10):\\;1>40\\;\\times'} size={72} />
          </div>
        </div>
      </TrapCard>
      <TrapCard letter="D" value="302" h={590} start={at(scene, 5, 0.1)} end={A0 + 1e9}>
        <div style={{ padding: '26px 30px' }}>
          <T tex={'302-262=40'} size={96} color={RED} />
          <div style={{ fontSize: 42, fontWeight: 800, marginTop: 20 }}>every region is already counted</div>
          <div style={{ display: 'flex', gap: 14, marginTop: 24 }}>
            {[['100', PUR], ['20', ZER], ['59', AMB], ['59', AMB], ['24', GRN]].map(([n, col], i) => (
              <div key={i} style={{ border: `4px solid ${col}`, color: col, borderRadius: 18, padding: '6px 16px', fontSize: 50, fontWeight: 900, opacity: ease(f, at(scene, 5, 0.3) + i * 8, 8) }}>
                {n} ✓
              </div>
            ))}
          </div>
        </div>
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage><GridView g={G6} dot={() => undefined} under={<><Block g={G6} b0={-6} b1={-1} c0={-6} c1={-1} color={PUR} o={0.8} /><Block g={G6} b0={1} b1={6} c0={1} c1={6} color={GRN} o={0.8} /></>} /></Stage>
      <Text x={960} y={175} w={900} size={52} style={fadeUp(f, at(scene, 0, 0.15))}>Same question, but</Text>
      <Item x={960} y={265} start={at(scene, 0, 0.5)}><T tex={'-6\\le b,\\;c\\le6'} size={88} color={PUR} /></Item>
      <Item x={960} y={420} start={at(scene, 0, 0.7)}><T tex={EQ1} size={60} /></Item>
      <Item x={960} y={515} start={at(scene, 0, 0.75)}><T tex={EQ2} size={60} /></Item>
    </>
  );
};

const AnsChip: React.FC<{ x: number; y: number; value: string; start: number; chime?: number }> = ({ x, y, value, start, chime }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  return (
    <>
      <Sequence from={chime ?? start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {p > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 999, padding: '4px 56px', fontSize: 96, fontWeight: 900, transform: `scale(${p})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          Answer: {value}
        </div>
      )}
    </>
  );
};

const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const colS = (k: number) => at(scene, 1, 0.12 + 0.1 * k);
  const start = (b: number, c: number) => {
    if (Math.abs(b) > 6 || Math.abs(c) > 6) return null;
    const k = cls(b, c);
    if (!ok(b, c)) return null;
    if (k === 'neg') return at(scene, 0, 0.1) + ((c + 6) * 6 + b + 6) * 1.2;
    if (k === 'zero') return at(scene, 0, 0.55) + Math.abs(b + c) * 3;
    if (k === 'mixL') return colS(-b) + c;
    if (k === 'mixR') return colS(-c) + b;
    return at(scene, 2, 0.45) + (b + c);
  };
  return (
    <>
      <Stage><GridView g={G6} dot={filledBy(f, start)} /></Stage>
      <Item x={960} y={125} start={at(scene, 0, 0.15)}><T tex={'6\\times6=36'} size={68} color={PUR} /></Item>
      <Item x={1420} y={125} start={at(scene, 0, 0.6)}><T tex={'6+6=12'} size={68} color={ZER} /></Item>
      {range(6).map((i) => (
        <div key={i}>
          <Item x={1010 + i * 100} y={225} start={colS(i + 1)}><span style={{ fontSize: 46, fontWeight: 900, color: PUR }}>k={i + 1}</span></Item>
          <Item x={1040 + i * 100} y={290} start={colS(i + 1) + 3}><span style={{ fontSize: 56, fontWeight: 900, color: AMB }}>{[0, 0, 2, 3, 6, 6][i]}</span></Item>
        </div>
      ))}
      <Item x={960} y={375} start={at(scene, 1, 0.6)}><T tex={'0+0+2+3+6+6=17,\\;\\times2=34'} size={44} color={AMB} /></Item>
      <Item x={960} y={465} start={at(scene, 2, 0.4)}><T tex={'(5,5),(5,6),(6,5),(6,6)\\to4'} size={54} color={GRN} /></Item>
      <Item x={960} y={555} start={at(scene, 2, 0.7)}><T tex={'36+12+34+4=86'} size={76} /></Item>
      <AnsChip x={960} y={690} value="86" start={at(scene, 2, 0.92)} chime={at(scene, 2, 1)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage><GridView g={GM} dot={(b, c) => (ok(b, c) ? { fill: regColor(b, c), o: ease(f, 4 + (b + c + 20) * 0.4, 8) } : undefined)} /></Stage>
      <CardBox x={960} y={170} w={860} h={420} color={C.violet} start={at(scene, 0, 0.1)}>
        <div style={{ padding: '24px 34px' }}>
          <div style={{ fontSize: 64, fontWeight: 900, color: C.violet }}>Split by signs</div>
          <div style={{ marginTop: 20 }}><T tex={'b^2>4c'} size={84} /></div>
          <div style={{ marginTop: 6 }}><T tex={'c^2>4b'} size={84} /></div>
        </div>
      </CardBox>
      <div style={{ position: 'absolute', left: 960, top: 640, display: 'flex', gap: 14, ...fadeUp(f, at(scene, 0, 0.6)) }}>
        {[['both −', PUR], ['zero', ZER], ['mixed', AMB], ['both +', GRN]].map(([t, col]) => (
          <div key={t} style={{ background: col, color: '#fff', borderRadius: 999, padding: '8px 26px', fontSize: 38, fontWeight: 900 }}>{t}</div>
        ))}
      </div>
      <Text x={960} y={730} w={900} size={46} style={fadeUp(f, at(scene, 1, 0.1))}>Some cases come free. Count the rest.</Text>
      <SignOff start={at(scene, 1, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause('How many ordered pairs (b, c)?', GM, (f) => (
    <>
      <Text x={1000} y={310} w={880} size={36} color={C.muted} style={fadeUp(f, 18)}>b, c integers from −10 to 10 · both equations have two different real roots</Text>
      <div style={{ position: 'absolute', left: 1000, top: 415, display: 'flex', gap: 14, ...fadeUp(f, 24) }}>
        {['242', '262', '272', '302', '344'].map((v, i) => (
          <div key={v} style={{ background: C.card, borderRadius: 16, padding: '8px 18px', fontSize: 38, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 28, marginRight: 8 }}>{'ABCDE'[i]}</span>{v}
          </div>
        ))}
      </div>
    </>
  ), 740),
  setup: Setup,
  neg: Neg,
  zero: Zero,
  mixed: Mixed,
  pos: Pos,
  total: Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause('Now with b, c from −6 to 6', G6),
  'variant-ans': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 21 × 21 grid with the two corners in question, no counts, no answer.
export const Thumb: React.FC = () => {
  const g: G = { ox: 320, oy: 320, sp: 28, n: 10 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Which', 'Corner', <span style={{ color: C.violet }}>Wins?</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        <GridView
          g={g}
          labels={false}
          dot={() => undefined}
          under={
            <>
              <Block g={g} b0={-10} b1={-1} c0={-10} c1={-1} color={PUR} o={2.6} />
              <Block g={g} b0={1} b1={10} c0={1} c1={10} color={GRN} o={2.6} />
            </>
          }
          over={
            <>
              <QMark g={g} b={-5.5} c={-5.5} color={PUR} o={1} size={190} />
              <QMark g={g} b={5.5} c={5.5} color={GRN} o={1} size={190} />
            </>
          }
        />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
