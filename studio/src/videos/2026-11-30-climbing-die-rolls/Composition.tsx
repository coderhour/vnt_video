import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';

export const SLUG = '2026-11-30-climbing-die-rolls';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREY = '#cfd3de';
const GREEN_SOFT = 'rgba(33, 196, 93, 0.38)';
const RED_SOFT = 'rgba(239, 67, 67, 0.13)';

// ---------- building blocks ----------

const PIPS: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]],
  2: [[0.29, 0.29], [0.71, 0.71]],
  3: [[0.27, 0.27], [0.5, 0.5], [0.73, 0.73]],
  4: [[0.29, 0.29], [0.71, 0.29], [0.29, 0.71], [0.71, 0.71]],
  5: [[0.27, 0.27], [0.73, 0.27], [0.5, 0.5], [0.27, 0.73], [0.73, 0.73]],
  6: [[0.3, 0.24], [0.7, 0.24], [0.3, 0.5], [0.7, 0.5], [0.3, 0.76], [0.7, 0.76]],
};

/** A die face (SVG) with top-left (x, y). `stop` = red outline (the roll that is not greater); `ghost` = dashed "+1?" die. */
const Die: React.FC<{ v?: number; x: number; y: number; s?: number; stop?: boolean; ghost?: boolean; o?: number; sc?: number; green?: boolean; gtext?: string }> = ({
  v, x, y, s = 110, stop, ghost, o = 1, sc = 1, green, gtext = '+1?',
}) => {
  if (o <= 0 || sc <= 0) return null;
  return (
    <g opacity={o} transform={`translate(${x + s / 2} ${y + s / 2}) scale(${sc}) translate(${-s / 2} ${-s / 2})`}>
      <rect
        width={s}
        height={s}
        rx={s * 0.18}
        fill={ghost ? 'rgba(239,67,67,0.06)' : '#fff'}
        stroke={ghost || stop ? C.red : green ? C.green : '#b8bfd0'}
        strokeWidth={ghost || stop ? s * 0.06 : green ? s * 0.06 : s * 0.035}
        strokeDasharray={ghost ? `${s * 0.12} ${s * 0.09}` : undefined}
      />
      {!ghost && v !== undefined && PIPS[v].map(([px, py], i) => <circle key={i} cx={px * s} cy={py * s} r={s * 0.075} fill={C.ink} />)}
      {ghost && (
        <text x={s / 2} y={s / 2} textAnchor="middle" dominantBaseline="central" fontSize={s * 0.42} fontWeight={900} fill={C.red}>
          {gtext}
        </text>
      )}
    </g>
  );
};

const Tag: React.FC<{ x: number; y: number; text: string; w: number; o?: number }> = ({ x, y, text, w, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={x - w / 2} y={y} width={w} height={38} rx={19} fill={C.red} />
      <text x={x} y={y + 20} textAnchor="middle" dominantBaseline="central" fontSize={26} fontWeight={900} fill="#fff">
        {text}
      </text>
    </g>
  );

/** A game strip: dice in a row, each one's height = its value (so a climb looks like a staircase). */
const Strip: React.FC<{
  seq: number[]; x: number; y: number; s?: number; gap?: number; lift?: number; start: (i: number) => number;
  stop?: number; stopAt?: number; labels?: boolean; litAt?: number; tag?: string; tagW?: number; showTag?: boolean; pulse?: number;
}> = ({ seq, x, y, s = 110, gap = 30, lift = 40, start, stop = -1, stopAt, labels, litAt, tag = 'stop', tagW = 96, showTag = true, pulse }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {seq.map((v, i) => {
        const st = start(i);
        const dx = x + i * (s + gap);
        const dy = y - v * lift;
        const isStop = i === stop && f >= (stopAt ?? st);
        const bump = i === stop && pulse !== undefined ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24))) : 1;
        return (
          <g key={i}>
            <Die v={v} x={dx} y={dy} s={s} stop={isStop} sc={pop(f, st) * bump} o={ease(f, st, 6)} />
            {isStop && showTag && <Tag x={dx + s / 2} y={dy - 46} text={tag} w={tagW} o={ease(f, (stopAt ?? st) + 4, 8)} />}
            {labels && (
              <text
                x={dx + s / 2}
                y={y - lift + s + 44}
                textAnchor="middle"
                fontSize={32}
                fontWeight={800}
                fill={litAt !== undefined && f >= litAt + i * 6 ? C.primary : C.muted}
                opacity={ease(f, st, 8)}
              >
                roll {i + 1}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
};

/** A line of math placed at (x, y). */
const M: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; style?: React.CSSProperties }> = ({ x, y, tex, size = 64, color = C.ink, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...style }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);

const Card: React.FC<{ x: number; y: number; w: number; h?: number; border?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, h, border, style, children }) => (
  <div
    style={{
      position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, padding: '22px 32px',
      boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `5px solid ${border}` : undefined, boxSizing: 'border-box', ...style,
    }}
  >
    {children}
  </div>
);

const CHOICES = [
  { k: 'A', tex: '\\dfrac{16807}{7776}' },
  { k: 'B', tex: '\\dfrac{117649}{46656}' },
  { k: 'C', tex: '\\dfrac{1957}{720}' },
  { k: 'D', tex: '\\dfrac{823543}{279936}' },
  { k: 'E', tex: '\\dfrac{164305}{46656}' },
];

const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; per?: number; gapX?: number; gapY?: number }> = ({ x, y, start, size = 52, per = 5, gapX = 20, gapY = 20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexWrap: 'wrap', gap: `${gapY}px ${gapX}px`, width: per === 5 ? 1700 : per * 330 }}>
      {CHOICES.map((c, i) => (
        <div key={c.k} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '10px 24px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 36, fontWeight: 800 }}>{c.k}</span>
          <Tex tex={c.tex} size={size} />
        </div>
      ))}
    </div>
  );
};

