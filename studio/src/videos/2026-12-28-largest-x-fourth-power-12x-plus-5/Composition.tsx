import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-largest-x-fourth-power-12x-plus-5';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const BOWL = C.violet;
const LINE = C.primary;
const GREY = '#8a91a0';
const RED = C.red;
const AMB = C.amber;
type Pt = [number, number];

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (throws when it is not there). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- the bowl + line plane (math coordinates, y up, not equal scale) ----------
const PX = (x: number) => 320 + 200 * x;
const PY = (y: number) => 830 - 10.6 * (y + 12);
const fBowl = (x: number) => x ** 4;
const fLine = (x: number) => 12 * x + 5;
const solve = (g: (x: number) => number, a: number, b: number) => {
  let lo = a;
  let hi = b;
  const sl = Math.sign(g(lo));
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (Math.sign(g(m)) === sl) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
};
const g0 = (x: number) => x ** 4 - 12 * x - 5;
const R1 = solve(g0, -1, 0); // 1 - sqrt2
const R2 = solve(g0, 2, 3); // 1 + sqrt2
const C1: Pt = [PX(R1), PY(fLine(R1))];
const C2: Pt = [PX(R2), PY(fLine(R2))];
const pathOf = (fx: (x: number) => number, x0: number, x1: number, n = 140) => {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    d += `${i ? 'L' : 'M'}${PX(x).toFixed(1)} ${PY(fx(x)).toFixed(1)} `;
  }
  return d;
};
const BOWL_D = pathOf(fBowl, -1.2, 2.7);
const LINE_D = `M${PX(-1.2)} ${PY(fLine(-1.2))} L${PX(3)} ${PY(fLine(3))}`;
// a grey sweeping line, y = 4x + 3, meets the bowl twice (far from the real spots)
const gh = (x: number) => x ** 4 - 4 * x - 3;
const GX1 = solve(gh, -1, 0);
const GX2 = solve(gh, 1.5, 2);

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );
const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number; ring?: boolean }> = ({ p, color, r = 12, o = 1, ring }) =>
  o <= 0 ? null : ring ? <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={6} opacity={o} /> : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke={C.bg} strokeWidth={3} />;
const draw = (p: number): React.SVGAttributes<SVGPathElement> => ({ pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - p });

