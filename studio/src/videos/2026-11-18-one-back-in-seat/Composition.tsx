import { Audio, Sequence, useCurrentFrame, useVideoConfig, staticFile } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-one-back-in-seat';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];

/** Answer badge (ui.Answer) with a smaller font for 3-digit values. */
const Answer: React.FC<{ x: number; y: number; value: string; start: number; chime: string }> = ({ x, y, value, start, chime }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sc = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={chime} volume={0.3} />
      </Sequence>
      {sc > 0 && (
        <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 88 : 120, fontWeight: 900, transform: `scale(${sc})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

/** Highlight (ui.Mark) without the side padding that widened the gap after it. */
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', fontWeight: p > 0 ? 800 : 600 }}>
      {children}
    </span>
  );
};
const GRN = C.green;
const PUR = C.violet;
const RED = C.red;
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- drawing helpers (pixels, inside <Stage>) ----------

const Seat: React.FC<{ x: number; y: number; letter?: string; o?: number; hl?: string; w?: number; h?: number; fs?: number }> = ({ x, y, letter, o = 1, hl, w = 120, h = 96, fs = 56 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={24} fill={C.card} stroke={hl ?? C.line} strokeWidth={hl ? 8 : 5} />
      {letter && (
        <text x={x} y={y + h / 2 + 44} fill={hl ?? C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={fs} textAnchor="middle" dominantBaseline="central">
          {letter}
        </text>
      )}
    </g>
  );

type Ring = 'none' | 'home' | 'moved' | 'bad';
const Tok: React.FC<{ x: number; y: number; l: string; ring?: Ring; o?: number; r?: number; fs?: number }> = ({ x, y, l, ring = 'none', o = 1, r = 40, fs = 52 }) => {
  if (o <= 0) return null;
  const col = ring === 'home' ? GRN : ring === 'moved' ? PUR : ring === 'bad' ? RED : '#b9bfcc';
  const cx = x + r * 0.78;
  const cy = y - r * 0.78;
  const k = r * 0.36;
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={r} fill={C.card} stroke={col} strokeWidth={ring === 'none' ? 5 : 8} />
      <text x={x} y={y + 2} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={fs} textAnchor="middle" dominantBaseline="central">
        {l}
      </text>
      {ring === 'home' && (
        <g>
          <circle cx={cx} cy={cy} r={k} fill={GRN} />
          <path d={`M${cx - k * 0.5} ${cy} L${cx - k * 0.1} ${cy + k * 0.4} L${cx + k * 0.55} ${cy - k * 0.35}`} stroke="#fff" strokeWidth={k * 0.3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

/** Arrow from a to b; h > 0 bends it upward (arc), both = double-headed. p = draw progress 0..1. */
const Arr: React.FC<{ a: Pt; b: Pt; h?: number; both?: boolean; color?: string; o?: number; p?: number; w?: number; gap?: number; dash?: string }> = ({
  a, b, h = 0, both = false, color = C.ink, o = 1, p = 1, w = 7, gap = 48, dash,
}) => {
  if (o <= 0 || p <= 0) return null;
  const c: Pt = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - h];
  const toward = (from: Pt, to: Pt, d: number): Pt => {
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const L = Math.hypot(dx, dy) || 1;
    return [from[0] + (dx / L) * d, from[1] + (dy / L) * d];
  };
  const s = toward(a, c, gap);
  const e = toward(b, c, gap);
  const head = (tip: Pt, from: Pt) => {
    const dx = tip[0] - from[0];
    const dy = tip[1] - from[1];
    const L = Math.hypot(dx, dy) || 1;
    const d: Pt = [dx / L, dy / L];
    const n: Pt = [-d[1], d[0]];
    const pt = (u: number, v: number) => `${tip[0] - d[0] * u + n[0] * v},${tip[1] - d[1] * u + n[1] * v}`;
    return <polygon points={`${tip[0]},${tip[1]} ${pt(30, 15)} ${pt(30, -15)}`} fill={color} />;
  };
  return (
    <g opacity={o}>
      <path d={`M${s[0]} ${s[1]} Q${c[0]} ${c[1]} ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={dash ?? 1} strokeDashoffset={dash ? 0 : 1 - p} />
      {p > 0.92 && head(e, c)}
      {both && p > 0.92 && head(s, c)}
    </g>
  );
};

/** Four tokens at the corners of a square: A top-left, B top-right, C bottom-right, D bottom-left. */
const CORNERS: Record<string, Pt> = { A: [-1, -1], B: [1, -1], C: [1, 1], D: [-1, 1] };
type QA = { a: string; b: string; h?: number; both?: boolean; color?: string; o?: number; p?: number };
const Quad: React.FC<{ cx: number; cy: number; s: number; arrows?: QA[]; rings?: Partial<Record<string, Ring>>; o?: number; r?: number; fs?: number }> = ({
  cx, cy, s, arrows = [], rings = {}, o = 1, r = 36, fs = 46,
}) => {
  const P = (l: string): Pt => [cx + (CORNERS[l][0] * s) / 2, cy + (CORNERS[l][1] * s) / 2];
  return (
    <g opacity={o}>
      {arrows.map((q, i) => (
        <Arr key={i} a={P(q.a)} b={P(q.b)} h={q.h} both={q.both} color={q.color ?? PUR} o={q.o} p={q.p} gap={r + 6} w={6} />
      ))}
      {'ABCD'.split('').map((l) => (
        <Tok key={l} x={P(l)[0]} y={P(l)[1]} l={l} r={r} fs={fs} ring={rings[l] ?? 'moved'} />
      ))}
    </g>
  );
};

const Mk: React.FC<{ ok: boolean; size?: number; o?: number }> = ({ ok, size = 48, o = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ opacity: o, verticalAlign: 'middle' }}>
    <circle cx={27} cy={27} r={27} fill={ok ? GRN : RED} />
    {ok ? (
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    )}
  </svg>
);