/** Roll-tally panel: "roll 1 … roll 8" with each chance filled in at `starts[i]` (null = not yet). */
const PANEL_X = 1390;
const PANEL_Y = 140;
const ROLL_TEX = ['1', '1', '15/36', '20/216', '15/1296', '6/7776', '1/46656', '0'];
const Panel: React.FC<{ starts: (number | null)[]; show?: number; pulse?: [number, number] }> = ({ starts, show = 0, pulse }) => {
  const f = useCurrentFrame();
  return (
    <Card x={PANEL_X} y={PANEL_Y} w={470} h={668} style={{ ...fadeUp(f, show), padding: '16px 28px' }}>
      <div style={{ fontSize: 34, fontWeight: 900, color: C.violet, marginBottom: 4 }}>chance each roll happens</div>
      {range(8).map((i) => {
        const st = starts[i];
        const p = st === null ? 0 : ease(f, st, 12);
        const hit = pulse && pulse[0] === i ? Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[1]) / 36)))) : 0;
        return (
          <div key={i} style={{ height: 73, display: 'flex', alignItems: 'center', gap: 20, borderRadius: 14, background: hit > 0 ? `rgba(123,97,255,${0.16 * hit})` : 'transparent', padding: '0 8px' }}>
            <div style={{ width: 140, fontSize: 38, fontWeight: 800, color: C.muted }}>roll {i + 1}</div>
            <div style={{ opacity: p, transform: `translateX(${(1 - p) * 20}px)`, textDecoration: i === 7 ? 'line-through' : 'none', color: i === 7 ? C.muted : C.ink }}>
              <Tex tex={ROLL_TEX[i]} size={50} />
            </div>
          </div>
        );
      })}
    </Card>
  );
};

// ---------- the 6 x 6 grid (grid + traps) ----------