const Plane: React.FC<{ axes?: number; bowl?: number; line?: number; ticks?: boolean; id?: string }> = ({ axes = 1, bowl = 1, line = 1, ticks = true, id = 'pl' }) => (
  <g>
    <defs>
      <clipPath id={id}>
        <rect x={80} y={173} width={860} height={657} />
      </clipPath>
    </defs>
    <g opacity={axes}>
      <line x1={80} y1={PY(0)} x2={940} y2={PY(0)} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      <line x1={PX(0)} y1={173} x2={PX(0)} y2={830} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      {ticks && (
        <>
          {[-1, 0, 1, 2, 3].map((x) => (
            <g key={x}>
              <line x1={PX(x)} y1={PY(0) - 9} x2={PX(x)} y2={PY(0) + 9} stroke={C.ink} strokeWidth={4} />
              <Lbl p={[PX(x), PY(0) + (x < 0 ? -52 : 40)]} text={String(x)} size={48} color={C.muted} />
            </g>
          ))}
          {[10, 20, 30, 40].map((y) => (
            <g key={y}>
              <line x1={PX(0) - 9} y1={PY(y)} x2={PX(0) + 9} y2={PY(y)} stroke={C.ink} strokeWidth={4} />
              <Lbl p={[PX(0) - 18, PY(y)]} text={String(y)} size={48} color={C.muted} anchor="end" />
            </g>
          ))}
        </>
      )}
    </g>
    <g clipPath={`url(#${id})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {bowl > 0 && <path d={BOWL_D} stroke={BOWL} strokeWidth={8} {...draw(bowl)} />}
      {line > 0 && <path d={LINE_D} stroke={LINE} strokeWidth={8} {...draw(line)} />}
    </g>
  </g>
);

// ---------- HTML helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; opacity?: number }> = ({ y, tex, start, x = 1000, size = 56, color = C.ink, out, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10)) * opacity;
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: s.transform }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; end?: number; opacity?: number }> = ({ x, y, parts, size = 60, color = C.ink, end = INF, opacity = 1 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: (1 - ease(f, end - 7, 7)) * opacity }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 48, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** A coloured tag pill with fade-in (and optional fade-out). */
const Tag: React.FC<{ x: number; y: number; color: string; start: number; out?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, out, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; out?: number; border?: string; children: React.ReactNode }> = ({ x, y, w, h, start, out, border, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: C.card, borderRadius: 28, border: border ? `7px solid ${border}` : undefined, boxShadow: '0 8px 28px rgba(30,40,80,0.09)', padding: '22px 34px', boxSizing: 'border-box' }}>
      {children}
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; start: number; size?: number; tex: string }> = ({ x, y, start, size = 72, tex }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, border: `7px solid ${C.green}`, borderRadius: 22, padding: '8px 30px', opacity: o, whiteSpace: 'nowrap', background: C.card, transform: `scale(${0.9 + 0.1 * o})` }}>
      <Tex tex={tex} size={size} color={C.green} />
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number; out?: number }> = ({ x, y, start, size = 64, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: o }} width={size} height={size} viewBox="0 0 64 64">
      <circle cx={32} cy={32} r={32} fill={RED} />
      <path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.8 + 0.2 * o})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={C.green} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const N = (t: string, color: string = C.ink) => (
  <span style={{ fontSize: 60, fontWeight: 800, color }}>{t}</span>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const red = (s: string) => col(RED, s);
const vio = (s: string) => col(BOWL, s);
const amb = (s: string) => col(AMB, s);
const grn = (s: string) => col(C.green, s);

// ---------- the question card and the choices (right panel) ----------
const CH = [T`-1 + \sqrt{2}`, T`1 + \sqrt{2}`, T`1 + \sqrt{3}`, T`2 + \sqrt{2}`, T`2 + \sqrt{3}`];

const QCard: React.FC<{ marks?: [number, number]; pulse?: number }> = ({ marks, pulse = 0 }) => {
  const Mk: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (marks ? <Mark on={on}>{children}</Mark> : <>{children}</>);
  return (
    <Card x={990} y={130} w={890} start={-30}>
      <div style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.55 }}>
        What is the <Mk on={marks ? marks[0] : 0}>largest real number</Mk> <Tex tex="x" size={52} /> with{' '}
        <span style={{ display: 'inline-block', transform: `scale(${1 + 0.07 * pulse})`, outline: pulse > 0 ? `5px solid ${LINE}` : 'none', borderRadius: 12, padding: '0 8px', margin: '0 22px' }}>
          <Tex tex={T`x^4 = 12x + 5`} size={56} />
        </span>
        ?
      </div>
    </Card>
  );
};

const ChipGrid: React.FC<{ bump?: (i: number) => number }> = ({ bump = () => 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((c, i) => {
        const b = bump(i);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 990 + (i % 2) * 440,
              top: 420 + Math.floor(i / 2) * 120,
              width: 425,
              whiteSpace: 'nowrap',
              boxSizing: 'border-box',
              ...fadeUp(f, -20 + i * 4, 10),
              background: C.card,
              borderRadius: 22,
              padding: '10px 18px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              boxShadow: '0 4px 14px rgba(30,40,80,0.08)',
              outline: b > 0.05 ? `6px solid ${BOWL}` : 'none',
              transform: `scale(${1 + 0.04 * b})`,
            }}
          >
            <span style={{ color: C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} />
          </div>
        );
      })}
    </>
  );
};
const pulseAt = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 12));

const EqCard: React.FC<{ y?: number; size?: number; start?: number }> = ({ y = 130, size = 80, start = -30 }) => (
  <Card x={80} y={y} w={860} start={start} border={C.violet}>
    <div style={{ textAlign: 'center' }}>
      <Tex tex={T`x^4 = 12x + 5`} size={size} />
    </div>
  </Card>
);

// =====================================================================================
// intro, question, asked, try1
// =====================================================================================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = scene.lines[1];
  const p = (f - (l1.from + 6)) / (l1.frames - 6);
  const mx = 300 + Math.min(Math.max(p, 0), 1) * 1340;
  const show = ease(f, l1.from, 8);
  return (
    <>
      <Card x={310} y={150} w={1300} start={-30} border={C.violet}>
        <div style={{ textAlign: 'center' }}>
          <Tex tex={T`x^4 = 12x + 5`} size={150} />
        </div>
      </Card>
      <Stage>
        <g opacity={show}>
          <line x1={200} y1={640} x2={1720} y2={640} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          <line x1={1690} y1={610} x2={1722} y2={640} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          <line x1={1690} y1={670} x2={1722} y2={640} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          <g transform={`translate(${mx} 640)`}>
            <circle r={52} cy={-80} fill={AMB} />
            <text y={-78} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={72} textAnchor="middle" dominantBaseline="central">
              ?
            </text>
            <path d="M0 -26 L0 0" stroke={AMB} strokeWidth={8} strokeLinecap="round" />
          </g>
        </g>
      </Stage>
      <Text x={960} y={720} w={1000} size={56} weight={900} color={C.muted} align="center" style={{ transform: 'translateX(-50%)', ...fadeUp(f, l1.from + 20) }}>
        How big can x be?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={80} y={300} w={860} start={-30} border={C.violet}>
        <div style={{ textAlign: 'center' }}>
          <Tex tex={T`x^4 = 12x + 5`} size={96} />
        </div>
      </Card>
      <QCard marks={[wf(scene, 1, 'largest real number'), 0]} pulse={pulseAt(f, wf(scene, 1, 'this equation'), lineEnd(scene, 1))} />
      <ChipGrid
        bump={(i) => {
          const pairs = [wf(scene, 2, 'choice a'), wf(scene, 2, 'choice b'), wf(scene, 2, 'choice c'), wf(scene, 3, 'choice d'), wf(scene, 3, 'choice e')];
          return pulseAt(f, pairs[i] + 2, pairs[i] + 40);
        }}
      />
    </>
  );
};

const NL_X = (v: number) => 140 + 250 * v; // number line 0..3 -> 140..890
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq2 = wf(scene, 0, 'root two');
  const l1 = scene.lines[1].from;
  const ruler = 1 - ease(f, l1 - 10, 10);
  const farRight = wf(scene, 1, 'farthest to the right');
  return (
    <>
      <EqCard size={72} />
      <QCard />
      <ChipGrid />
      <Stage>
        <g opacity={ease(f, scene.lines[0].from, 10) * ruler}>
          <line x1={110} y1={470} x2={920} y2={470} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          {[0, 1, 2, 3].map((v) => (
            <g key={v}>
              <line x1={NL_X(v)} y1={456} x2={NL_X(v)} y2={484} stroke={C.ink} strokeWidth={5} />
              <Lbl p={[NL_X(v), 530]} text={String(v)} size={48} color={C.muted} />
            </g>
          ))}
        </g>
        <circle cx={NL_X(Math.SQRT2)} cy={470} r={15} fill="none" stroke={BOWL} strokeWidth={7} strokeDasharray="5 5" opacity={ease(f, sq2, 10) * ruler} />
        <g opacity={ease(f, l1, 12)}>
          <line x1={110} y1={560} x2={920} y2={560} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <circle cx={300} cy={560} r={20} fill={GREY} />
          <circle cx={800} cy={560} r={20} fill={LINE} />
        </g>
        <g opacity={ease(f, farRight - 10, 12)}>
          <path d="M400 490 H790" stroke={LINE} strokeWidth={9} strokeLinecap="round" />
          <path d="M760 462 L792 490 L760 518" stroke={LINE} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: NL_X(Math.SQRT2) - 60, top: 352, opacity: ease(f, sq2, 10) * ruler }}>
        <Tex tex={T`\sqrt{2}`} size={64} color={BOWL} />
      </div>
      <Tag x={150} y={630} color={LINE} start={farRight} size={48}>
        largest = farthest right
      </Tag>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <EqCard size={72} />
    <QCard />
    <ChipGrid />
    <Countdown scene={scene} seconds={5} x={510} y={600} tick={TICK} />
  </>
);

// =====================================================================================
// Solution 1: a bowl meets a line
// =====================================================================================

const Picture: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const axes = ease(f, 0, 20);
  const bowlAt = wf(scene, 0, 'x to the fourth');
  const lineAt = wf(scene, 1, 'straight line');
  const bowl = ease(f, bowlAt, 40);
  const line = ease(f, lineAt, 40);
  const ring = ease(f, wf(scene, 2, 'a spot'), 12);
  const sweepAt = scene.lines[3].from + 4;
  const ghost = ease(f, sweepAt, 14) * (1 - ease(f, scene.lines[3].from + scene.lines[3].frames, 20));
  const gl = ease(f, wf(scene, 0, 'the left side'), 10);
  const gr = ease(f, wf(scene, 1, 'the right side'), 10);
  return (
    <>
      <Stage>
        <g opacity={axes}>
          <Plane axes={axes} bowl={bowl} line={line} />
          <g opacity={ghost}>
            <path d={`M${PX(-1.2)} ${PY(4 * -1.2 + 3)} L${PX(3)} ${PY(15)}`} stroke={GREY} strokeWidth={7} strokeDasharray="16 12" fill="none" />
            <Dot p={[PX(GX1), PY(4 * GX1 + 3)]} color={C.ink} r={13} />
            <Dot p={[PX(GX2), PY(4 * GX2 + 3)]} color={C.ink} r={13} />
          </g>
          <Dot p={C1} color={C.ink} r={24} ring o={ring} />
          <Dot p={C2} color={C.ink} r={24} ring o={ring} />
          <Lbl p={[690, 215]} text="bowl" size={52} color={BOWL} o={bowl > 0.9 ? 1 : 0} />
          <Lbl p={[870, 470]} text="line" size={52} color={LINE} o={line > 0.9 ? 1 : 0} />
        </g>
      </Stage>
      <Eq y={150} start={-20} size={72} tex={T`${vio('x^4')} = ${col(LINE, '12x + 5')}`} />
      <div style={{ position: 'absolute', left: 988, top: 146, width: 106, height: 94, borderRadius: 18, background: BOWL, opacity: 0.16 * gl * (1 - gr) }} />
      <div style={{ position: 'absolute', left: 1186, top: 146, width: 314, height: 94, borderRadius: 18, background: LINE, opacity: 0.16 * gr * (1 - ring) }} />
      <Eq y={330} start={wf(scene, 0, 'is a bowl')} size={60} color={BOWL} tex={T`\text{bowl: } y = x^4`} />
      <Eq y={430} start={wf(scene, 1, 'is a straight line')} size={60} color={LINE} tex={T`\text{line: } y = 12x + 5`} />
      <Tag x={1000} y={570} color={C.ink} start={wf(scene, 3, 'at most twice')} size={52}>
        at most 2 spots
      </Tag>
    </>
  );
};

type TestRow = { xt: string; b: string; l: string; bowlTop: boolean; x: number };
const TESTS: TestRow[] = [
  { x: -1, xt: '−1', b: '1', l: '−7', bowlTop: true },
  { x: 0, xt: '0', b: '0', l: '5', bowlTop: false },
  { x: 2, xt: '2', b: '16', l: '29', bowlTop: false },
  { x: 2.5, xt: '2½', b: T`\approx 39`, l: '35', bowlTop: true },
];

const Squeeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowY = (i: number) => 215 + i * 90;
  const pick = (a: number[], ix: number[]) => ix.map((k) => a[k]); // [x said, bowl value, line value, "top"]
  const tm = [
    pick(sq(scene, 0, 'minus one one seven top'), [0, 2, 3, 4]),
    pick(sq(scene, 1, 'zero zero five top'), [0, 1, 2, 3]),
    pick(sq(scene, 3, 'two sixteen twenty nine top'), [0, 1, 3, 4]),
    pick(sq(scene, 4, 'two thirty nine thirty five top'), [0, 2, 4, 5]),
  ];
  const [b1s, b1l] = [wf(scene, 2, 'between'), wf(scene, 2, 'spot number one')];
  const [b2s, , b2l] = sq(scene, 5, 'between two two half');
  const br1 = ease(f, b1s, 14);
  const br2 = ease(f, b2s, 14);
  return (
    <>
      <Stage>
        {TESTS.map((t, i) => (
          <line key={i} x1={PX(t.x)} y1={173} x2={PX(t.x)} y2={830} stroke={GREY} strokeWidth={4} strokeDasharray="10 10" opacity={0.6 * ease(f, tm[i][0], 10)} />
        ))}
        <Plane />
        {[
          [PX(-1), PX(0), br1],
          [PX(2), PX(2.5), br2],
        ].map(([a, b, o], i) => (
          <g key={i} opacity={o}>
            <path d={`M${a} ${PY(0) + 66} v12 H${b} v-12`} stroke={BOWL} strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          </g>
        ))}
        {TESTS.map((t, i) => {
          const s = ease(f, tm[i][0], 10);
          return (
            <g key={i} opacity={s}>
              <Dot p={[PX(t.x), PY(fBowl(t.x))]} color={BOWL} r={14} o={ease(f, tm[i][1], 6)} />
              <Dot p={[PX(t.x), PY(fLine(t.x))]} color={LINE} r={14} o={ease(f, tm[i][2], 6)} />
            </g>
          );
        })}
        <Lbl p={[(PX(-1) + PX(0)) / 2, PY(0) + 108]} text="spot 1" size={48} o={ease(f, b1l, 10)} />
        <Lbl p={[(PX(2) + PX(2.5)) / 2, PY(0) + 108]} text="spot 2" size={48} o={br2} />
      </Stage>
      <Text x={1010} y={125} w={120} size={48} weight={900} color={C.muted} style={fadeUp(f, -20)}>
        x
      </Text>
      <Text x={1150} y={125} w={200} size={48} weight={900} color={BOWL} style={fadeUp(f, -20)}>
        bowl
      </Text>
      <Text x={1340} y={125} w={200} size={48} weight={900} color={LINE} style={fadeUp(f, -20)}>
        line
      </Text>
      {TESTS.map((t, i) => (
        <div key={i}>
          <Text x={1010} y={rowY(i) + 4} w={130} size={56} weight={900} color={C.ink} align="left" style={fadeUp(f, tm[i][0])}>
            {t.xt}
          </Text>
          <Eq x={1150} y={rowY(i)} start={tm[i][1]} size={56} color={BOWL} tex={t.b} />
          <Eq x={1340} y={rowY(i)} start={tm[i][2]} size={56} color={LINE} tex={t.l} />
          <Tag x={1480} y={rowY(i) + 2} color={t.bowlTop ? BOWL : LINE} start={tm[i][3]} size={48}>
            {t.bowlTop ? 'bowl on top' : 'line on top'}
          </Tag>
        </div>
      ))}
      <Eq x={1010} y={585} start={wf(scene, 4, 'about')} size={56} color={GREY} tex={T`\left(\dfrac52\right)^4 = \dfrac{625}{16}`} />
      <Tag x={1480} y={640} color={C.ink} start={b2l} size={52}>
        2 &lt; x &lt; 2½
      </Tag>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const aT = sq(scene, 2, 'less more');
  const bX = wf(scene, 3, 'one plus root two');
  const cross = [aT[0] + 20, 0, aT[1] + 6, aT[1] + 14, aT[1] + 22];
  return (
    <>
      <Stage>
        <Plane />
        <Dot p={C1} color={C.ink} r={20} ring />
        <Dot p={C2} color={C.ink} r={20} ring />
        <path d={`M${PX(-1)} ${PY(0) + 66} v12 H${PX(0)} v-12`} stroke={BOWL} strokeWidth={9} fill="none" strokeLinejoin="round" />
        <path d={`M${PX(2)} ${PY(0) + 66} v12 H${PX(2.5)} v-12`} stroke={BOWL} strokeWidth={9} fill="none" strokeLinejoin="round" />
      </Stage>
      <Tag x={1500} y={136} color={C.ink} start={-20} size={52}>
        2 &lt; x &lt; 2½
      </Tag>
      <Parts x={1000} y={130} size={60} parts={[[N('(1½)² ='), wf(scene, 0, 'one and a half')], [N('2¼'), wf(scene, 0, 'two and one quarter')]]} />
      <Parts x={1000} y={215} size={60} parts={[[N('2 < 2¼ < 3'), scene.lines[1].from + 4]]} />
      <Parts x={1000} y={300} size={60} color={BOWL} parts={[[T`\sqrt{2} <`, wf(scene, 1, 'root two')], [N('1½', BOWL), wf(scene, 1, 'root two')], [T`< \sqrt{3}`, wf(scene, 1, 'root three')]]} />
      <Tag x={1000} y={390} color={RED} start={aT[0]} size={48}>
        A &lt; 1
      </Tag>
      <Tag x={1220} y={390} color={RED} start={aT[1]} size={48}>
        C, D, E &gt; 2½
      </Tag>
      {CH.map((c, i) => {
        const x = 1000 + (i % 2) * 440;
        const y = 490 + Math.floor(i / 2) * 116;
        const isB = i === 1;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: y, width: 425, boxSizing: 'border-box', background: C.card, borderRadius: 22, padding: '8px 18px', display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: isB && f > bX ? `6px solid ${C.green}` : '6px solid transparent', opacity: ease(f, scene.lines[2].from, 10) }}>
              <span style={{ color: C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
              <Tex tex={c} size={56} />
            </div>
            {isB ? <Tick x={x + 348} y={y + 22} start={bX} size={60} /> : <Cross x={x + 348} y={y + 22} start={cross[i]} size={60} />}
          </div>
        );
      })}
      <Chime start={lineEnd(scene, 3) - 4} />
    </>
  );
};

// =====================================================================================
// Solution 2: a square on each side
// =====================================================================================

const Sq: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out1 = wf(scene, 5, 'grow'); // the a = 1 rows stay until here, so 18 and the cross get 2 s
  const [, grow1] = sq(scene, 3, 'one grow');
  const boxL = wf(scene, 2, 'on the left');
  const boxR = wf(scene, 2, 'on the right');
  const eighteen = wf(scene, 4, 'eighteen');
  const box = (o: number) => (
    <span style={{ display: 'inline-block', width: 64, height: 64, border: `6px solid ${AMB}`, borderRadius: 10, opacity: o, verticalAlign: 'middle' }} />
  );
  return (
    <>
      <Eq x={1250} y={150} start={-20} size={64} color={GREY} tex={T`x^4 = 12x + 5`} />
      <Eq x={120} y={150} start={wf(scene, 0, 'perfect square')} size={72} tex={T`x^4 = (x^2)^2`} />
      <Eq x={120} y={250} start={wf(scene, 1, 'bigger square')} size={64} tex={T`(x^2 + a)^2 = x^4 + 2a\,x^2 + a^2`} />
      <Parts
        x={120}
        y={350}
        size={64}
        parts={[
          [T`x^4 +{}`, boxL - 10],
          [box(1), boxL],
          [T`{}= 12x + 5 +{}`, boxL - 10],
          [box(1), boxR],
        ]}
      />
      {/* a = 1 */}
      <Parts
        x={120}
        y={470}
        size={56}
        end={out1}
        parts={[
          [T`a = 1\quad`, wf(scene, 3, 'with one')],
          [T`x^4 + ${amb('2x^2 + 1')} = 12x + 5 + ${amb('2x^2 + 1')}`, grow1],
        ]}
      />
      <Parts x={120} y={570} size={56} end={wf(scene, 4, 'not a square')} parts={[[T`(x^2+1)^2 = 2x^2 + 12x + 6`, wf(scene, 3, 'the right is')]]} />
      <Eq x={120} y={570} start={wf(scene, 4, 'not a square')} size={56} out={out1} tex={T`(x^2+1)^2 = 2x^2 + 12x + ${red('6')}`} />
      <Parts x={120} y={670} size={56} end={out1} parts={[[T`2(x+3)^2 = 2x^2 + 12x +{}`, wf(scene, 4, 'two times')], [red('18'), eighteen]]} />
      <Cross x={960} y={674} start={eighteen + 8} out={out1} />
      {/* a = 2 */}
      <Parts
        x={120}
        y={470}
        size={56}
        parts={[
          [T`a = 2\quad`, out1],
          [T`x^4 + ${amb('4x^2 + 4')} = 12x + 5 + ${amb('4x^2 + 4')}`, wf(scene, 5, 'four x squared')],
        ]}
      />
      <Parts x={120} y={570} size={56} parts={[[T`(x^2+2)^2 = 4x^2 + 12x + 9`, wf(scene, 6, 'the right is')]]} />
      <Parts x={120} y={670} size={56} color={C.green} parts={[[T`4x^2 + 12x + 9 =`, wf(scene, 6, 'that\'s')], [T`(2x+3)^2`, wf(scene, 6, 'two x plus three')]]} />
      <Tick x={960} y={672} start={wf(scene, 6, 'squared', 0, 0, 1)} />
    </>
  );
};

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const never = wf(scene, 4, 'never');
  const fade = 1 - 0.6 * ease(f, never + 20, 14);
  return (
    <>
      <Eq x={120} y={150} start={wf(scene, 0, 'so')} size={76} tex={T`(x^2 + 2)^2 = (2x + 3)^2`} />
      <Tag x={120} y={300} color={C.green} start={wf(scene, 1, 'equal')} size={52}>
        equal
      </Tag>
      <Tag x={420} y={300} color={RED} start={wf(scene, 1, 'opposites')} size={52}>
        opposites
      </Tag>
      <Eq x={800} y={296} start={wf(scene, 1, 'they are')} size={60} color={GREY} tex={T`3^2 = (-3)^2`} />
      <Eq x={120} y={420} start={wf(scene, 2, 'x squared')} size={60} opacity={fade} tex={T`x^2 + 2 = -(2x+3) = -2x - 3`} />
      <Eq x={120} y={530} start={wf(scene, 3, 'x squared')} size={60} opacity={fade} tex={T`x^2 + 2x + 5 = 0`} />
      <Eq x={120} y={640} start={wf(scene, 4, 'x plus one')} size={60} opacity={fade} tex={T`x^2 + 2x + 1 + 4 = (x+1)^2 + 4 \ge 4`} />
      <div style={{ position: 'absolute', left: 1180, top: 520, opacity: ease(f, never, 10), transform: `rotate(-3deg) scale(${0.85 + 0.15 * ease(f, never, 10)})`, border: `7px solid ${RED}`, color: RED, fontSize: 64, fontWeight: 900, padding: '8px 30px', borderRadius: 18, whiteSpace: 'nowrap' }}>
        no real x
      </div>
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bx = wf(scene, 4, 'one plus root two');
  return (
    <>
      <Eq x={900} y={140} start={-20} size={60} color={GREY} tex={T`(x^2 + 2)^2 = (2x + 3)^2`} />
      <Eq x={120} y={135} start={wf(scene, 0, 'x squared')} size={68} tex={T`x^2 + 2 = 2x + 3`} />
      <Eq x={120} y={230} start={wf(scene, 1, 'x squared')} size={68} tex={T`x^2 - 2x = 1`} />
      <Eq x={120} y={325} start={wf(scene, 2, 'add one')} size={68} tex={T`x^2 - 2x + 1 = 2`} />
      <Eq x={900} y={325} start={wf(scene, 2, 'x minus one')} size={68} color={BOWL} tex={T`(x - 1)^2 = 2`} />
      <Eq x={120} y={420} start={wf(scene, 3, 'x minus one')} size={68} tex={T`x - 1 = \sqrt{2} \quad\text{or}\quad x - 1 = -\sqrt{2}`} />
      <Boxed x={120} y={530} start={bx} tex={T`x = 1 + \sqrt{2}`} />
      <Tick x={650} y={566} start={bx + 14} size={64} />
      <Text x={740} y={563} w={500} size={52} weight={900} color={C.green} style={fadeUp(f, bx + 14)}>
        choice B
      </Text>
      <Eq x={1100} y={548} start={bx + 24} size={64} color={GREY} tex={T`x = 1 - \sqrt{2}`} />
      <Tag x={1540} y={556} color={GREY} start={bx + 30} size={48}>
        smaller
      </Tag>
      <Card x={120} y={705} w={1100} start={wf(scene, 5, 'when would you pick this one')} border={LINE}>
        <div style={{ fontSize: 52, fontWeight: 800 }}>Need it exact? A square on each side.</div>
      </Card>
      <Chime start={lineEnd(scene, 4) - 4} />
    </>
  );
};

// =====================================================================================
// Traps
// =====================================================================================

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CX = 120;
  const CW = 1680;
  const st = (i: number) => scene.lines[i].from;
  const rowStyle = (s: number): React.CSSProperties => ({ position: 'absolute', left: 60, ...fadeUp(f, s) });
  const slip = (txt: string) => <div style={{ fontSize: 52, fontWeight: 800, color: RED }}>{txt}</div>;
  return (
    <>
      {/* A */}
      <Card x={CX} y={130} w={CW} h={690} start={st(0) - 6} out={st(1) - 6} border={RED}>
        <div style={{ fontSize: 56, fontWeight: 900, color: RED }}>
          Choice A: <Tex tex={CH[0]} size={64} color={RED} />
        </div>
        <div style={{ ...rowStyle(wf(scene, 0, "what you'd get")), top: 170, display: 'flex', gap: 30, alignItems: 'center' }}>
          <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>should be:</span>
          <Tex tex={T`x^2 - 2x = 1`} size={64} color={GREY} />
        </div>
        <div style={{ ...rowStyle(wf(scene, 0, 'if minus two x')), top: 290 }}>
          <Tex tex={T`x^2 ${red('{}+ 2x')} = 1`} size={72} />
        </div>
        <div style={{ ...rowStyle(wf(scene, 0, 'if minus two x') + 18), top: 410 }}>
          <Tex tex={T`(x+1)^2 = 2`} size={72} />
        </div>
        <div style={{ ...rowStyle(wf(scene, 0, 'turned')), top: 530 }}>
          <Tex tex={T`x = -1 + \sqrt{2}`} size={72} color={RED} />
        </div>
        <Cross x={760} y={540} start={wf(scene, 0, 'turned') + 6} />
      </Card>
      {/* C */}
      <Card x={CX} y={130} w={CW} h={690} start={st(1)} out={st(2) - 6} border={RED}>
        <div style={{ fontSize: 56, fontWeight: 900, color: RED }}>
          Choice C: <Tex tex={CH[2]} size={64} color={RED} />
        </div>
        <div style={{ ...rowStyle(wf(scene, 1, "what you'd get")), top: 170 }}>
          <Tex tex={T`x^2 - 2x + 1 = 1 + 1 + ${red('1')}`} size={72} />
        </div>
        <div style={{ ...rowStyle(wf(scene, 1, 'by adding')), top: 300 }}>
          <Tex tex={T`(x - 1)^2 = 3`} size={72} />
        </div>
        <div style={{ ...rowStyle(wf(scene, 1, 'twice')), top: 420 }}>
          <Tex tex={T`x = 1 + \sqrt{3}`} size={72} color={RED} />
        </div>
        <div style={{ ...rowStyle(wf(scene, 1, 'adding one twice')), top: 560 }}>{slip('The 1 on the right was added twice.')}</div>
        <Cross x={760} y={430} start={wf(scene, 1, 'twice') + 6} />
      </Card>
      {/* D */}
      <Card x={CX} y={130} w={CW} h={690} start={st(2)} out={st(4) - 6} border={RED}>
        <div style={{ fontSize: 56, fontWeight: 900, color: RED }}>
          Choice D: <Tex tex={CH[3]} size={64} color={RED} />
        </div>
        <div style={{ ...rowStyle(wf(scene, 2, 'x minus two')), top: 170 }}>
          <Tex tex={T`(x - 2)^2 = 2`} size={72} color={RED} />
        </div>
        <div style={{ ...rowStyle(wf(scene, 2, 'equals two')), top: 170, left: 640 }}>
          <Tex tex={T`x = 2 + \sqrt{2}`} size={72} color={RED} />
        </div>
        <Cross x={1140} y={200} start={wf(scene, 2, 'equals two')} />
        <div style={{ ...rowStyle(wf(scene, 3, 'x minus two')), top: 310 }}>
          <Tex tex={T`(x - 2)^2 = x^2 ${amb('{}- 4x')} + 4`} size={72} />
        </div>
        <div style={{ ...rowStyle(wf(scene, 3, 'we only have')), top: 450 }}>
          <Tex tex={T`x^2 ${grn('{}- 2x')} = 1`} size={72} />
        </div>
        <div style={{ ...rowStyle(wf(scene, 3, 'we only have')), top: 580, fontSize: 52, fontWeight: 800, color: C.ink }}>−4x is not −2x</div>
      </Card>
      {/* E */}
      <Card x={CX} y={130} w={CW} h={690} start={st(4)} border={RED}>
        <div style={{ fontSize: 56, fontWeight: 900, color: RED }}>
          Choice E: <Tex tex={CH[4]} size={64} color={RED} />
        </div>
        <div style={{ ...rowStyle(wf(scene, 4, 'making both')), top: 170 }}>
          <Tex tex={T`(x - 2)^2 = 3`} size={72} />
        </div>
        <div style={{ ...rowStyle(wf(scene, 4, 'making both') + 24), top: 300 }}>
          <Tex tex={T`x = 2 + \sqrt{3}`} size={72} color={RED} />
        </div>
        <div style={{ position: 'absolute', left: 60, top: 460, display: 'flex', gap: 30, ...fadeUp(f, wf(scene, 4, 'both')) }}>
          <span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: 52, fontWeight: 900 }}>slip C</span>
          <span style={{ fontSize: 56, fontWeight: 900 }}>+</span>
          <span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: 52, fontWeight: 900 }}>slip D</span>
        </div>
      </Card>
    </>
  );
};

// =====================================================================================
// Variant
// =====================================================================================

const VariantCard: React.FC<{ start: number; tagStart?: number }> = ({ start, tagStart }) => (
  <>
    <Card x={120} y={150} w={920} h={480} start={start} border={C.violet}>
      <div style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>Your turn</div>
      <div style={{ marginTop: 28 }}>
        <Tex tex={T`x^4 = 24x + 32`} size={96} />
      </div>
      <div style={{ marginTop: 34, fontSize: 52, fontWeight: 700 }}>largest real x = ?</div>
    </Card>
    {tagStart !== undefined && (
      <Tag x={150} y={690} color={C.violet} start={tagStart} size={56}>
        square trick
      </Tag>
    )}
  </>
);

const Variant: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={-20} tagStart={wf(scene, 0, 'your turn') + 150} />
    <div style={{ position: 'absolute', left: 1180, top: 250, fontSize: 240, fontWeight: 900, color: C.violet, opacity: 0.9 }}>x = ?</div>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={-20} />
    <Countdown scene={scene} seconds={5} x={1470} y={560} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const never = wf(scene, 3, 'never');
  const fade = 1 - 0.6 * ease(f, never + 20, 14);
  const final = wf(scene, 5, 'one plus root five');
  return (
    <>
      <Eq x={120} y={150} start={-20} size={56} out={wf(scene, 0, 'four x squared') - 10} tex={T`x^4 = 24x + 32`} />
      <Parts x={120} y={150} size={56} parts={[[T`x^4 + ${amb('4x^2 + 4')} = 24x + 32 + ${amb('4x^2 + 4')}`, wf(scene, 0, 'four x squared')]]} />
      <Eq x={120} y={260} start={wf(scene, 1, 'four x squared')} size={60} tex={T`(x^2 + 2)^2 = 4x^2 + 24x + 36`} />
      <Eq x={120} y={370} start={wf(scene, 1, 'two x plus six')} size={60} color={C.green} tex={T`4x^2 + 24x + 36 = (2x + 6)^2`} />
      {/* opposites */}
      <Eq x={1230} y={150} start={wf(scene, 2, 'opposite')} size={56} opacity={fade} tex={T`x^2 + 2 = -2x - 6`} />
      <Eq x={1230} y={255} start={wf(scene, 2, 'eight')} size={56} opacity={fade} tex={T`x^2 + 2x + 8 = 0`} />
      <Eq x={1230} y={360} start={wf(scene, 3, 'x plus one')} size={56} opacity={fade} tex={T`(x + 1)^2 + 7`} />
      <div style={{ position: 'absolute', left: 1230, top: 460, opacity: ease(f, never, 10), border: `7px solid ${RED}`, color: RED, fontSize: 52, fontWeight: 900, padding: '6px 26px', borderRadius: 18, whiteSpace: 'nowrap' }}>
        never 0
      </div>
      {/* equal */}
      <Eq x={120} y={520} start={wf(scene, 4, 'equal insides')} size={60} tex={T`x^2 + 2 = 2x + 6`} />
      <Eq x={120} y={625} start={wf(scene, 4, 'x squared minus')} size={60} tex={T`x^2 - 2x = 4`} />
      <Eq x={120} y={730} start={wf(scene, 4, 'add one')} size={60} color={BOWL} tex={T`(x - 1)^2 = 5`} />
      <Boxed x={1000} y={650} start={final} tex={T`x = 1 + \sqrt{5}`} />
      <Tick x={1540} y={662} start={final + 14} />
      <Chime start={lineEnd(scene, 5) - 4} />
    </>
  );
};

// =====================================================================================
// Recap
// =====================================================================================

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={160} y={130} w={1600} start={4} border={C.violet}>
        <div style={{ fontSize: 56, fontWeight: 900, textAlign: 'center' }}>Build a perfect square on each side.</div>
        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <span style={{ border: `6px solid ${C.green}`, borderRadius: 16, padding: '4px 22px', marginRight: 40, display: 'inline-block' }}>
            <Tex tex={T`(x^2 + 2)^2`} size={72} />
          </span>
          <Tex tex="=" size={72} />
          <span style={{ border: `6px solid ${C.green}`, borderRadius: 16, padding: '4px 22px', marginLeft: 40, display: 'inline-block' }}>
            <Tex tex={T`(2x + 3)^2`} size={72} />
          </span>
        </div>
      </Card>
      <Card x={160} y={450} w={1600} start={wf(scene, 1, 'compare')} border={LINE}>
        <div style={{ fontSize: 56, fontWeight: 900, textAlign: 'center' }}>Compare the insides.</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 100, marginTop: 24, alignItems: 'center' }}>
          <span style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 56, fontWeight: 900, opacity: ease(f, wf(scene, 1, 'equal'), 10) }}>equal</span>
          <span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 56, fontWeight: 900, opacity: ease(f, wf(scene, 1, 'opposites'), 10) }}>opposites</span>
        </div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-picture': Picture,
  'sol1-squeeze': Squeeze,
  'sol1-answer': Answer1,
  'sol2-square': Sq,
  'sol2-split': Split,
  'sol2-solve': Solve,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the bowl and the line, a "?" on the right meeting spot. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 Practice"
    lines={[
      'How Far',
      <span key="h" style={{ color: RED }}>
        Right?
      </span>,
    ]}
  >
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg viewBox="60 150 900 700" style={{ width: '100%', height: 640 }}>
        <Plane ticks={false} id="pl-thumb" />
        <circle cx={C2[0]} cy={C2[1]} r={20} fill="#fff" stroke={C.ink} strokeWidth={8} />
        <circle cx={C2[0] - 70} cy={C2[1] - 70} r={50} fill={AMB} />
        <text x={C2[0] - 70} y={C2[1] - 68} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={80} textAnchor="middle" dominantBaseline="central">
          ?
        </text>
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