const Chip: React.FC<{ x: number; y: number; color?: string; fill?: string; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, color = C.ink, fill = C.card, size = 44, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, background: fill, border: `5px solid ${color === C.ink ? C.line : color}`, color, borderRadius: 22, padding: '8px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...style }}>
    {children}
  </div>
);

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, size = 58, color = C.ink, center }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={fadeUp(f, start)}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

/** Trap card: red border + X, e.g. "E  120". */
const TrapCard: React.FC<{ x: number; y: number; letter: string; value: string; start: number; w?: number }> = ({ x, y, letter, value, start, w = 400 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '12px 28px', display: 'flex', alignItems: 'center', gap: 22, fontSize: 64, fontWeight: 900, boxShadow: '0 8px 30px rgba(239,67,67,0.16)', ...fadeUp(f, start) }}>
      <span style={{ color: C.muted, fontSize: 44 }}>{letter}</span>
      <span style={{ color: RED }}>{value}</span>
      <span style={{ marginLeft: 'auto' }}>
        <Mk ok={false} size={58} />
      </span>
    </div>
  );
};

// ---------- the seat row ----------

const SX = (i: number, gap = 230, n = 5) => 960 + (i - (n - 1) / 2) * gap;

const SeatRow: React.FC<{ y: number; n?: number; gap?: number; o?: number; letters?: string }> = ({ y, n = 5, gap = 230, o = 1, letters = 'ABCDEF' }) => (
  <>
    {range(n).map((i) => (
      <Seat key={i} x={SX(i, gap, n)} y={y} letter={letters[i]} o={o} />
    ))}
  </>
);

const CHOICES = ['40', '44', '45', '60', '120'];