const GX = 260;
const GY = 200;
const CELL = 100;
type GridP = {
  draw: number; tie?: number | null; below?: number | null; col?: (c: number) => number | null; diag?: number | null; pulse?: number | null; labels?: boolean;
};
const Grid: React.FC<GridP> = ({ draw, tie = null, below = null, col = () => null, diag = null, pulse = null, labels = true }) => {
  const f = useCurrentFrame();
  const beat = pulse === null ? 0 : Math.max(0, Math.sin(((f - pulse) / 9) * 1)) * ease(f, pulse, 8);
  return (
    <g>
      {range(6).flatMap((r) =>
        range(6).map((c) => {
          const r2 = 6 - r; // roll 2 (6 at the top)
          const r1 = c + 1; // roll 1
          const isTie = r2 === r1;
          const isAbove = r2 > r1;
          let fill = '#fff';
          let sc = 1;
          const a = ease(f, draw + (r + c) * 1.2, 8);
          if (isTie && tie !== null && f >= tie) {
            fill = GREY;
            sc = 1 + 0.1 * beat;
          } else if (!isTie && !isAbove && below !== null && f >= below) fill = RED_SOFT;
          else if (isAbove) {
            const st = col(c);
            if (st !== null && f >= st + (5 - r) * 0 + (r2 - r1 - 1) * 3) fill = GREEN_SOFT;
          }
          const cx = GX + c * CELL + CELL / 2;
          const cy = GY + r * CELL + CELL / 2;
          return (
            <g key={`${r}-${c}`} opacity={a} transform={`translate(${cx} ${cy}) scale(${sc}) translate(${-cx} ${-cy})`}>
              <rect x={GX + c * CELL + 2} y={GY + r * CELL + 2} width={CELL - 4} height={CELL - 4} rx={10} fill={fill} stroke={isTie && sc > 1 ? C.red : C.line} strokeWidth={isTie && sc > 1 ? 5 : 3} />
            </g>
          );
        }),
      )}
      {diag !== null && (
        <line x1={GX} y1={GY + 6 * CELL} x2={GX + 6 * CELL} y2={GY} stroke={C.ink} strokeWidth={5} strokeDasharray="14 12" opacity={0.55 * ease(f, diag, 12)} />
      )}
      {labels &&
        range(6).map((i) => (
          <g key={i} opacity={ease(f, draw + 10, 10)}>
            <text x={GX + i * CELL + CELL / 2} y={GY + 6 * CELL + 40} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>
              {i + 1}
            </text>
            <text x={GX - 30} y={GY + i * CELL + CELL / 2 + 2} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={C.muted}>
              {6 - i}
            </text>
          </g>
        ))}
    </g>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const crossed = ease(f, L1 + 4, 10);
  const ghostIn = ease(f, at(scene, 0, 0.45), 14);
  const gx = 360 + 4 * 170;
  return (
    <>
      <Text x={960} y={130} w={1600} size={76} weight={900} align="center" style={{ ...fadeUp(f, 0), textDecoration: crossed > 0.5 ? 'line-through' : 'none', textDecorationColor: C.red, color: crossed > 0.5 ? C.muted : C.ink }}>
        +1 for the stopping roll?
      </Text>
      <Stage>
        <Strip seq={[2, 5, 6, 3]} x={360} y={700} s={130} gap={40} lift={70} start={(i) => 8 + i * 14} stop={3} stopAt={64} labels litAt={L1 + 20} pulse={L1 + 10} />
        <Die ghost x={gx + (1 - ghostIn) * 160} y={700 - 4 * 70} s={130} o={ghostIn * (1 - crossed)} />
        {crossed > 0 && (
          <g opacity={crossed} stroke={C.red} strokeWidth={14} strokeLinecap="round">
            <line x1={gx + 20} y1={700 - 280 + 20} x2={gx + 110} y2={700 - 280 + 110} />
            <line x1={gx + 110} y1={700 - 280 + 20} x2={gx + 20} y2={700 - 280 + 110} />
          </g>
        )}
      </Stage>
      <Text x={1500} y={420} w={420} size={104} weight={900} color={C.violet} align="center" style={fadeUp(f, L1 + 30)}>
        4 rolls
      </Text>
      <Text x={1500} y={560} w={420} size={44} weight={800} color={C.muted} align="center" style={fadeUp(f, L1 + 44)}>
        the 3 counts too
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={130} y={150} w={1660} style={{ padding: '36px 50px', fontSize: 54, fontWeight: 600, lineHeight: 1.5, ...fadeUp(f, 0) }}>
        A fair six-sided die is rolled <Mark on={at(scene, 1, 0.35)}>again and again</Mark>. We keep rolling{' '}
        <Mark on={at(scene, 2, 0.3)}>as long as each roll is greater than the roll before it</Mark>. We stop right after the first roll that is not greater.{' '}
        <Mark on={at(scene, 3, 0.45)}>What is the expected number of rolls?</Mark>
      </Card>
      <Chips x={130} y={620} size={62} gapX={22} start={(i) => at(scene, 4, 0.12 + i * 0.1)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={140} w={1700} size={64} weight={600} align="center" style={fadeUp(f, 0)}>
        <Mark on={at(scene, 0, 0.12)}>expected number of rolls</Mark>
      </Text>
      <Text x={960} y={226} w={1700} size={44} weight={800} color={C.muted} align="center" style={fadeUp(f, at(scene, 0, 0.5))}>
        = the average over many, many games
      </Text>
      <Stage>
        <Strip seq={[2, 5, 6, 3]} x={260} y={470} s={100} gap={30} lift={22} start={(i) => at(scene, 1, 0.12 + i * 0.12)} stop={3} showTag />
        <Strip seq={[4, 4]} x={260} y={730} s={100} gap={30} lift={22} start={(i) => at(scene, 2, 0.1 + i * 0.18)} stop={1} tag="tie, stop" tagW={150} />
      </Stage>
      <Text x={850} y={380} w={500} size={72} weight={900} color={C.violet} style={fadeUp(f, at(scene, 1, 0.75))}>
        4 rolls
      </Text>
      <Text x={540} y={640} w={500} size={72} weight={900} color={C.violet} style={fadeUp(f, at(scene, 2, 0.8))}>
        2 rolls
      </Text>
    </>
  );
};

const makePause = (prompt: React.ReactNode, withChoices: boolean, body?: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={110} y={150} w={1080} style={{ padding: '26px 40px', fontSize: 44, fontWeight: 600, lineHeight: 1.45, ...fadeUp(f, 4) }}>
        {prompt}
      </Card>
      {withChoices && <Chips x={110} y={500} start={() => 8} size={50} per={3} gapX={16} gapY={18} />}
      {body}
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

const Tally: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const GAMES = [[2, 5, 6, 3], [4, 4], [1, 3, 2], [3, 6, 1], [1, 2, 4, 3]];
  const X0 = 120;
  const Y0 = 190;
  const CW = 120;
  const RH = 112;
  const COUNTS = [5, 5, 4, 2];
  const sweep = (c: number) => at(scene, 1, 0.42 + c * 0.13);
  return (
    <>
      <Stage>
        {COUNTS.map((_, c) => {
          const a = ease(f, sweep(c), 10) * fadeTo(f, sweep(c) + 26, 0.0, 10);
          return <rect key={c} x={X0 + c * CW - 14} y={Y0 - 16} width={CW - 4 + 8} height={5 * RH + 4} rx={18} fill={C.violetSoft} opacity={a} />;
        })}
        {GAMES.map((g, r) => (
          <Strip key={r} seq={g} x={X0} y={Y0 + r * RH + 0} s={88} gap={32} lift={0} start={(i) => at(scene, 1, 0.04 + r * 0.06 + i * 0.015)} stop={g.length - 1} showTag={false} />
        ))}
      </Stage>
      {COUNTS.map((n, c) => (
        <Text key={c} x={X0 + c * CW - 8} y={Y0 + 5 * RH - 14} w={CW} size={56} weight={900} color={C.violet} align="center" style={fadeUp(f, sweep(c) + 6)}>
          {n}
        </Text>
      ))}
      {GAMES.map((g, r) => (
        <Text key={r} x={X0 + 4 * CW + 10} y={Y0 + r * RH + 14} w={150} size={38} weight={800} color={C.muted} style={fadeUp(f, at(scene, 1, 0.82))}>
          {g.length} rolls
        </Text>
      ))}
      <M x={760} y={190} tex="5+5+4+2=16" size={50} color={C.violet} style={fadeUp(f, at(scene, 1, 0.9))} />
      <M x={760} y={275} tex="4+2+3+3+4=16" size={50} color={C.muted} style={fadeUp(f, at(scene, 1, 0.93))} />
      <M x={745} y={365} tex="\dfrac{16}{5}=\underset{\scriptstyle\text{roll 1}}{\dfrac55}+\underset{\scriptstyle\text{roll 2}}{\dfrac55}+\underset{\scriptstyle\text{roll 3}}{\dfrac45}+\underset{\scriptstyle\text{roll 4}}{\dfrac25}" size={42} color={C.violet} style={fadeUp(f, at(scene, 2, 0.15))} />
      {['average =', 'chance of roll 1', '+ chance of roll 2', '+ chance of roll 3', '+ …'].map((t, i) => (
        <Text key={i} x={760} y={500 + i * 62} w={560} size={44} weight={800} color={i === 0 ? C.violet : C.ink} style={fadeUp(f, at(scene, 3, 0.1 + i * 0.12))}>
          {t}
        </Text>
      ))}
      <Panel starts={[at(scene, 4, 0.3), at(scene, 4, 0.62), null, null, null, null, null, null]} show={at(scene, 3, 0.3)} />
    </>
  );
};

const GridScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const colStart = (c: number) => L2 + 70 + c * 22;
  const cnt = [5, 4, 3, 2, 1, 0];
  return (
    <>
      <Text x={930} y={190} w={460} size={54} weight={900} color={C.violet} style={fadeUp(f, 4)}>
        roll 2 &gt; roll 1
      </Text>
      <Stage>
        <Grid draw={at(scene, 1, 0.05)} tie={L2 + 10} below={L2 + 30} col={colStart} diag={L2 + 40} />
      </Stage>
      {cnt.map((n, c) => (
        <Text key={c} x={GX + c * CELL} y={GY - 66} w={CELL} size={50} weight={900} color={C.green} align="center" style={fadeUp(f, colStart(c) + 6)}>
          {n}
        </Text>
      ))}
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'rotate(-90deg)', transformOrigin: `130px ${GY + 3 * CELL}px` }}>
        <Text x={130} y={GY + 3 * CELL - 22} w={300} size={36} weight={800} color={C.muted} align="center" style={fadeUp(f, at(scene, 1, 0.4))}>
          roll 2
        </Text>
      </div>
      <Text x={GX + 6 * CELL + 20} y={GY + 6 * CELL + 14} w={200} size={34} weight={800} color={C.muted} style={fadeUp(f, at(scene, 1, 0.4))}>
        ← roll 1
      </Text>
      <Text x={930} y={270} w={440} size={38} weight={800} color={C.muted} style={fadeUp(f, at(scene, 1, 0.5))}>
        36 squares, all equally likely
      </Text>
      <M x={930} y={420} tex="5+4+3+2+1" size={48} color={C.green} style={fadeUp(f, at(scene, 2, 0.62))} />
      <M x={930} y={500} tex="=15" size={64} color={C.green} style={fadeUp(f, at(scene, 3, 0.1))} />
      <M x={930} y={600} tex="\Rightarrow \ 15/36" size={64} style={fadeUp(f, at(scene, 3, 0.45))} />
      <Panel starts={[0, 0, at(scene, 3, 0.6), null, null, null, null, null]} show={0} pulse={[2, at(scene, 3, 0.6)]} />
    </>
  );
};

