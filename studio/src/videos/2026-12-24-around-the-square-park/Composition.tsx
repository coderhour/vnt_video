import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
// TWIN of 2026-10-30-grid-routes: its route drawing, corner badges, arrows and cross are reused.
import { Arrow, Card, Cross, Num, Route, corners, plane, type Map as Mp } from '../2026-10-30-grid-routes/Composition';

export const SLUG = '2026-12-24-around-the-square-park';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- maths model (same as verify.py): corners (x, y), y up; the park's streets inside are gone ----------
type Park = { a: Pt; b: Pt };
const MAIN: Park = { a: [1, 1], b: [3, 3] }; // 4 by 4 grid
const VAR: Park = { a: [2, 0], b: [4, 2] }; // 4 wide, 3 tall
const inPark = (x: number, y: number, p: Park) => x > p.a[0] && x < p.b[0] && y > p.a[1] && y < p.b[1];
const segOpen = (a: Pt, b: Pt, p: Park) => !inPark((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, p);
const allSegs = (w: number, h: number): [Pt, Pt][] => [
  ...range(h + 1).flatMap((y) => range(w).map((x): [Pt, Pt] => [[x, y], [x + 1, y]])),
  ...range(w + 1).flatMap((x) => range(h).map((y): [Pt, Pt] => [[x, y], [x, y + 1]])),
];
const waysTable = (w: number, h: number, p: Park) => {
  const T: number[][] = range(w + 1).map(() => range(h + 1).map(() => 0));
  for (let y = 0; y <= h; y++)
    for (let x = 0; x <= w; x++) {
      if (inPark(x, y, p)) continue;
      if (x === 0 && y === 0) T[x][y] = 1;
      else T[x][y] = (x > 0 && segOpen([x - 1, y], [x, y], p) ? T[x - 1][y] : 0) + (y > 0 && segOpen([x, y - 1], [x, y], p) ? T[x][y - 1] : 0);
    }
  return T;
};
const T1 = waysTable(4, 4, MAIN); // B = 34
const T2 = waysTable(4, 3, VAR); // B = 23
const sumTex = (T: number[][], p: Park, [x, y]: Pt) => {
  const L = x > 0 && segOpen([x - 1, y], [x, y], p);
  const D = y > 0 && segOpen([x, y - 1], [x, y], p);
  return L && D ? `${T[x - 1][y]} + ${T[x][y - 1]} = ${T[x][y]}` : `\\text{${L ? 'left' : 'below'} only: } ${T[x][y]}`;
};

const G = (ox: number, oy = 800, u = 140) => plane(ox, oy, u);

// ---------- drawing ----------
const Label: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 48, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );

const Board: React.FC<{
  m: Mp; w: number; h: number; park: Park; draw?: number; stroke?: number; dot?: number; labels?: number; tag?: number; ghost?: number; ghostDot?: number; glow?: number; parkOp?: number; hl?: number;
}> = ({ m, w, h, park, draw = 1, stroke = 7, dot = 11, labels = 48, tag = 1, ghost = 0, ghostDot = 0, glow = 0, parkOp = 1, hl = 0 }) => {
  const u = m([1, 0])[0] - m([0, 0])[0];
  const [x1, y1] = m([park.a[0], park.b[1]]);
  const [x2, y2] = m([park.b[0], park.a[1]]);
  const segs = allSegs(w, h);
  const open = segs.filter(([a, b]) => segOpen(a, b, park));
  const gone = segs.filter(([a, b]) => !segOpen(a, b, park));
  const cs = range(h + 1).flatMap((y) => range(w + 1).map((x): Pt => [x, y]));
  const [ax, ay] = m([0, 0]);
  const [bx, by] = m([w, h]);
  const ghostCorners = cs.filter(([x, y]) => inPark(x, y, park));
  return (
    <g>
      <rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} rx={10} fill={C.primary} fillOpacity={0.2 * parkOp} />
      {open.map(([a, b], i) => (
        <line key={i} x1={m(a)[0]} y1={m(a)[1]} x2={m(b)[0]} y2={m(b)[1]} stroke={C.ink} strokeOpacity={0.8} strokeWidth={stroke} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      ))}
      {glow > 0 && <rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} rx={6} fill="none" stroke={C.green} strokeWidth={stroke + 9} strokeLinejoin="round" opacity={glow} />}
      {hl > 0 && <rect x={x1 - 8} y={y1 - 8} width={x2 - x1 + 16} height={y2 - y1 + 16} rx={14} fill="none" stroke={C.primary} strokeWidth={9} opacity={hl} />}
      {ghost > 0 && gone.map(([a, b], i) => (
        <line key={i} x1={m(a)[0]} y1={m(a)[1]} x2={m(b)[0]} y2={m(b)[1]} stroke={C.red} strokeWidth={stroke} strokeDasharray="4 16" strokeLinecap="round" opacity={ghost} />
      ))}
      {cs.filter(([x, y]) => !inPark(x, y, park)).map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={m([x, y])[0]} cy={m([x, y])[1]} r={dot} fill={C.ink} opacity={draw} />
      ))}
      {ghostDot > 0 && ghostCorners.map(([x, y]) => (
        <circle key={`g${x}-${y}`} cx={m([x, y])[0]} cy={m([x, y])[1]} r={dot + 6} fill="none" stroke={C.red} strokeWidth={5} strokeDasharray="8 8" opacity={ghostDot} />
      ))}
      {tag > 0 && (
        <Label p={[(x1 + x2) / 2, (y1 + y2) / 2 - u * 0.5]} text="Park" color={C.primary} size={Math.min(52, Math.round(u * 0.36))} opacity={tag * draw} />
      )}
      {labels > 0 && (
        <>
          <Label p={[ax - 74, ay]} text="A" size={labels} opacity={draw} />
          <Label p={[bx + 74, by]} text="B" size={labels} opacity={draw} />
        </>
      )}
    </g>
  );
};