const ChoiceRow: React.FC<{ y: number; lit?: (i: number) => number; start?: (i: number) => number }> = ({ y, lit, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const l = lit ? lit(i) : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, start ? start(i) : 4, 10), background: l > 0.5 ? C.primarySoft : C.card, border: `4px solid ${l > 0.5 ? C.primary : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ mark: number }> = ({ mark }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 165, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 50px', fontSize: 44, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      Five students each have their own seat. After a break, they sit down again, one student in each seat. <Mark on={mark}>Exactly one</Mark> student is back in his or her own seat. How many ways can this happen?
    </div>
  );
};

const VCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 165, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 50px', fontSize: 52, fontWeight: 700, lineHeight: 1.4, textWrap: 'balance', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      <b>6</b> students, <b>6</b> seats. Exactly <b style={{ color: C.primary }}>2</b> back in their own seats. How many ways?
    </div>
  );
};

const QY = 715; // seat row under the question card

// ---------- scenes ----------

const PERMS = [
  [0, 1, 2, 3, 4],
  [3, 0, 4, 1, 2],
  [2, 4, 0, 3, 1],
  [1, 3, 2, 4, 0],
  [4, 2, 1, 0, 3],
];

const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const drift = ease(f, 0, 200) * 70;
  const phase = f / 34;
  const ph = Math.floor(phase);
  const u = phase - ph;
  const e = ease(u * 34, 0, 24);
  return (
    <>
      <Stage>
        <SeatRow y={QY} o={ease(f, 0, 6)} />
        {range(5).map((k) => {
          const i0 = PERMS[ph % 5].indexOf(k);
          const i1 = PERMS[(ph + 1) % 5].indexOf(k);
          const x = lerp(SX(i0), SX(i1), e) + Math.sin(f * 0.19 + k * 1.7) * 14;
          const y = 300 + ((k * 3) % 5) * 52 + drift + Math.cos(f * 0.13 + k * 2.1) * 26;
          return <Tok key={k} x={x} y={y} l={'ABCDE'[k]} r={44} fs={56} ring="none" />;
        })}
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard mark={at(scene, 2, 0.05)} />
      <ChoiceRow
        y={430}
        lit={(i) => {
          const s = at(scene, 3, 0.1 + i * 0.17);
          return f >= s && f < s + 20 ? 1 : 0;
        }}
      />
      <Stage>
        <SeatRow y={QY} o={ease(f, 8, 14)} />
        {range(5).map((i) => (
          <Tok key={i} x={SX(i)} y={QY} l={'ABCDE'[i]} o={ease(f, at(scene, 1, 0.1), 12)} />
        ))}
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 2);
  const chipsO = fadeTo(f, l2, 0, 8);
  const arrows: [number, number, number][] = [[0, 1, 90], [1, 0, 150], [2, 3, 90], [3, 2, 150]];
  const p2 = ease(f, at(scene, 2, 0.15), 16);
  return (
    <>
      <QCard mark={-100} />
      <ChoiceRow y={430} start={() => -100} />
      <div style={{ opacity: chipsO }}>
        <Chip x={100} y={540} color={C.primary} fill={C.primarySoft} style={{ ...fadeUp(f, at(scene, 1, 0.05)) }}>
          exactly 1 home
        </Chip>
        <Chip x={620} y={540} color={RED} style={fadeUp(f, at(scene, 1, 0.5))}>
          0 <Mk ok={false} size={44} />
        </Chip>
        <Chip x={800} y={540} color={RED} style={fadeUp(f, at(scene, 1, 0.65))}>
          2 <Mk ok={false} size={44} />
        </Chip>
        <Chip x={980} y={540} color={GRN} style={fadeUp(f, at(scene, 1, 0.82))}>
          1 <Mk ok size={44} />
        </Chip>
      </div>
      <Text x={960} y={545} w={1500} size={50} weight={800} color={PUR} align="center" style={fadeUp(f, l2 + 4)}>
        Everyone else: somebody else’s seat
      </Text>
      <Stage>
        <SeatRow y={QY} />
        {range(4).map((i) => (
          <Tok key={i} x={SX(i)} y={QY} l={'ABCDE'[i]} ring={f >= l2 ? 'moved' : 'none'} />
        ))}
        <Tok x={SX(4)} y={QY} l="E" ring={f >= l2 ? 'home' : 'none'} />
        {arrows.map(([a, b, h], i) => (
          <Arr key={i} a={[SX(a), QY]} b={[SX(b), QY]} h={h} color={PUR} p={p2} />
        ))}
      </Stage>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? (
        <>
          <VCard />
          <Stage>
            <SeatRow y={440} n={6} gap={200} />
            {range(6).map((i) => (
              <Tok key={i} x={SX(i, 200, 6)} y={440} l={'ABCDEF'[i]} />
            ))}
          </Stage>
        </>
      ) : (
        <>
          <QCard mark={-100} />
          <ChoiceRow y={430} start={() => -100} />
        </>
      )}
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.62)', transformOrigin: `960px ${variant ? 560 : 530}px`, opacity: ease(f, 0, 6) }}>
        <Countdown scene={scene} seconds={5} x={960} y={variant ? 820 : 790} tick={TICK} />
      </div>
    </>
  );
};

// ----- Solution 1 -----

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 560;
  const l1 = at(scene, 1);
  const l2 = at(scene, 2);
  const t1 = (f - l1) / (scene.lines[1].frames * 0.88);
  const hot = f >= l1 && t1 < 1 ? Math.min(4, Math.floor(Math.max(0, t1) * 5)) : -1;
  const mv = ease(f, l2 + 14, 22);
  const ex = lerp(SX(4), 1650, mv);
  const ringOf = (i: number): Ring => (i === 4 && f >= l2 ? 'home' : i === hot ? 'home' : f >= l2 ? 'moved' : 'none');
  return (
    <>
      <Chip x={160} y={170} color={C.primary} fill={C.primarySoft} style={fadeUp(f, 4)}>
        Step 1: pick who stays home
      </Chip>
      <Chip x={900} y={170} color={PUR} style={fadeUp(f, 12)}>
        Step 2: everyone else moves
      </Chip>
      <Stage>
        {range(5).map((i) => (
          <Seat key={i} x={i === 4 ? ex : SX(i)} y={Y} letter={'ABCDE'[i]} hl={i === 4 && f >= l2 ? GRN : undefined} />
        ))}
        {range(5).map((i) => (
          <Tok key={i} x={i === 4 ? ex : SX(i)} y={Y} l={'ABCDE'[i]} ring={ringOf(i)} />
        ))}
      </Stage>
      <div style={{ opacity: fadeTo(f, l2, 0, 8) }}>
        <Chip x={730} y={700} color={C.primary} fill={C.primarySoft} style={fadeUp(f, at(scene, 1, 0.88))}>
          5 choices
        </Chip>
      </div>
      <Text x={845} y={700} w={900} size={50} weight={800} color={PUR} align="center" style={fadeUp(f, l2 + 30)}>
        A, B, C, D all must move
      </Text>
    </>
  );
};

type Arc = [number, number, number, ('dash' | 'solid')?];
const SIX = (i: number) => 190 + 190 * i; // seat x in the list scene (A..D); E apart
const LY = 520;

const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const li = (n: number) => at(scene, n);
  // current line index
  let cur = 0;
  for (let i = 0; i < scene.lines.length; i++) if (f >= li(i)) cur = i;
  const states: Arc[][] = [
    [[0, 1, 90, 'dash'], [0, 2, 140, 'dash'], [0, 3, 190, 'dash']],
    [[0, 1, 90]],
    [[0, 1, 90], [1, 0, 150], [2, 3, 90], [3, 2, 150]],
    [[0, 1, 90], [1, 2, 90], [2, 0, 170, 'dash']],
    [[0, 1, 90], [1, 2, 90], [2, 3, 90], [3, 0, 230]],
    [[0, 1, 90], [1, 3, 140], [3, 2, 90], [2, 0, 190]],
    [[0, 1, 90], [1, 3, 140], [3, 2, 90], [2, 0, 190]],
  ];
  const arcs = states[cur];
  const p = ease(f, li(cur) + 4, 16);
  const moved = new Set(arcs.filter((a) => a[3] !== 'dash').map((a) => a[0]));
  const dHome = cur === 3;
  const T = 1100;
  const rowTop = [235, 385, 535];
  const names = ['B', 'C', 'D'];
  const sub = ['A', 'C', 'D'];
  const subTop = [235, 315, 395];
  const lastC = cur === 6;
  return (
    <>
      <Stage>
        {range(4).map((i) => (
          <Seat key={i} x={SIX(i)} y={LY} letter={'ABCD'[i]} />
        ))}
        <Seat x={960} y={LY} letter="E" hl={GRN} />
        {range(4).map((i) => (
          <Tok key={i} x={SIX(i)} y={LY} l={'ABCD'[i]} ring={dHome && i === 3 ? 'bad' : moved.has(i) ? 'moved' : 'none'} />
        ))}
        <Tok x={960} y={LY} l="E" ring="home" />
        {arcs.map((a, i) => (
          <Arr key={`${cur}-${i}`} a={[SIX(a[0]), LY]} b={[SIX(a[1]), LY]} h={a[2]} color={a[3] === 'dash' ? (cur === 3 ? RED : C.muted) : PUR} dash={a[3] === 'dash' ? '14 12' : undefined} p={a[3] === 'dash' ? 1 : p} o={a[3] === 'dash' ? ease(f, li(cur), 8) : 1} />
        ))}
      </Stage>
      <Text x={SIX(3)} y={LY + 118} w={260} size={44} weight={900} color={RED} align="center" style={{ opacity: dHome ? ease(f, li(3) + 20, 8) : 0 }}>
        D home!
      </Text>
      {/* the list on the right */}
      <Text x={T} y={160} w={320} size={42} weight={800} color={C.muted} style={fadeUp(f, li(0), 10)}>
        A sits in…
      </Text>
      {range(3).map((k) => (
        <Chip key={k} x={T} y={rowTop[k]} color={k === 0 && cur >= 1 ? PUR : C.ink} style={{ ...fadeUp(f, li(0) + 6 + k * 8, 10), opacity: k > 0 && cur >= 1 ? 0.85 : undefined }}>
          seat {names[k]}
        </Chip>
      ))}
      <Chip x={T} y={650} color={C.primary} fill={C.primarySoft} style={fadeUp(f, li(0) + 34, 10)}>
        3 choices
      </Chip>
      {cur >= 1 && (
        <Text x={1400} y={160} w={480} size={42} weight={800} color={C.muted} style={fadeUp(f, li(1), 10)}>
          then B sits in…
        </Text>
      )}
      {cur >= 1 &&
        range(3).map((k) => (
          <Chip key={k} x={1400} y={subTop[k]} size={40} color={(k === 0 && cur >= 2) || (k === 1 && cur >= 4) || (k === 2 && cur >= 5) ? GRN : k === 1 && cur === 3 ? RED : C.ink} style={fadeUp(f, li(1) + 8 + k * 7, 10)}>
            seat {sub[k]}
          </Chip>
        ))}
      {cur >= 2 && (
        <div style={{ position: 'absolute', left: 1665, top: subTop[0] + 6, fontSize: 40, fontWeight: 900, color: GRN, whiteSpace: 'nowrap', ...fadeUp(f, li(2) + 10) }}>
          <Mk ok size={40} /> 1 way
        </div>
      )}
      {cur >= 3 && (
        <div style={{ position: 'absolute', left: 1665, top: subTop[1] + 6, fontSize: 40, fontWeight: 900, color: cur >= 4 ? GRN : RED, whiteSpace: 'nowrap', ...fadeUp(f, li(3) + 14) }}>
          {cur >= 4 ? (
            <>
              <Mk ok size={40} /> 1 way
            </>
          ) : (
            <>
              <Mk ok={false} size={40} /> D home!
            </>
          )}
        </div>
      )}
      {cur >= 5 && (
        <div style={{ position: 'absolute', left: 1665, top: subTop[2] + 6, fontSize: 40, fontWeight: 900, color: GRN, whiteSpace: 'nowrap', ...fadeUp(f, li(5) + 12) }}>
          <Mk ok size={40} /> 1 way
        </div>
      )}
      {lastC &&
        range(3).map((k) => (
          <div key={k} style={{ position: 'absolute', left: 1306, top: rowTop[k] + 8, fontSize: 52, fontWeight: 900, color: C.primary, ...fadeUp(f, li(6) + (k === 0 ? 6 : 36 + k * 16)) }}>
            = 3
          </div>
        ))}
      {lastC && (
        <Text x={1400} y={470} w={460} size={42} weight={800} color={C.primary} style={fadeUp(f, li(6) + 8)}>
          A in seat B: 3 ways
        </Text>
      )}
    </>
  );
};

const S1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={300} y={250} tex="3 \times 3 = 9" start={at(scene, 0, 0.55)} size={90} />
      <Text x={300} y={380} w={1100} size={44} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.6))}>
        ways for the four movers
      </Text>
      <Eq x={300} y={500} tex="5 \times 9 = 45" start={at(scene, 1, 0.45)} size={90} color={C.green} />
      <Confetti x={1450} y={400} start={at(scene, 1, 0.92)} seed={5} />
      <Answer x={1450} y={400} value="45" start={at(scene, 1, 0.92)} chime={CHIME} />
      <Text x={1450} y={540} w={400} size={54} weight={900} color={GRN} align="center" style={fadeUp(f, at(scene, 1, 0.95))}>
        Choice C
      </Text>
    </>
  );
};

// ----- Solution 2 -----

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const li = (n: number, t = 0) => at(scene, n, t);
  const swaps: QA[][] = [
    [{ a: 'A', b: 'B', both: true }, { a: 'C', b: 'D', both: true, color: C.amber }],
    [{ a: 'A', b: 'C', both: true }, { a: 'B', b: 'D', both: true, color: C.amber }],
    [{ a: 'A', b: 'D', both: true }, { a: 'B', b: 'C', both: true, color: C.amber }],
  ];
  const loop = ['AB', 'BC', 'CD', 'DA'];
  const lp = (i: number) => ease(f, li(2, 0.2 + i * 0.17), 12);
  const loops = ['A→B→C→D', 'A→B→D→C', 'A→C→B→D', 'A→C→D→B', 'A→D→B→C', 'A→D→C→B'];
  const g4 = f >= li(4); // ghosts replace list
  const g5 = f >= li(5);
  return (
    <>
      <Text x={120} y={170} w={760} size={48} weight={900} color={C.primary} style={fadeUp(f, li(0, 0.3))}>
        Shape 1: swaps
      </Text>
      <Text x={1000} y={170} w={760} size={48} weight={900} color={PUR} style={fadeUp(f, li(0, 0.6))}>
        Shape 2: loops
      </Text>
      <Stage>
        {swaps.map((arr, k) => (
          <Quad key={k} cx={190 + k * 310} cy={400} s={170} o={ease(f, li(1, 0.2 + k * 0.2), 12)} arrows={arr.map((q) => ({ ...q, p: ease(f, li(1, 0.25 + k * 0.2), 14) }))} />
        ))}
        {/* the loop */}
        <Quad cx={1180} cy={400} s={200} o={ease(f, li(2), 12)} arrows={loop.map((ab, i) => ({ a: ab[0], b: ab[1], p: lp(i) }))} />
        {/* ghosts */}
        {g4 && !g5 && (
          <>
            <Quad cx={1560} cy={350} s={170} r={30} fs={38} o={ease(f, li(4, 0.1), 12)} rings={{ C: 'bad' }} arrows={[{ a: 'A', b: 'B' }, { a: 'B', b: 'D' }, { a: 'D', b: 'A' }]} />
            <Quad cx={1560} cy={620} s={170} r={30} fs={38} o={ease(f, li(4, 0.5), 12)} rings={{ C: 'bad', D: 'bad' }} arrows={[{ a: 'A', b: 'B', both: true }]} />
          </>
        )}
      </Stage>
      <Text x={500} y={540} w={760} size={46} weight={800} color={C.primary} align="center" style={fadeUp(f, li(1, 0.8))}>
        3 double swaps
      </Text>
      {/* six loops */}
      {!g4 &&
        f >= li(3) &&
        loops.map((s, i) => (
          <div key={s} style={{ position: 'absolute', left: 1500, top: 220 + i * 66, fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, li(3, 0.45 + i * 0.07), 8) }}>
            {s}
          </div>
        ))}
      {f >= li(3) && (
        <Eq x={1180} y={590} tex="3 \times 2 \times 1 = 6" start={li(3, 0.12)} size={58} center color={PUR} />
      )}
      {g4 && !g5 && (
        <>
          <div style={{ position: 'absolute', left: 1730, top: 320, ...fadeUp(f, li(4, 0.2)) }}>
            <Mk ok={false} size={64} />
          </div>
          <div style={{ position: 'absolute', left: 1730, top: 590, ...fadeUp(f, li(4, 0.6)) }}>
            <Mk ok={false} size={64} />
          </div>
          <Text x={1560} y={185} w={460} size={40} weight={800} color={RED} align="center" style={fadeUp(f, li(4, 0.2))}>
            someone is home
          </Text>
        </>
      )}
      <Eq x={300} y={650} tex="3 + 6 = 9" start={li(5, 0.18)} size={62} />
      <Eq x={300} y={735} tex="5 \times 9 = 45" start={li(5, 0.62)} size={62} color={C.green} />
      <div style={{ position: 'absolute', left: 1030, top: 690, width: 840, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.primary}`, borderRadius: 24, padding: '12px 30px', fontSize: 42, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...fadeUp(f, li(6, 0.45)) }}>
        See the shapes → faster than a list
      </div>
    </>
  );
};