const OrderMini: React.FC<{ seq: number[]; x: number; y: number; ok: boolean; start: number; s?: number }> = ({ seq, x, y, ok, start, s = 76 }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={ease(f, start, 10) * (ok ? 1 : 0.55)}>
      {ok && <rect x={x - 12} y={y - 12} width={3 * (s + 10) + 14} height={s + 24} rx={16} fill={GREEN_SOFT} />}
      {seq.map((v, i) => (
        <Die key={i} v={v} x={x + i * (s + 10)} y={y} s={s} green={ok} />
      ))}
    </g>
  );
};

const Choose: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const win = (a: number, b: number) => ease(f, a, 12) * (b > 0 ? fadeTo(f, b - 6, 0, 10) : 1);
  const orders = [[2, 4, 5], [2, 5, 4], [4, 2, 5], [4, 5, 2], [5, 2, 4], [5, 4, 2]];
  const calc = (i: number, head: string, a: string, b: string, c: string, nextStart: number) => {
    const o = win(L(i), nextStart);
    return (
      <div style={{ opacity: o }}>
        <Pill x={150} y={170} color={C.violet}>{head}</Pill>
        <M x={150} y={270} tex={a} size={68} style={fadeUp(f, L(i, 0.25))} />
        <M x={150} y={460} tex={b} size={68} style={fadeUp(f, L(i, 0.45))} />
        <M x={780} y={330} tex={c} size={84} color={C.violet} style={fadeUp(f, L(i, 0.7))} />
      </div>
    );
  };
  return (
    <>
      {/* L0: three climbing dice */}
      <div style={{ opacity: win(L(0), L(1)) }}>
        <Stage>
          {[2, 4, 5].map((v, i) => (
            <Die key={i} v={v} x={200 + i * 300} y={620 - v * 52} s={130} sc={pop(f, L(0, 0.2 + i * 0.2))} o={ease(f, L(0, 0.2 + i * 0.2), 6)} />
          ))}
          {[0, 1].map((i) => (
            <text key={i} x={200 + i * 300 + 215} y={560} textAnchor="middle" fontSize={96} fontWeight={900} fill={C.violet} opacity={ease(f, L(0, 0.45 + i * 0.2), 8)}>
              &lt;
            </text>
          ))}
          {[0, 1, 2].map((i) => (
            <text key={i} x={200 + i * 300 + 65} y={780} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.muted} opacity={ease(f, L(0, 0.2 + i * 0.2), 8)}>
              roll {i + 3 - 2 + 0}
            </text>
          ))}
        </Stage>
      </div>
      {/* L1: a set of faces, six orders */}
      <div style={{ opacity: win(L(1), L(2)) }}>
        <Pill x={150} y={170} color={C.violet}>the set {'{2, 4, 5}'}</Pill>
        <Stage>
          {orders.map((o, i) => (
            <OrderMini key={i} seq={o} x={170 + (i % 2) * 500} y={280 + Math.floor(i / 2) * 118} ok={i === 0} start={L(1, 0.2 + i * 0.07)} />
          ))}
        </Stage>
        <Text x={170} y={625} w={900} size={44} weight={800} color={C.green} style={fadeUp(f, L(1, 0.6))}>
          only 1 of the 6 orders climbs
        </Text>
        <Card x={170} y={705} w={900} h={104} border={C.red} style={{ padding: '0 24px', display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, L(1, 0.75)) }}>
          <svg width={260} height={86} viewBox="0 0 260 86">
            <Die v={4} x={0} y={10} s={66} />
            <Die v={4} x={80} y={10} s={66} stop />
            <Die v={5} x={160} y={10} s={66} />
          </svg>
          <div style={{ fontSize: 38, fontWeight: 800, color: C.red }}>has a tie: never climbs</div>
        </Card>
      </div>
      {calc(2, 'roll 4', '\\dbinom{6}{3}=20', '6^3=216', '\\dfrac{20}{216}', L(3))}
      {calc(3, 'roll 5', '\\dbinom{6}{4}=15', '6^4=1296', '\\dfrac{15}{1296}', L(4))}
      {calc(4, 'roll 6', '\\dbinom{6}{5}=6', '6^5=7776', '\\dfrac{6}{7776}', L(5))}
      {/* L5: the one full climb */}
      <div style={{ opacity: win(L(5), L(6)) }}>
        <Pill x={150} y={170} color={C.violet}>roll 7</Pill>
        <Stage>
          {[1, 2, 3, 4, 5, 6].map((v, i) => (
            <Die key={i} v={v} x={150 + i * 175} y={640 - v * 50} s={120} sc={pop(f, L(5, 0.08 + i * 0.1))} o={ease(f, L(5, 0.08 + i * 0.1), 6)} />
          ))}
        </Stage>
        <M x={150} y={300} tex="\dfrac{1}{6^6}=\dfrac{1}{46656}" size={64} style={fadeUp(f, L(5, 0.6))} />
      </div>
      {/* L6: no roll 8 */}
      <div style={{ opacity: ease(f, L(6), 12) }}>
        <Pill x={150} y={170} color={C.violet}>roll 8</Pill>
        <Stage>
          <Die v={6} x={300} y={330} s={170} />
          <Die ghost gtext="?" x={620} y={330} s={170} o={0.7} />
          <g stroke={C.red} strokeWidth={14} strokeLinecap="round" opacity={ease(f, L(6, 0.35), 10)}>
            <line x1={650} y1={360} x2={760} y2={470} />
            <line x1={760} y1={360} x2={650} y2={470} />
          </g>
        </Stage>
        <Text x={150} y={590} w={1100} size={60} weight={900} color={C.ink} style={fadeUp(f, L(6, 0.3))}>
          Nothing beats a 6. Chance: 0
        </Text>
      </div>
      <Panel
        starts={[0, 0, 0, L(2, 0.8), L(3, 0.8), L(4, 0.8), L(5, 0.85), L(6, 0.5)]}
        show={0}
        pulse={f < L(3) ? [3, L(2, 0.8)] : f < L(4) ? [4, L(3, 0.8)] : f < L(5) ? [5, L(4, 0.8)] : f < L(6) ? [6, L(5, 0.85)] : [7, L(6, 0.5)]}
      />
    </>
  );
};