/** Position along a route (progress 0-1), in pixels. */
const along = (m: Mp, route: string, p: number, start: Pt = [0, 0]): Pt => {
  const pts = corners(route, start).map(m);
  const k = Math.min(route.length - 1e-6, Math.max(0, p * route.length));
  const i = Math.floor(k);
  const t = k - i;
  return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t];
};

const Walker: React.FC<{ p: Pt; opacity?: number }> = ({ p, opacity = 1 }) => (
  <g opacity={opacity}>
    <circle cx={p[0]} cy={p[1]} r={26} fill={C.violet} stroke="#fff" strokeWidth={6} />
    <circle cx={p[0]} cy={p[1]} r={9} fill="#fff" />
  </g>
);

const Tx: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, start, size = 56, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const StepChips: React.FC<{ s: string; size?: number; style?: React.CSSProperties }> = ({ s, size = 44, style }) => (
  <span style={{ display: 'inline-flex', gap: 6, ...style }}>
    {s.split('').map((c, i) => (
      <span key={i} style={{ width: size * 1.05, height: size * 1.2, borderRadius: 12, background: c === 'U' ? C.violetSoft : C.primarySoft, color: c === 'U' ? C.violet : C.primary, fontSize: size, fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
        {c}
      </span>
    ))}
  </span>
);

const CHOICES = ['34', '36', '52', '64', '70'];

/** Choice chips A-E: appear at start(i), pulse at pulse(i), colour by state. */
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; good?: number; opacity?: number; small?: boolean }> = ({ x, y, start, pulse, good = Infinity, opacity = 1, small }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: small ? 16 : 22, opacity }}>
      {CHOICES.map((c, i) => {
        const d = pulse ? f - pulse(i) : -1;
        const bump = d >= 0 && d < 16 ? Math.sin((d / 16) * Math.PI) * 0.16 : 0;
        const ok = i === 0 && f >= good;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: ok ? C.green : C.card, color: ok ? '#fff' : C.ink, borderRadius: 18, padding: small ? '10px 20px' : '12px 26px', fontSize: small ? 42 : 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `translateY(${(1 - ease(f, start(i), 10)) * 24}px) scale(${1 + bump})` }}>
            <span style={{ color: ok ? '#fff' : C.muted, fontSize: small ? 30 : 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Bracket with a label, along a side of the grid. */
const Brace: React.FC<{ a: Pt; b: Pt; dx: number; dy: number; color: string; opacity: number; label: string }> = ({ a, b, dx, dy, color, opacity, label }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity}>
      <path d={`M ${a[0] + dx * 0.4} ${a[1] + dy * 0.4} L ${a[0] + dx} ${a[1] + dy} L ${b[0] + dx} ${b[1] + dy} L ${b[0] + dx * 0.4} ${b[1] + dy * 0.4}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Label p={[(a[0] + b[0]) / 2 + dx * 2.4, (a[1] + b[1]) / 2 + dy * 2.4]} text={label} color={color} />
    </g>
  );

const GLIDE = 'RUUURRRU'; // a sample route along the park's edge streets: 4 rights, 4 ups

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = G(400);
  const p = ease(f, 8, Math.round(scene.lines[0].frames * 0.9));
  return (
    <>
      <Stage>
        <Board m={m} w={4} h={4} park={MAIN} draw={ease(f, 0, 14)} />
        <Route m={m} route={GLIDE} color={C.violet} progress={p} opacity={0.45} width={12} />
        <Walker p={along(m, GLIDE, p)} />
        <circle cx={m([4, 4])[0]} cy={m([4, 4])[1] - 78} r={44} fill={C.amber} opacity={ease(f, 10, 10)} />
        <Label p={[m([4, 4])[0], m([4, 4])[1] - 76]} text="?" color="#fff" size={68} opacity={ease(f, 10, 10)} />
      </Stage>
      <Text x={1120} y={330} w={720} size={78} weight={900} color={C.violet} style={fadeUp(f, at(scene, 0, 0.45))}>
        How many ways around the park?
      </Text>
      <div style={{ position: 'absolute', left: 1120, top: 650, ...fadeUp(f, at(scene, 0, 0.8)) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 64, color: C.violet }}>Vantee</div>
        <div style={{ fontSize: 34, fontWeight: 700, color: C.muted, marginTop: -6 }}>your math tutor</div>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = G(1280, 700, 120);
  const [ax, ay] = m([0, 0]);
  const glow = ease(f, at(scene, 3, 0.5), 10) * (0.5 + 0.5 * Math.sin((f - at(scene, 3, 0.5)) / 4));
  const pk = ease(f, at(scene, 2, 0.35), 8) * fadeTo(f, at(scene, 2, 0.35) + 22, 0, 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 130, width: 1060, background: C.card, borderRadius: 32, padding: '34px 46px', fontSize: 46, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        A <Mark on={at(scene, 2, 0.1)}>square park</Mark> fills the middle of a <Mark on={at(scene, 1, 0.3)}>4 by 4 grid</Mark> of streets, and there are{' '}
        <Mark on={at(scene, 2, 0.6)}>no streets inside it</Mark>. Moving <Mark on={at(scene, 3, 0.2)}>only right or up</Mark> along the streets, how many different routes go from A to B?
      </div>
      <ChoiceRow x={90} y={600} start={(i) => at(scene, 4, 0.08 + i * 0.17)} pulse={(i) => at(scene, 4, 0.1 + i * 0.17)} />
      <Stage>
        <Board m={m} w={4} h={4} park={MAIN} draw={ease(f, 6, 20)} hl={pk} />
        <Brace a={m([0, 0])} b={m([4, 0])} dx={0} dy={34} color={C.primary} label="4" opacity={ease(f, at(scene, 1, 0.45), 12)} />
        <Brace a={m([0, 0])} b={m([0, 4])} dx={-34} dy={0} color={C.violet} label="4" opacity={ease(f, at(scene, 1, 0.75), 12)} />
        <Arrow a={[ax + 24, ay]} b={[ax + 98, ay]} color={C.primary} opacity={ease(f, at(scene, 3, 0.15), 10)} width={9} />
        <Arrow a={[ax, ay - 24]} b={[ax, ay - 98]} color={C.violet} opacity={ease(f, at(scene, 3, 0.3), 10)} width={9} />
        <circle cx={m([4, 4])[0]} cy={m([4, 4])[1]} r={34} fill="none" stroke={C.green} strokeWidth={8} opacity={glow} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = G(400);
  const p = ease(f, at(scene, 1, 0.1), Math.round(scene.lines[1].frames * 0.6));
  const n = Math.floor(p * 8 + 1e-6);
  const r = GLIDE.slice(0, n).split('').filter((c) => c === 'R').length;
  const flash = ease(f, at(scene, 0, 0.5), 8) * (0.45 + 0.55 * Math.abs(Math.cos((f - at(scene, 0, 0.5)) / 7)));
  return (
    <>
      <Stage>
        <Board m={m} w={4} h={4} park={MAIN} glow={ease(f, at(scene, 0, 0.05), 12) * fadeTo(f, at(scene, 0, 0.5), 0.35, 10)} ghost={f >= at(scene, 0, 0.5) ? flash : 0} ghostDot={ease(f, at(scene, 0, 0.5), 8)} />
        <Route m={m} route={GLIDE} color={C.violet} progress={p} width={14} />
        <Walker p={along(m, GLIDE, p)} opacity={ease(f, at(scene, 1, 0.05), 6)} />
      </Stage>
      <Text x={1110} y={190} w={760} size={52} weight={900} color={C.green} style={fadeUp(f, at(scene, 0, 0.1))}>
        Park edge: open streets
      </Text>
      <Text x={1110} y={290} w={760} size={52} weight={900} color={C.red} style={fadeUp(f, at(scene, 0, 0.55))}>
        Inside: no streets
      </Text>
      <Tx x={1110} y={470} start={at(scene, 1, 0.1)} size={60} tex={`${r}\\ \\text{rights} + ${n - r}\\ \\text{ups} = ${n}`} />
      <Text x={1110} y={590} w={760} size={44} weight={800} color={C.muted} style={fadeUp(f, at(scene, 1, 0.75))}>
        every route is 8 blocks
      </Text>
    </>
  );
};

const makePause = (w: number, h: number, park: Park, u: number, ox: number, prompt: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const m = G(ox, 800, u);
  return (
    <>
      <Card x={110} y={150} w={1000} h={190} style={fadeUp(f, 0)}>
        <div style={{ position: 'absolute', left: 44, right: 44, top: 32, fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>{prompt}</div>
      </Card>
      <Stage>
        <Board m={m} w={w} h={h} park={park} draw={ease(f, 4, 16)} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1440} y={520} tick={TICK} />
    </>
  );
};

// ---- Solution 1: number the corners ----

const S1 = G(400);
type Reveal = { p: Pt; at: number };

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rev: Reveal[] = [
    { p: [0, 0], at: L(1, 0.1) },
    ...range(4).map((i): Reveal => ({ p: [i + 1, 0], at: L(1, 0.25 + i * 0.07) })),
    ...range(4).map((j): Reveal => ({ p: [0, j + 1], at: L(1, 0.58 + j * 0.07) })),
    { p: [1, 1], at: L(3, 0.8) },
    { p: [2, 1], at: L(4, 0.45) },
    { p: [3, 1], at: L(4, 0.62) },
    { p: [4, 1], at: L(4, 0.8) },
    { p: [1, 2], at: L(6, 0.2) },
    { p: [2, 2], at: L(5, 0.3) },
    { p: [3, 2], at: L(6, 0.55) },
    { p: [4, 2], at: L(6, 0.9) },
    { p: [1, 3], at: L(7, 0.3) },
    { p: [2, 3], at: L(7, 0.45) },
    { p: [3, 3], at: L(7, 0.62) },
    { p: [4, 3], at: L(7, 0.85) },
    { p: [1, 4], at: L(8, 0.12) },
    { p: [2, 4], at: L(8, 0.24) },
    { p: [3, 4], at: L(8, 0.36) },
    { p: [4, 4], at: L(9, 0.05) },
  ];
  const inner = rev.filter((r) => r.p[0] > 0 && r.p[1] > 0 && !(r.p[0] === 4 && r.p[1] === 4)).sort((a, b) => a.at - b.at);
  const cur = [...inner].reverse().find((r) => f >= r.at - 8);
  const focus: Pt | undefined = f >= L(2, 0.3) && f < L(3, 0.8) ? [1, 1] : f >= L(8, 0.7) ? [4, 4] : cur?.p;
  const ghost = focus && focus[0] === 2 && focus[1] === 2;
  const showArrows = focus && f >= L(2, 0.3) && !ghost;
  const done = L(9, 0.6);
  const q = f >= L(8, 0.7) && f < L(9, 0.05);
  return (
    <>
      <Pill x={1110} y={140} color={C.violet} style={fadeUp(f, L(0, 0.2))}>Number the corners</Pill>
      <Stage>
        <Board m={S1} w={4} h={4} park={MAIN} tag={fadeTo(f, L(5, 0.05), 0, 10)} ghostDot={ease(f, L(5, 0.15), 10)} />
        {focus && showArrows && (
          <>
            {focus[0] > 0 && segOpen([focus[0] - 1, focus[1]], focus, MAIN) && <Arrow a={[S1([focus[0] - 1, focus[1]])[0] + 46, S1(focus)[1]]} b={[S1(focus)[0] - 48, S1(focus)[1]]} color={C.amber} opacity={1} />}
            {focus[1] > 0 && segOpen([focus[0], focus[1] - 1], focus, MAIN) && <Arrow a={[S1(focus)[0], S1([focus[0], focus[1] - 1])[1] - 46]} b={[S1(focus)[0], S1(focus)[1] + 48]} color={C.amber} opacity={1} />}
          </>
        )}
        {rev.map((r) => {
          const [x, y] = r.p;
          const zero = x === 2 && y === 2;
          const isB = x === 4 && y === 4;
          return <Num key={`${x}-${y}`} p={S1(r.p)} value={T1[x][y]} s={pop(f, r.at, fps)} color={zero ? C.red : isB ? C.green : C.primary} hi={isB && f >= done - 10} />;
        })}
      </Stage>
      <Text x={1110} y={245} w={740} size={40} weight={800} color={C.muted} style={fadeUp(f, L(2, 0.3))}>
        last step: from the <span style={{ color: C.amber }}>left</span> or from <span style={{ color: C.amber }}>below</span>
      </Text>
      <Card x={1110} y={335} w={720} h={105} style={{ ...fadeUp(f, L(3, 0.1)), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Tex tex="\text{corner} = \text{left} + \text{below}" size={54} />
      </Card>
      {cur && f >= L(3, 0.3) && !q && f < L(9, 0.05) && (
        <div style={{ position: 'absolute', left: 1110, top: 455, width: 720, textAlign: 'center', whiteSpace: 'nowrap' }}>
          {ghost ? <Tex tex="\text{no street in: } 0" size={72} color={C.red} /> : <Tex tex={sumTex(T1, MAIN, cur.p)} size={80} color={C.primary} />}
        </div>
      )}
      {q && (
        <div style={{ position: 'absolute', left: 1110, top: 455, width: 720, textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, L(8, 0.7), 10) }}>
          <Tex tex="17 + 17 = ?" size={90} color={C.green} />
        </div>
      )}
      {f >= L(9, 0.05) && (
        <div style={{ position: 'absolute', left: 1110, top: 455, width: 720, textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, L(9, 0.05), 10) }}>
          <Tex tex="17 + 17 = 34" size={90} color={C.green} />
        </div>
      )}
      <ChoiceRow small x={1110} y={580} start={() => 0} good={L(9, 0.55)} />
      <Answer x={1730} y={790} value="34" chime={CHIME} start={done + 40} />
      <Confetti x={1730} y={790} start={done + 40} seed={7} />
    </>
  );
};

// ---- Solution 2: stop halfway ----

const S2 = G(400);
const IN4 = ['RUUU', 'URUU', 'UURU', 'UUUR']; // A -> (1, 3)
const OUT4 = ['RRRU', 'RRUR', 'RURR', 'URRR']; // (1, 3) -> B
const HALF: Pt[] = [[0, 4], [1, 3], [2, 2], [3, 1], [4, 0]];

const cycle = (f: number, a: number, b: number, n: number) => Math.min(n - 1, Math.max(0, Math.floor(((f - a) / Math.max(1, b - a)) * n)));

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = (i: number, t = 0) => at(scene, i, t);
  const numOp = fadeTo(f, 0, 0, Math.round(scene.lines[0].frames * 0.5));
  const inI = cycle(f, L(4, 0.15), L(4, 0.95), 4);
  const outI = cycle(f, L(5, 0.1), L(5, 0.95), 4);
  const pairs = f >= L(6, 0.1);
  return (
    <>
      <Stage>
        <Board m={S2} w={4} h={4} park={MAIN} tag={0} ghostDot={ease(f, 0, 6)} />
        <g opacity={numOp}>
          {range(5).flatMap((x) => range(5).map((y) => <Num key={`${x}-${y}`} p={S2([x, y])} value={T1[x][y]} s={1} color={x === 2 && y === 2 ? C.red : C.primary} />))}
        </g>
        <path d={`M ${HALF.map((p) => S2(p).join(' ')).join(' L ')}`} fill="none" stroke={C.violet} strokeWidth={10} strokeLinecap="round" strokeDasharray={1} pathLength={1} strokeDashoffset={1 - ease(f, L(1, 0.15), Math.round(scene.lines[1].frames * 0.6))} strokeOpacity={0.9} />
        {HALF.map((p, i) => (
          <circle key={i} cx={S2(p)[0]} cy={S2(p)[1]} r={22 * pop(f, L(1, 0.25 + i * 0.1), fps)} fill={C.violet} stroke="#fff" strokeWidth={4} />
        ))}
        <Cross p={S2([2, 2])} opacity={ease(f, L(2, 0.35), 10)} size={64} />
        <Route m={S2} route="UUUURRRR" color={C.violet} progress={ease(f, L(3, 0.1), Math.round(scene.lines[3].frames * 0.7))} opacity={fadeTo(f, L(4, 0.1), 0, 8)} width={14} />
        {f >= L(4, 0.1) && <Route m={S2} route={IN4[inI]} color={C.violet} progress={ease(f, L(4, 0.15) + inI * Math.round((L(4, 0.95) - L(4, 0.15)) / 4), 18)} width={14} opacity={fadeTo(f, L(7, 0.05), 0, 8)} />}
        {f >= L(5, 0.1) && <Route m={S2} route={OUT4[outI]} start={[1, 3]} color={C.amber} progress={ease(f, L(5, 0.1) + outI * Math.round((L(5, 0.95) - L(5, 0.1)) / 4), 18)} width={14} opacity={fadeTo(f, L(7, 0.05), 0, 8)} />}
        <Num p={S2([0, 4])} value={1} s={pop(f, L(3, 0.5), fps)} color={C.violet} hi />
        <Num p={S2([1, 3])} value={16} s={pop(f, L(6, 0.6), fps)} color={C.violet} hi />
        <Num p={S2([4, 0])} value={1} s={pop(f, L(7, 0.2), fps)} color={C.violet} hi />
        <Num p={S2([3, 1])} value={16} s={pop(f, L(7, 0.35), fps)} color={C.violet} hi />
      </Stage>
      <Tx x={1110} y={150} start={L(3, 0.4)} size={56} color={C.violet} tex="1 \times 1 = 1" />
      {f >= L(4, 0.1) && (
        <div style={{ position: 'absolute', left: 1110, top: 250, ...fadeUp(f, L(4, 0.1)), opacity: ease(f, L(4, 0.1)) * fadeTo(f, L(7, 0.05), 0.35, 10) }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginBottom: 8 }}>4 ways in</div>
          {IN4.map((s, i) => (
            <div key={s} style={{ marginBottom: 12, opacity: f >= L(4, 0.15) + i * Math.round((L(4, 0.95) - L(4, 0.15)) / 4) ? 1 : 0.25 }}>
              <StepChips s={s} />
            </div>
          ))}
        </div>
      )}
      {f >= L(5, 0.05) && (
        <div style={{ position: 'absolute', left: 1440, top: 250, ...fadeUp(f, L(5, 0.05)), opacity: ease(f, L(5, 0.05)) * fadeTo(f, L(7, 0.05), 0.35, 10) }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginBottom: 8 }}>4 ways on</div>
          {OUT4.map((s, i) => (
            <div key={s} style={{ marginBottom: 12, opacity: f >= L(5, 0.1) + i * Math.round((L(5, 0.95) - L(5, 0.1)) / 4) ? 1 : 0.25 }}>
              <StepChips s={s} />
            </div>
          ))}
        </div>
      )}
      {pairs && <Tx x={1110} y={575} start={L(6, 0.3)} size={64} color={C.violet} tex="4 \times 4 = 16" />}
      <Tx x={1110} y={655} start={L(7, 0.55)} size={56} color={C.green} tex="1 + 16 + 16 + 1 = 34" />
      <Pill x={1110} y={750} color={C.violet} style={fadeUp(f, L(8, 0.2))}>Blocked middle, square grid</Pill>
    </>
  );
};

// ---- traps ----

const TG = G(150, 800, 125);
const THROUGH = 'RRUURRUU'; // through the park's middle corner
const STRAIGHT = ['UURRRRUU', 'RRUUUURR']; // straight across the park, sideways and upward
const TURN = 'UURRUURR'; // turns at the middle corner
const CARDS: { c: number; tex: string; note: string; line: number }[] = [
  { c: 1, tex: '6 \\times 6 = 36', note: 'only through the park', line: 1 },
  { c: 4, tex: '34 + 36 = 70', note: 'park forgotten', line: 3 },
  { c: 3, tex: '70 - 6 = 64', note: 'ways in only', line: 4 },
  { c: 2, tex: '70 - 18 = 52', note: 'straight ones only', line: 5 },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Board m={TG} w={4} h={4} park={MAIN} tag={0} ghost={ease(f, L(0, 0.1), 12)} ghostDot={0} stroke={7} />
        <Route m={TG} route={THROUGH} color={C.red} progress={ease(f, L(2, 0.1), 40)} opacity={fadeTo(f, L(5, 0.02), 0, 10)} width={11} />
        {STRAIGHT.map((r, i) => (
          <Route key={r} m={TG} route={r} color={C.red} progress={ease(f, L(5, 0.1 + i * 0.45), 40)} opacity={fadeTo(f, i ? L(6, 0.45) : L(5, 0.5), 0, 10)} width={11} />
        ))}
        <Route m={TG} route={TURN} color={C.red} progress={ease(f, L(6, 0.55), 40)} width={11} />
        <Num p={TG([1, 2])} value={3} r={36} s={pop(f, L(0, 0.45), fps)} color={C.red} />
        <Num p={TG([2, 1])} value={3} r={36} s={pop(f, L(0, 0.55), fps)} color={C.red} />
        <Num p={TG([2, 2])} value={6} r={36} s={pop(f, L(0, 0.85), fps)} color={C.red} hi />
      </Stage>
      {CARDS.map((k, i) => {
        const t = L(k.line, 0.35);
        const s = fadeUp(f, t);
        const y = 160 + i * 130;
        return (
          <div key={k.c} style={{ position: 'absolute', left: 880, top: y, width: 960, height: 110, background: C.card, borderRadius: 24, border: `6px solid ${C.red}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', ...s }}>
            <div style={{ width: 70, height: 70, marginLeft: 22, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{'ABCDE'[k.c]}</div>
            <div style={{ marginLeft: 28, whiteSpace: 'nowrap' }}>
              <Tex tex={k.tex} size={56} color={C.red} />
            </div>
            <div style={{ marginLeft: 'auto', marginRight: 26, fontSize: 38, fontWeight: 800, color: C.red, whiteSpace: 'nowrap' }}>{k.note}</div>
          </div>
        );
      })}
      <Tx x={880} y={690} start={L(6, 0.15)} size={60} color={C.red} tex="9 + 9 = 18" />
      <Text x={1250} y={702} w={600} size={40} weight={800} color={C.muted} style={fadeUp(f, L(6, 0.55))}>
        one turns in the middle
      </Text>
    </>
  );
};