// ----- traps -----

const Trap120: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nums = [5, 4, 3, 2, 1];
  return (
    <>
      <TrapCard x={120} y={170} letter="E" value="120" start={2} />
      <Text x={120} y={300} w={800} size={46} weight={800} color={RED} style={fadeUp(f, at(scene, 0, 0.5))}>
        every seating, no rule
      </Text>
      <Stage>
        <SeatRow y={560} />
      </Stage>
      {nums.map((n, i) => (
        <div key={i} style={{ position: 'absolute', left: SX(i) - 60, top: 405, width: 120, textAlign: 'center', fontSize: 72, fontWeight: 900, color: PUR, ...fadeUp(f, at(scene, 1, 0.08 + i * 0.12), 10) }}>
          {n}
        </div>
      ))}
      <Eq x={960} y={700} tex="5 \times 4 \times 3 \times 2 \times 1 = 120" start={at(scene, 1, 0.65)} size={64} center />
    </>
  );
};

const ROWS = [5, 4, 3, 2, 1, 0];
const RY = (k: number) => 250 + 100 * (5 - k);
const WAYS: Record<number, string> = { 5: '1', 4: '0', 3: '10', 2: '20', 1: '45', 0: '44' };

const TableView: React.FC<{ show: (k: number) => number; hl?: number; ghost?: number }> = ({ show, hl, ghost }) => {
  const f = useCurrentFrame();
  return (
    <>
      {hl !== undefined && ghost !== undefined && (
        <div style={{ position: 'absolute', left: 110, top: RY(hl) - 22, width: 560, height: 92, borderRadius: 22, border: `6px solid ${C.primary}`, background: C.primarySoft, opacity: ease(f, 0, 10) }} />
      )}
      {ROWS.map((k) => {
        const o = show(k);
        if (o <= 0) return null;
        return (
          <div key={k} style={{ position: 'absolute', left: 140, top: RY(k) - 12, width: 520, opacity: o, display: 'flex', alignItems: 'baseline', whiteSpace: 'nowrap' }}>
            <div style={{ width: 300, fontSize: 56, fontWeight: 800 }}>{k} home</div>
            <div style={{ width: 60, fontSize: 56, fontWeight: 800, color: C.muted }}>→</div>
            <div style={{ fontSize: 64, fontWeight: 900, color: k === 1 ? C.green : k === 0 ? C.primary : C.ink }}>{WAYS[k]}</div>
          </div>
        );
      })}
    </>
  );
};

const TrapTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const row = (k: number) => {
    const line = k >= 4 ? 1 : k === 3 ? 2 : k === 2 ? 3 : 4;
    const st = at(scene, line, k === 0 ? 0.55 : k === 1 ? 0.05 : k === 4 ? 0.55 : 0.02);
    return ease(f, st, 10);
  };
  const y4 = RY(4) + 28;
  return (
    <>
      <Text x={140} y={150} w={600} size={42} weight={800} color={C.muted} style={fadeUp(f, 0)}>
        How many home? → ways
      </Text>
      <Chip x={820} y={140} color={PUR} fill={C.violetSoft} size={44} style={fadeUp(f, at(scene, 0, 0.7))}>
        total 120
      </Chip>
      <TableView show={row} />
      {/* 4 home: the last seat is E's own */}
      <Stage>
        {f >= at(scene, 1, 0.5) &&
          range(5).map((i) => (
            <Seat key={i} x={840 + 120 * i} y={y4} w={90} h={70} o={ease(f, at(scene, 1, 0.5), 10)} />
          ))}
        {f >= at(scene, 1, 0.5) &&
          range(4).map((i) => <Tok key={i} x={840 + 120 * i} y={y4} l={'ABCD'[i]} r={32} fs={42} ring="home" o={ease(f, at(scene, 1, 0.5), 10)} />)}
        {f >= at(scene, 1, 0.7) && (
          <>
            <Tok x={1550} y={y4} l="E" r={32} fs={42} ring="bad" o={ease(f, at(scene, 1, 0.7), 10)} />
            <Arr a={[1550, y4]} b={[1320, y4]} color={RED} dash="12 10" w={6} gap={44} o={ease(f, at(scene, 1, 0.7), 10)} />
          </>
        )}
      </Stage>
      {f >= at(scene, 1, 0.7) && (
        <Text x={1600} y={y4 - 26} w={260} size={36} weight={800} color={RED} style={fadeUp(f, at(scene, 1, 0.75))}>
          E’s own seat
        </Text>
      )}
      <Eq x={800} y={RY(3) - 20} tex={'(5 \\times 4) \\div 2 = 10 \\text{ pairs}'} start={at(scene, 2, 0.28)} size={50} />
      <Text x={1500} y={RY(3) - 6} w={380} size={44} weight={800} color={PUR} style={fadeUp(f, at(scene, 2, 0.6))}>
        × 1 swap
      </Text>
      <Text x={800} y={RY(2) - 8} w={330} size={44} weight={800} color={C.ink} style={fadeUp(f, at(scene, 3, 0.1))}>
        10 pairs stay
      </Text>
      <Chip x={1120} y={RY(2) - 8} size={40} color={PUR} style={fadeUp(f, at(scene, 3, 0.5))}>
        C→D→E
      </Chip>
      <Chip x={1380} y={RY(2) - 8} size={40} color={PUR} style={fadeUp(f, at(scene, 3, 0.7))}>
        C→E→D
      </Chip>
      <Text x={1650} y={RY(2) - 8} w={260} size={44} weight={800} color={C.ink} style={fadeUp(f, at(scene, 3, 0.8))}>
        2 loops
      </Text>
      <Eq x={800} y={RY(0) - 12} tex="120 - 1 - 10 - 20 - 45 = 44" start={at(scene, 4, 0.3)} size={54} />
    </>
  );
};