const TABLE = [
  { o: '1', top: 46656 },
  { o: '1', top: 46656 },
  { o: '15/36', top: 19440 },
  { o: '20/216', top: 4320 },
  { o: '15/1296', top: 540 },
  { o: '6/7776', top: 36 },
  { o: '1/46656', top: 1 },
];
const SCALE = [46656, 46656, 1296, 216, 36, 6, 1];
const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const topStart = (i: number) => (i < 3 ? at(scene, 1, 0.3 + i * 0.22) : at(scene, 2, 0.08 + (i - 3) * 0.2));
  const L5 = at(scene, 5);
  return (
    <>
      <Text x={120} y={140} w={400} size={36} weight={800} color={C.muted} style={fadeUp(f, 4)}>chance</Text>
      <Text x={560} y={140} w={600} size={36} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.3))}>over 46656</Text>
      <Text x={960} y={140} w={260} size={36} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.6))}>scale up by</Text>
      {TABLE.map((r, i) => {
        const y = 190 + i * 88;
        const t = topStart(i);
        const shown = f >= t;
        const hot = ease(f, t, 8) * fadeTo(f, t + 40, 0.0, 10);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 120, top: y + 10, width: 150, fontSize: 36, fontWeight: 800, color: C.muted, ...fadeUp(f, 4 + i * 4) }}>roll {i + 1}</div>
            <M x={280} y={y} tex={r.o} size={50} style={fadeUp(f, 4 + i * 4)} />
            <div style={{ position: 'absolute', left: 520, top: y + 4, fontSize: 44, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 0, 0.3 + i * 0.07)) }}>=</div>
            <div style={{ position: 'absolute', left: 960, top: y + 8, fontSize: 44, fontWeight: 800, color: C.blue, ...fadeUp(f, at(scene, 0, 0.6 + i * 0.05)) }}>×{SCALE[i]}</div>
            <div style={{ position: 'absolute', left: 580, top: y, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.3 + i * 0.07)), borderRadius: 14, background: hot > 0 ? `rgba(123,97,255,${0.18 * hot})` : 'transparent', padding: '0 10px' }}>
              <Tex tex={shown ? `\\textcolor{#7b61ff}{${r.top}}/46656` : '\\textcolor{#8a91a0}{?}/46656'} size={50} />
            </div>
          </div>
        );
      })}
      <Card x={1230} y={170} w={620} style={{ ...fadeUp(f, at(scene, 3, 0.05)), padding: '14px 28px' }}>
        <div style={{ fontSize: 34, fontWeight: 800, color: C.muted }}>add the tops</div>
        <M x={28} y={52} tex="=117649" size={78} color={C.violet} style={{ position: 'relative', left: 0, top: 0 }} />
      </Card>
      <Card x={1230} y={370} w={620} style={{ ...fadeUp(f, at(scene, 4, 0.1)), padding: '14px 28px' }}>
        <div style={{ fontSize: 34, fontWeight: 800, color: C.muted }}>average</div>
        <Tex tex="=\dfrac{117649}{46656}" size={72} color={C.violet} />
      </Card>
      <Text x={1230} y={620} w={420} size={80} weight={900} color={C.ink} style={fadeUp(f, at(scene, 5, 0.1))}>
        ≈ 2.52
      </Text>
      <Answer x={1730} y={680} value="B" chime={CHIME} start={at(scene, 5, 0.97)} />
      {f > L5 + 40 && <Confetti x={1730} y={680} start={at(scene, 5, 0.97)} seed={7} />}
    </>
  );
};