// ---- variant ----

const VG = (ox: number, u = 150) => G(ox, 730, u);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = VG(300);
  const pulse = ease(f, at(scene, 1, 0.2), 10) * (0.5 + 0.5 * Math.sin((f - at(scene, 1, 0.2)) / 4));
  return (
    <>
      <Stage>
        <Board m={m} w={4} h={3} park={VAR} draw={ease(f, at(scene, 0, 0.2), 20)} hl={pulse} />
        <Brace a={m([0, 0])} b={m([4, 0])} dx={0} dy={34} color={C.primary} label="4" opacity={ease(f, at(scene, 0, 0.5), 12)} />
        <Brace a={m([0, 0])} b={m([0, 3])} dx={-34} dy={0} color={C.violet} label="3" opacity={ease(f, at(scene, 0, 0.75), 12)} />
      </Stage>
      <Pill x={1050} y={200} color={C.violet} style={fadeUp(f, at(scene, 0, 0.1))}>Your turn!</Pill>
      <Text x={1050} y={320} w={780} size={52} weight={900} style={fadeUp(f, at(scene, 0, 0.5))}>
        <span style={{ color: C.primary }}>4 blocks wide</span>, <span style={{ color: C.violet }}>3 blocks tall</span>.
      </Text>
      <Text x={1050} y={460} w={780} size={50} weight={700} style={fadeUp(f, at(scene, 1, 0.1))}>
        The park moves to the bottom right. Its edge streets are open.
      </Text>
      <Text x={1050} y={650} w={780} size={50} weight={900} color={C.primary} style={fadeUp(f, at(scene, 2, 0.1))}>
        How many routes from A to B?
      </Text>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = (i: number, t = 0) => at(scene, i, t);
  const m = VG(300);
  const rev: Reveal[] = [
    ...range(5).map((x): Reveal => ({ p: [x, 0], at: L(0, 0.2 + x * 0.1) })),
    { p: [3, 1], at: L(0, 0.9) },
    { p: [0, 1], at: L(1, 0.15) },
    { p: [1, 1], at: L(1, 0.3) },
    { p: [2, 1], at: L(1, 0.45) },
    { p: [4, 1], at: L(1, 0.85) },
    { p: [0, 2], at: L(2, 0.1) },
    { p: [1, 2], at: L(2, 0.25) },
    { p: [2, 2], at: L(2, 0.42) },
    { p: [3, 2], at: L(2, 0.6) },
    { p: [4, 2], at: L(2, 0.85) },
    { p: [0, 3], at: L(3, 0.12) },
    { p: [1, 3], at: L(3, 0.26) },
    { p: [2, 3], at: L(3, 0.4) },
    { p: [3, 3], at: L(3, 0.52) },
    { p: [4, 3], at: L(4, 0.05) },
  ];
  const inner = rev.filter((r) => r.p[1] > 0 && r.p[0] > 0 && !(r.p[0] === 4 && r.p[1] === 3)).sort((a, b) => a.at - b.at);
  const cur = [...inner].reverse().find((r) => f >= r.at - 6);
  const zero = cur && inPark(cur.p[0], cur.p[1], VAR);
  const q = f >= L(3, 0.75) && f < L(4, 0.05);
  const done = L(4, 0.97);
  return (
    <>
      <Stage>
        <Board m={m} w={4} h={3} park={VAR} tag={fadeTo(f, L(0, 0.8), 0, 10)} ghostDot={ease(f, L(0, 0.85), 10)} />
        {rev.map((r) => {
          const [x, y] = r.p;
          const z = inPark(x, y, VAR);
          const isB = x === 4 && y === 3;
          return <Num key={`${x}-${y}`} p={m(r.p)} value={T2[x][y]} r={38} s={pop(f, r.at, fps)} color={z ? C.red : isB ? C.green : C.primary} hi={isB} />;
        })}
      </Stage>
      {cur && !q && f < L(4, 0.05) && (
        <div style={{ position: 'absolute', left: 1050, top: 300, width: 780, whiteSpace: 'nowrap', textAlign: 'center' }}>
          {zero ? <Tex tex="\text{no street in: } 0" size={72} color={C.red} /> : <Tex tex={sumTex(T2, VAR, cur.p)} size={80} color={C.primary} />}
        </div>
      )}
      {q && (
        <div style={{ position: 'absolute', left: 1050, top: 300, width: 780, whiteSpace: 'nowrap', textAlign: 'center', opacity: ease(f, L(3, 0.75), 10) }}>
          <Tex tex="16 + 7 = ?" size={90} color={C.green} />
        </div>
      )}
      {f >= L(4, 0.05) && (
        <div style={{ position: 'absolute', left: 1050, top: 300, width: 780, whiteSpace: 'nowrap', textAlign: 'center', opacity: ease(f, L(4, 0.05), 10) }}>
          <Tex tex="16 + 7 = 23" size={90} color={C.green} />
        </div>
      )}
      <Answer x={1450} y={620} value="23" chime={CHIME} start={done - 6} />
      <div style={{ position: 'absolute', inset: 0, clipPath: 'inset(0 0 0 1000px)' }}>
        <Confetti x={1450} y={620} start={done - 6} seed={11} />
      </div>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = G(400);
  const t0 = at(scene, 0, 0.15);
  const out = fadeTo(f, at(scene, 1, 0.05), 0, 10);
  const fx = S1([3, 3]);
  return (
    <div style={{ opacity: out }}>
      <Pill x={1110} y={150} color={C.violet} style={fadeUp(f, 4)}>The big idea</Pill>
      <Stage>
        <Board m={m} w={4} h={4} park={MAIN} tag={fadeTo(f, at(scene, 0, 0.55), 0, 10)} ghostDot={ease(f, at(scene, 0, 0.6), 10)} />
        <Arrow a={[S1([2, 3])[0] + 46, fx[1]]} b={[fx[0] - 48, fx[1]]} color={C.amber} opacity={ease(f, t0, 10)} />
        <Arrow a={[fx[0], S1([3, 2])[1] - 46]} b={[fx[0], fx[1] + 48]} color={C.amber} opacity={ease(f, t0 + 6, 10)} />
        <Num p={fx} value={T1[3][3]} s={pop(f, t0 + 16, 30)} />
        <Num p={S1([2, 2])} value={0} s={pop(f, at(scene, 0, 0.6), 30)} color={C.red} />
      </Stage>
      <Tx x={1110} y={290} start={t0} size={64} tex="\text{left} + \text{below}" />
      <Tx x={1110} y={440} start={at(scene, 0, 0.6)} size={64} color={C.red} tex="\text{no street in: } 0" />
    </div>
  );
};

const RecapScene: SceneComponent = (props) => (
  <>
    <Recap {...props} />
    <SignOff start={at(props.scene, 1, 0.1)} text="See you soon!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(4, 4, MAIN, 100, 250, <>Only right or up, from A to B. How many routes go around the park?</>),
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(4, 3, VAR, 100, 250, <>Park at the bottom right of a 4 by 3 grid. How many routes from A to B?</>),
  'variant-answer': VariantAnswer,
  recap: RecapScene,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-24-around-the-square-park-thumb`): the street grid with the park, a walker at A, B flagged. No numbers, no choices.
export const Thumb: React.FC = () => {
  const m = plane(110, 540, 108);
  const [bx, by] = m([4, 4]);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Walk', <span key="r" style={{ color: C.red }}>Around It?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Board m={m} w={4} h={4} park={MAIN} tag={0} stroke={10} dot={16} labels={50} />
        <Walker p={m([0, 0])} />
        <line x1={bx} y1={by} x2={bx} y2={by - 90} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        <path d={`M ${bx} ${by - 90} L ${bx + 62} ${by - 68} L ${bx} ${by - 46} Z`} fill={C.red} />
      </svg>
    </ThumbFrame>
  );
};