const Trap4440: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const l2 = at(scene, 2);
  const cancelled = f >= at(scene, 2, 0.55);
  const tex = cancelled
    ? '120 - 44 - 1 - \\cancel{{\\color{#ef4343}5}} - 10 - 20 = \\cancel{40}'
    : '120 - 44 - 1 - {\\color{#ef4343}5} - 10 - 20 = 40';
  return (
    <>
      <TableView show={() => 1} hl={0} ghost={1} />
      <div style={{ position: 'absolute', left: 575, top: RY(4) - 12, fontSize: 64, fontWeight: 900, color: RED, ...fadeUp(f, l1 + 24) }}>
        5?
      </div>
      <TrapCard x={800} y={190} letter="B" value="44" start={4} />
      <Text x={1250} y={210} w={600} size={46} weight={800} color={C.primary} style={fadeUp(f, at(scene, 0, 0.45))}>
        nobody home
      </Text>
      <TrapCard x={800} y={340} letter="A" value="40" start={l1 + 4} />
      <Text x={1250} y={352} w={650} size={44} weight={800} color={RED} style={fadeUp(f, l1 + 24)}>
        table slip: 4 home = 5?
      </Text>
      <Eq x={800} y={520} tex={tex} start={l2 + 4} size={54} />
      <Chip x={800} y={680} color={GRN} fill={C.primarySoft} style={fadeUp(f, at(scene, 2, 0.85))}>
        4 home = 0
      </Chip>
    </>
  );
};