const BINOM = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1], [1, 5, 10, 10, 5, 1], [1, 6, 15, 20, 15, 6, 1]];
const PAIRS = ['1/1', '6/6', '15/36', '20/216', '15/1296', '6/7776', '1/46656'];
const TOPS = [1, 6, 15, 20, 15, 6, 1];
const BOTS = ['1', '6', '36', '216', '1296', '7776', '46656'];
const Pascal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tabOut = fadeTo(f, L(2, 0.05), 0, 14);
  const fm = (i: number, tex: string, y: number, size = 60, color = C.ink, x = 170) => (
    <M x={x} y={y} tex={tex} size={size} color={color} style={fadeUp(f, L(i, 0.1))} />
  );
  return (
    <>
      <div style={{ opacity: tabOut }}>
        {PAIRS.map((p, i) => {
          const y = 150 + i * 90;
          const hot = ease(f, L(0, 0.35 + i * 0.07), 8);
          const [top] = p.split('/');
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: 90, top: y + 14, width: 150, fontSize: 36, fontWeight: 800, color: C.muted, ...fadeUp(f, i * 3) }}>roll {i + 1}</div>
              <M x={250} y={y} tex={i < 2 && ease(f, L(0, 0.2), 8) < 0.5 ? '1' : `\\textcolor{${hot > 0.5 ? '#7b61ff' : '#333333'}}{${top}}/${BOTS[i]}`} size={52} style={fadeUp(f, i * 3)} />
              <div style={{ position: 'absolute', left: 680, top: y + 10, fontSize: 48, fontWeight: 900, color: C.blue, ...fadeUp(f, L(1, 0.3 + i * 0.07)) }}>6<sup style={{ fontSize: 32 }}>{i}</sup></div>
            </div>
          );
        })}
        {/* Pascal's triangle */}
        <div style={{ opacity: ease(f, L(1, 0.05), 14) }}>
          <Text x={1480} y={140} w={600} size={36} weight={800} color={C.muted} align="center">Pascal's triangle</Text>
          {BINOM.map((row, r) =>
            row.map((n, k) => {
              const cx = 1480 + (k - (row.length - 1) / 2) * 100;
              const cy = 215 + r * 88;
              const last = r === 6;
              const hl = ease(f, L(1, 0.4), 10);
              return (
                <div key={`${r}-${k}`} style={{ position: 'absolute', left: cx - 48, top: cy - 36, width: 94, height: 72, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: last && hl > 0.5 ? '#fff' : C.ink, background: last ? `rgba(123,97,255,${0.12 + 0.88 * hl})` : 'transparent', transform: last ? `scale(${1 + 0.08 * Math.sin(Math.PI * hl)})` : undefined }}>
                  {n}
                </div>
              );
            }),
          )}
        </div>
      </div>
      <div style={{ opacity: ease(f, L(2, 0.05), 14) }}>
        {fm(2, '\\sum_{k=0}^{6}\\dbinom{6}{k}\\left(\\dfrac{1}{6}\\right)^{k}', 150, 56)}
        {fm(3, '=\\left(1+\\dfrac{1}{6}\\right)^{6}', 330, 56)}
        {fm(4, '=\\left(\\dfrac{7}{6}\\right)^{6}', 500, 56, C.violet)}
        {fm(5, '7^6=117649', 300, 56, C.ink, 1000)}
        <M x={1000} y={430} tex="\dfrac{7^6}{6^6}=\dfrac{117649}{46656}" size={56} style={fadeUp(f, L(5, 0.5))} />
      </div>
      <Answer x={1700} y={640} value="B" chime={CHIME} start={L(6, 0.8)} />
      <Card x={1000} y={620} w={560} border={C.violet} style={{ ...fadeUp(f, L(7, 0.1)), padding: '16px 28px' }}>
        <div style={{ fontSize: 38, fontWeight: 900, color: C.violet }}>Tip</div>
        <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.3 }}>choose number ÷ power</div>
        <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.3 }}>→ binomial theorem</div>
      </Card>
    </>
  );
};