const Trap60: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const l2 = at(scene, 2);
  const sw = (first: boolean): QA[] => [
    { a: 'A', b: 'B', both: true, color: first ? PUR : C.amber, p: 1 },
    { a: 'C', b: 'D', both: true, color: first ? C.amber : PUR, p: 1 },
  ];
  return (
    <>
      <TrapCard x={120} y={190} letter="D" value="60" start={4} />
      <Eq x={120} y={340} tex="(4 \times 3) \div 2 = 6" start={at(scene, 0, 0.4)} size={54} />
      <Text x={120} y={440} w={620} size={42} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.55))}>
        pick a pair to swap
      </Text>
      <Stage>
        <Quad cx={1050} cy={360} s={190} o={ease(f, l1 + 4, 12)} arrows={sw(true)} />
        <Quad cx={1640} cy={360} s={190} o={ease(f, l1 + 24, 12)} arrows={sw(false)} />
      </Stage>
      <Text x={1345} y={325} w={100} size={90} weight={900} color={C.ink} align="center" style={fadeUp(f, l1 + 36)}>
        =
      </Text>
      <Text x={1345} y={560} w={900} size={52} weight={900} color={RED} align="center" style={fadeUp(f, l2 + 4)}>
        counted twice
      </Text>
      <Eq x={900} y={640} tex="6 + 6 = 12" start={at(scene, 2, 0.5)} size={60} />
      <Eq x={900} y={730} tex="5 \times 12 = 60" start={at(scene, 2, 0.8)} size={60} color={RED} />
    </>
  );
};