const TrapHead: React.FC<{ k: string; x?: number; y?: number; style?: React.CSSProperties }> = ({ k, x = 110, y = 130, style }) => (
  <Pill x={x} y={y} color={C.red} style={style}>Choice {k}</Pill>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const winE = ease(f, 0, 10) * fadeTo(f, L(2) - 8, 0, 10);
  const winC = ease(f, L(2), 10) * fadeTo(f, L(5) - 8, 0, 10);
  const winAD = ease(f, L(5), 10);
  const gx = 960;
  return (
    <>
      {/* E */}
      <div style={{ opacity: winE }}>
        <TrapHead k="E" />
        <M x={110} y={230} tex="\dfrac{164305}{46656}=\dfrac{117649}{46656}+1" size={64} style={fadeUp(f, L(0, 0.3))} />
        <Text x={1000} y={350} w={380} size={56} weight={900} color={C.red} style={fadeUp(f, L(0, 0.5))}>≈ 3.52</Text>
        <Stage>
          <Strip seq={[2, 5, 6, 3]} x={260} y={760} s={100} gap={34} lift={24} start={(i) => 6 + i * 8} stop={3} showTag={false} labels litAt={L(1, 0.55)} />
          <Die ghost x={260 + 4 * 134} y={760 - 4 * 24} s={100} o={ease(f, L(0, 0.55), 10) * (1 - ease(f, L(1, 0.5), 10) * 0.4)} />
          <g stroke={C.red} strokeWidth={12} strokeLinecap="round" opacity={ease(f, L(1, 0.45), 8)}>
            <line x1={260 + 4 * 134 + 18} y1={760 - 96 + 18} x2={260 + 4 * 134 + 82} y2={760 - 96 + 82} />
            <line x1={260 + 4 * 134 + 82} y1={760 - 96 + 18} x2={260 + 4 * 134 + 18} y2={760 - 96 + 82} />
          </g>
        </Stage>
        <Text x={1150} y={440} w={700} size={52} weight={900} color={C.violet} style={fadeUp(f, L(1, 0.25))}>
          the 3 is already in "4 rolls"
        </Text>
      </div>
      {/* C */}
      <div style={{ opacity: winC }}>
        <TrapHead k="C" />
        <div style={{ opacity: fadeTo(f, L(3) - 6, 0, 10) }}>
          <M x={110} y={260} tex="\dfrac{1957}{720}=1+1+\dfrac{1}{2!}+\dfrac{1}{3!}+\dfrac{1}{4!}+\dfrac{1}{5!}+\dfrac{1}{6!}" size={56} style={fadeUp(f, L(2, 0.3))} />
          <Text x={110} y={450} w={1500} size={46} weight={800} color={C.muted} style={fadeUp(f, L(2, 0.55))}>
            chance that k rolls climb = 1 / k!   (sorted order out of k! orders)
          </Text>
        </div>
        <div style={{ opacity: ease(f, L(3), 10) }}>
          <Stage>
            <Grid draw={-100} tie={L(3, 0.1)} below={L(3, 0.1)} col={() => L(3, 0.1)} pulse={L(3, 0.25)} labels />
          </Stage>
          <Text x={960} y={230} w={900} size={48} weight={900} color={C.red} style={fadeUp(f, L(3, 0.3))}>
            6 ties: a tie stops the game
          </Text>
        </div>
        <div style={{ opacity: ease(f, L(4), 10) }}>
          <Card x={960} y={300} w={880} border={C.red} style={{ ...fadeUp(f, L(4, 0.1)), padding: '10px 30px' }}>
            <Tex tex="\dfrac{1}{2!}=\dfrac{18}{36}" size={64} color={C.red} />
          </Card>
          <Card x={960} y={560} w={880} border={C.green} style={{ ...fadeUp(f, L(4, 0.5)), padding: '10px 30px' }}>
            <Tex tex="\dfrac{36-6}{2}=15" size={60} color={C.green} />
            <Tex tex="\ \to\ \dfrac{15}{36}" size={60} color={C.green} />
          </Card>
        </div>
      </div>
      {/* A and D */}
      <div style={{ opacity: winAD }}>
        <div style={{ opacity: fadeTo(f, L(6) - 4, 0, 10) }}>
          <TrapHead k="A" x={110} y={170} />
          <M x={110} y={290} tex="\dfrac{16807}{7776}=\left(\dfrac{7}{6}\right)^{5}" size={64} style={fadeUp(f, L(5, 0.2))} />
          <Text x={110} y={570} w={800} size={44} weight={800} color={C.red} style={fadeUp(f, L(5, 0.55))}>power 5: one too few</Text>
          <Text x={110} y={490} w={400} size={44} weight={900} color={C.red} style={fadeUp(f, L(5, 0.4))}>≈ 2.16</Text>
        </div>
        <div style={{ opacity: ease(f, L(6), 10) }}>
          <TrapHead k="D" x={110} y={170} />
          <M x={110} y={290} tex="\dfrac{823543}{279936}=\left(\dfrac{7}{6}\right)^{7}" size={64} />
          <Text x={110} y={570} w={800} size={44} weight={800} color={C.red}>power 7: one too many</Text>
          <Text x={110} y={490} w={400} size={44} weight={900} color={C.red}>≈ 2.94</Text>
        </div>
        <Card x={1180} y={170} w={660} h={520} border={C.green} style={{ ...fadeUp(f, L(5, 0.35)), padding: '16px 28px' }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: C.green }}>6 faces: power 6</div>
          <div style={{ position: 'relative', marginTop: 20 }}>
            <M x={30} y={0} tex="\left(\dfrac{7}{6}\right)^{6}" size={110} style={{ position: 'relative', left: 0, top: 0 }} />
            <svg width={90} height={90} viewBox="0 0 90 90" style={{ position: 'absolute', left: 272, top: -8, opacity: ease(f, L(5, 0.6), 10) }}>
              <circle cx={45} cy={45} r={36} fill="none" stroke={C.green} strokeWidth={7} />
            </svg>
          </div>
          <div style={{ fontSize: 44, fontWeight: 900, color: C.ink, marginTop: 24 }}>≈ 2.52</div>
        </Card>
      </div>
    </>
  );
};

const D4: React.FC<{ o: number }> = ({ o }) => (
  <Stage>
    <g opacity={o}>
      {[1, 2, 3, 4].map((v, i) => (
        <Die key={i} v={v} x={250 + i * 190} y={560} s={140} />
      ))}
    </g>
  </Stage>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={150} y={160} w={1620} style={{ padding: '30px 50px', fontSize: 56, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 4) }}>
        Fair <Mark on={at(scene, 0, 0.4)}>4-sided die, faces 1 to 4</Mark>. Same rule. <Mark on={at(scene, 1, 0.3)}>Expected number of rolls?</Mark>
      </Card>
      <D4 o={ease(f, at(scene, 0, 0.3), 14)} />
      <Text x={250} y={730} w={800} size={40} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.5))}>faces 1, 2, 3, 4</Text>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows = [
    { a: '1', b: '1/1', top: '1' },
    { a: '1', b: '4/4', top: '4' },
    { a: '6/16', b: '6/16', top: '6' },
    { a: '4/64', b: '4/64', top: '4' },
    { a: '1/256', b: '1/256', top: '1' },
  ];
  const flip = ease(f, L(1, 0.05), 10);
  const done = L(2, 0.97);
  return (
    <>
      {rows.map((r, i) => {
        const y = 160 + i * 96;
        const hot = ease(f, L(1, 0.2 + i * 0.08), 8);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 110, top: y + 14, width: 150, fontSize: 36, fontWeight: 800, color: C.muted, ...fadeUp(f, L(0, 0.1 + i * 0.13)) }}>roll {i + 1}</div>
            <M x={280} y={y} tex={flip < 0.5 ? r.a : `\\textcolor{${hot > 0.5 ? '#7b61ff' : '#333333'}}{${r.top}}/${[1, 4, 16, 64, 256][i]}`} size={54} style={fadeUp(f, L(0, 0.1 + i * 0.13))} />
          </div>
        );
      })}
      <Card x={800} y={150} w={1050} style={{ ...fadeUp(f, L(1, 0.15)), padding: '14px 24px' }}>
        <div style={{ fontSize: 34, fontWeight: 800, color: C.muted }}>Pascal's triangle, row 4</div>
        <div style={{ display: 'flex', gap: 22, justifyContent: 'center', padding: '10px 0' }}>
          {[1, 4, 6, 4, 1].map((n, i) => (
            <div key={i} style={{ width: 100, height: 84, borderRadius: 20, background: C.violet, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
          ))}
        </div>
      </Card>
      <M x={820} y={350} tex="\left(1+\dfrac{1}{4}\right)^{4}=\left(\dfrac{5}{4}\right)^{4}" size={64} style={fadeUp(f, L(1, 0.5))} />
      <M x={820} y={590} tex="=\dfrac{625}{256}" size={72} color={C.green} style={fadeUp(f, L(2, 0.12))} />
      <div style={{ position: 'absolute', left: 1180, top: 640, background: C.green, color: '#fff', borderRadius: 999, padding: '12px 38px', fontSize: 70, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.35)', opacity: ease(f, done, 8), transform: `scale(${pop(f, done)})` }}>
        ≈ 2.44
      </div>
      <Sequence from={done} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={140} w={1200} size={64} weight={900} color={C.violet} align="center" style={fadeUp(f, 4)}>The big idea</Text>
      <Card x={200} y={260} w={1520} border={C.primary} style={{ ...fadeUp(f, at(scene, 1, 0.1)), padding: '24px 40px' }}>
        <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.35 }}>
          <span style={{ color: C.primary }}>Average count</span> = the sum of the chances that each step happens
        </div>
      </Card>
      <Card x={200} y={500} w={1520} border={C.violet} style={{ ...fadeUp(f, at(scene, 2, 0.1)), padding: '24px 40px', display: 'flex', alignItems: 'center', gap: 30 }}>
        <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.35 }}>
          <span style={{ color: C.violet }}>k climbing rolls</span> = a choice of k different faces
        </div>
        <Tex tex="\dbinom{6}{k}" size={64} color={C.violet} />
      </Card>
      <SignOff start={at(scene, 3, 0.1)} text="You have got this!" />
      <Confetti x={960} y={380} start={at(scene, 3, 0.2)} seed={5} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(
    <>
      Roll a fair die again and again while each roll is <b>greater</b> than the one before. The first roll that is not greater stops the game, and it counts. <b>Expected number of rolls?</b>
    </>,
    true,
  ),
  tally: Tally,
  grid: GridScene,
  choose: Choose,
  add: Add,
  pascal: Pascal,
  traps: Traps,
  variant: Variant,
  try2: makePause(
    <>
      Same game with a fair <b>4-sided die</b>, faces 1 to 4. <b>Expected number of rolls?</b>
    </>,
    false,
    <D4 o={1} />,
  ),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a climbing staircase of dice, the red-outlined 3, then a ghost "+1?" die. No fractions, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span style={{ color: C.red }}>Add One</span>, <span style={{ color: C.red }}>More?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Die v={2} x={0} y={470 - 2 * 1} s={118} />
      <Die v={5} x={140} y={300} s={118} />
      <Die v={6} x={280} y={120} s={118} />
      <Die v={3} x={420} y={340} s={118} stop />
      <rect x={445} y={290} width={68} height={38} rx={19} fill={C.red} />
      <text x={479} y={310} textAnchor="middle" dominantBaseline="central" fontSize={26} fontWeight={900} fill="#fff">stop</text>
      <Die ghost x={550} y={190} s={118} />
      <path d="M40 440 Q 120 380 190 440 M175 120 Q 230 70 275 100" stroke="none" fill="none" />
    </svg>
  </ThumbFrame>
);