// ----- variant -----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VCard />
      <Stage>
        <SeatRow y={460} n={6} gap={200} o={ease(f, 8, 12)} />
        {range(6).map((i) => (
          <Tok key={i} x={SX(i, 200, 6)} y={460} l={'ABCDEF'[i]} o={ease(f, at(scene, 0, 0.3), 12)} />
        ))}
      </Stage>
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const ring = (i: number): Ring => (f >= at(scene, 0, 0.5) && (i === 1 || i === 4) ? 'home' : f >= l1 ? 'moved' : 'none');
  return (
    <>
      <Eq x={160} y={170} tex="(6 \times 5) \div 2 = 15 \text{ pairs}" start={at(scene, 0, 0.3)} size={62} />
      <Chip x={160} y={310} color={PUR} fill={C.violetSoft} style={fadeUp(f, l1 + 6)}>
        the other 4 all move: 9 ways
      </Chip>
      <Eq x={160} y={440} tex="15 \times 9 = 135" start={at(scene, 2, 0.35)} size={80} color={C.green} />
      <Stage>
        <SeatRow y={720} n={6} gap={200} />
        {range(6).map((i) => (
          <Tok key={i} x={SX(i, 200, 6)} y={720} l={'ABCDEF'[i]} ring={ring(i)} />
        ))}
      </Stage>
      <Confetti x={1550} y={330} start={at(scene, 2, 0.92)} seed={9} />
      <Answer x={1550} y={330} value="135" start={at(scene, 2, 0.92)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={260} y={220} w={1400} size={64} weight={900} color={C.ink} style={fadeUp(f, at(scene, 0, 0.3))}>
        1. Pick who stays home.
      </Text>
      <Text x={260} y={360} w={1500} size={64} weight={900} color={C.ink} style={fadeUp(f, at(scene, 1, 0.3))}>
        2. Count the ways the rest <span style={{ color: PUR }}>ALL</span> move.
      </Text>
      <Chip x={260} y={540} color={C.primary} fill={C.primarySoft} size={60} style={fadeUp(f, at(scene, 2, 0.3))}>
        4 movers → 9 ways
      </Chip>
      <SignOff start={at(scene, 3, 0.1)} text="See you at the next puzzle!" />
      <Confetti x={960} y={380} start={at(scene, 3, 0.3)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-split': Split,
  'sol1-list': List,
  'sol1-answer': S1Answer,
  sol2: Sol2,
  trap120: Trap120,
  'trap-table': TrapTable,
  'trap44-40': Trap4440,
  trap60: Trap60,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): one home, four moved, no numbers.
export const Thumb: React.FC = () => {
  // one student home (green), two swapping pairs (purple): big, no numbers, no seat labels
  const P: Record<string, Pt> = { A: [190, 130], B: [470, 130], C: [190, 340], D: [470, 340], E: [330, 550] };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Only <span style={{ color: C.primary }}>ONE</span></span>, 'back', 'home?']}>
      <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
        {Object.entries(P).map(([l, p]) => (
          <Seat key={l} x={p[0]} y={p[1]} w={190} h={150} hl={l === 'E' ? GRN : undefined} />
        ))}
        <Arr a={P.A} b={P.B} both color={PUR} w={12} gap={82} />
        <Arr a={P.C} b={P.D} both color={PUR} w={12} gap={82} />
        {Object.entries(P).map(([l, p]) => (
          <Tok key={l} x={p[0]} y={p[1]} l={l} r={70} fs={88} ring={l === 'E' ? 'home' : 'moved'} />
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
