import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-loop-sum-lopsided';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
type Pt = [number, number];
const RED = C.red;
const GRN = C.green;
const PRI = C.primary; // a, term a²b
const VIO = C.violet; // b, term b²c
const INK = '#333333'; // c, term c²a
const GREY = '#8a91a0';
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const DEG = Math.PI / 180;
const polar = (cx: number, cy: number, R: number, deg: number): Pt => [cx + R * Math.cos(deg * DEG), cy - R * Math.sin(deg * DEG)];

// ---------- small shared pieces (right panel) ----------
const Show: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, out, w, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, whiteSpace: 'nowrap', ...style }}>
      {children}
    </div>
  );
};
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1000, size = 56, color = C.ink, out }) => (
  <Show x={x} y={y} start={start} out={out}>
    <Tex tex={tex} size={size} color={color} />
  </Show>
);
const Tag: React.FC<{ x: number; y: number; color: string; start: number; out?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, out, size = 40, children }) => (
  <Show x={x} y={y} start={start} out={out} style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900 }}>
    {children}
  </Show>
);
const Card: React.FC<{ x: number; y: number; w: number; start: number; out?: number; border?: string; children: React.ReactNode }> = ({ x, y, w, start, out, border, children }) => (
  <Show x={x} y={y} start={start} out={out} w={w} style={{ whiteSpace: 'normal', background: C.card, borderRadius: 28, border: border ? `7px solid ${border}` : undefined, boxShadow: '0 8px 28px rgba(30,40,80,0.09)', padding: '22px 34px', boxSizing: 'border-box' }}>
    {children}
  </Show>
);
const Boxed: React.FC<{ x: number; y: number; start: number; out?: number; size?: number; tex: string; color?: string; border?: string }> = ({ x, y, start, out, size = 62, tex, color = C.ink, border = GRN }) => (
  <Show x={x} y={y} start={start} out={out} style={{ border: `7px solid ${border}`, borderRadius: 22, padding: '6px 28px', background: C.card }}>
    <Tex tex={tex} size={size} color={color} />
  </Show>
);
const Tick: React.FC<{ x: number; y: number; start: number; out?: number; size?: number; color?: string }> = ({ x, y, start, out, size = 64, color = GRN }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.8 + 0.2 * o})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 90 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }} width={size} height={size} viewBox="0 0 64 64">
      <circle cx={32} cy={32} r={32} fill={RED} />
      <path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- the loop wheel ----------
const A_SEAT = [90, -30, -150]; // seats a (top), b (lower right), c (lower left): a -> b -> c runs clockwise
const A_MID = [30, -90, -210];
const TERM_TXT = ['a²b', 'b²c', 'c²a'];
const TERM_COL = [PRI, VIO, INK];
const LET = ['a', 'b', 'c'];
const LET_COL = [PRI, VIO, INK];

type Seat = { v?: string; ring?: string; glow?: string; o?: number };
type Term = { o?: number; chip?: string; chipO?: number; chipColor?: string };
const WheelG: React.FC<{
  cx?: number; cy?: number; R?: number; seatR?: number; numSize?: number; labelSize?: number; letters?: boolean;
  seats?: Seat[]; arrows?: number[]; terms?: Term[]; sum?: string;
}> = ({ cx = 480, cy = 430, R = 205, seatR = 56, numSize = 64, labelSize = 52, letters = true, seats = [{}, {}, {}], arrows = [1, 1, 1], terms, sum }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const o = arrows[i] ?? 1;
      if (o <= 0) return null;
      const d1 = A_SEAT[i] - ((seatR + 12) / R) / DEG;
      const d2 = A_SEAT[i] - 120 + ((seatR + 12) / R) / DEG;
      const p1 = polar(cx, cy, R, d1);
      const p2 = polar(cx, cy, R, d2);
      const dir: Pt = [Math.sin(d2 * DEG), Math.cos(d2 * DEG)];
      const per: Pt = [-dir[1], dir[0]];
      const tip = p2;
      const b1: Pt = [tip[0] - dir[0] * 30 + per[0] * 17, tip[1] - dir[1] * 30 + per[1] * 17];
      const b2: Pt = [tip[0] - dir[0] * 30 - per[0] * 17, tip[1] - dir[1] * 30 - per[1] * 17];
      const colr = TERM_COL[i];
      return (
        <g key={i} opacity={o}>
          <path d={`M${p1[0]} ${p1[1]} A${R} ${R} 0 0 1 ${p2[0] - dir[0] * 20} ${p2[1] - dir[1] * 20}`} fill="none" stroke={colr} strokeWidth={9} strokeLinecap="round" />
          <polygon points={`${tip[0]},${tip[1]} ${b1[0]},${b1[1]} ${b2[0]},${b2[1]}`} fill={colr} />
        </g>
      );
    })}
    {[0, 1, 2].map((i) => {
      const s = seats[i] ?? {};
      const o = s.o ?? 1;
      if (o <= 0) return null;
      const [x, y] = polar(cx, cy, R, A_SEAT[i]);
      const lx = i === 0 ? x : i === 1 ? x + seatR + 14 : x - seatR - 14;
      const ly = i === 0 ? y - seatR - 34 : y + 4;
      return (
        <g key={i} opacity={o}>
          {s.glow && <circle cx={x} cy={y} r={seatR + 16} fill="none" stroke={s.glow} strokeWidth={10} opacity={0.55} />}
          <circle cx={x} cy={y} r={seatR} fill={C.card} stroke={s.ring ?? LET_COL[i]} strokeWidth={8} />
          {s.v !== undefined && <text x={x} y={y + 3} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={numSize} textAnchor="middle" dominantBaseline="central">{s.v}</text>}
          {letters && <text x={lx} y={ly} fill={LET_COL[i]} fontFamily={NUNITO} fontWeight={900} fontSize={labelSize} textAnchor={i === 0 ? 'middle' : i === 1 ? 'start' : 'end'} dominantBaseline="central">{LET[i]}</text>}
        </g>
      );
    })}
    {terms &&
      [0, 1, 2].map((i) => {
        const t = terms[i];
        if (!t || (t.o ?? 1) <= 0) return null;
        const [lx, ly] = polar(cx, cy, R + (i === 1 ? 92 : 88), A_MID[i]);
        const chip = t.chip;
        const w = chip ? chip.length * 27 + 50 : 0;
        const cxp = i === 2 ? lx - 58 - w / 2 : lx + 58 + w / 2;
        const cyp = ly;
        return (
          <g key={i} opacity={t.o ?? 1}>
            <text x={lx} y={ly} fill={TERM_COL[i]} fontFamily={NUNITO} fontWeight={900} fontSize={labelSize} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9}>{TERM_TXT[i]}</text>
            {chip && (t.chipO ?? 1) > 0 && (
              <g opacity={t.chipO ?? 1}>
                <rect x={cxp - w / 2} y={cyp - 30} width={w} height={60} rx={30} fill={t.chipColor ?? C.card} stroke={t.chipColor ? 'none' : TERM_COL[i]} strokeWidth={5} />
                <text x={cxp} y={cyp + 2} fill={t.chipColor ? '#fff' : C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={46} textAnchor="middle" dominantBaseline="central">{chip}</text>
              </g>
            )}
          </g>
        );
      })}
    {sum && <text x={cx} y={cy + 372} fill={C.ink} fontFamily={NUNITO} fontWeight={800} fontSize={52} textAnchor="middle" dominantBaseline="central">{sum}</text>}
  </g>
);
const Wheel: React.FC<React.ComponentProps<typeof WheelG> & { o?: number }> = ({ o = 1, ...p }) => (o <= 0 ? null : <g opacity={o}><WheelG {...p} /></g>);

/** Wheel fading in at `from` and out at `to`. */
const useO = (from: number, to?: number) => {
  const f = useCurrentFrame();
  return ease(f, from, 12) * (to === undefined ? 1 : 1 - ease(f, to, 10));
};

const sv = (a: string, b: string, c: string, extra: Partial<Seat> = {}): Seat[] => [{ v: a, ...extra }, { v: b, ...extra }, { v: c, ...extra }];
const dimTerm = (o: number): Term => ({ o, chip: '0' });

// ---------- number line ----------
const NumLine: React.FC<{ x0: number; y: number; u: number; dots: { v: number; l: string; c: string }[]; arrows?: { from: number; to: number; label: string; c: string }[]; o?: number; dot?: number }> = ({ x0, y, u, dots, arrows = [], o = 1, dot = 1 }) => {
  if (o <= 0) return null;
  const X = (v: number) => x0 + u * v;
  return (
    <g opacity={o}>
      <line x1={X(0) - 20} y1={y} x2={X(6) + 20} y2={y} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5, 6].map((v) => (
        <g key={v}>
          <line x1={X(v)} y1={y - 12} x2={X(v)} y2={y + 12} stroke={C.ink} strokeWidth={5} />
          <text x={X(v)} y={y + 52} fill={GREY} fontFamily={NUNITO} fontWeight={800} fontSize={48} textAnchor="middle" dominantBaseline="central">{v}</text>
        </g>
      ))}
      {arrows.map((a, i) => {
        const dir = a.to > a.from ? 1 : -1;
        const x1 = X(a.from);
        const x2 = X(a.to);
        const ay = y - 105;
        return (
          <g key={i} opacity={dot}>
            <line x1={x1} y1={ay} x2={x2 - dir * 22} y2={ay} stroke={a.c} strokeWidth={9} strokeLinecap="round" />
            <polygon points={`${x2},${ay} ${x2 - dir * 32},${ay - 20} ${x2 - dir * 32},${ay + 20}`} fill={a.c} />
            <text x={(x1 + x2) / 2} y={ay - 42} fill={a.c} fontFamily={NUNITO} fontWeight={900} fontSize={50} textAnchor="middle" dominantBaseline="central">{a.label}</text>
          </g>
        );
      })}
      {dots.map((d, i) => (
        <g key={i} opacity={dot}>
          <circle cx={X(d.v)} cy={y} r={24} fill={d.c === INK ? C.card : d.c} stroke={d.c} strokeWidth={8} />
          <text x={X(d.v)} y={y + (i % 2 === 0 ? -50 : 56 + 40)} fill={d.c} fontFamily={NUNITO} fontWeight={900} fontSize={54} textAnchor="middle" dominantBaseline="central" opacity={0}>{d.l}</text>
          <text x={X(d.v)} y={y - 50} fill={d.c} fontFamily={NUNITO} fontWeight={900} fontSize={54} textAnchor="middle" dominantBaseline="central">{d.l}</text>
        </g>
      ))}
    </g>
  );
};

// ---------- the question card + choices ----------
const CH = ['24', '27', '32', '36', '48'];
const QCard: React.FC<{ start: number; scene?: Scene; x?: number; w?: number }> = ({ start, scene, x = 1000, w = 880 }) => {
  const m1 = scene ? at(scene, 0, 0.45) : -30;
  const m2 = scene ? at(scene, 2, 0.25) : -30;
  const Mk: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (scene ? <Mark on={on}>{children}</Mark> : <>{children}</>);
  return (
    <Card x={x} y={110} w={w} start={start}>
      <div style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.55 }}>
        <Mk on={m1}>Nonnegative</Mk> real numbers
        <br />
        <Tex tex={T`a + b + c = 6`} size={54} />
        <br />
        <Mk on={m2}>Largest</Mk> possible value of
        <br />
        <Mk on={m2 + 14}><Tex tex={T`a^2b + b^2c + c^2a`} size={54} /></Mk> ?
      </div>
    </Card>
  );
};
const ChipRows: React.FC<{ y: number; start: (i: number) => number; hi?: (i: number) => [number, number] | null; green?: number }> = ({ y, start, hi }) => {
  const f = useCurrentFrame();
  const chip = (i: number) => {
    const w = hi?.(i);
    const on = w ? ease(f, w[0], 6) * (1 - ease(f, w[1], 6)) : 0;
    return (
      <div key={i} style={{ opacity: ease(f, start(i), 10), transform: `scale(${1 + 0.07 * on})`, background: C.card, borderRadius: 18, border: `6px solid ${on > 0.5 ? VIO : 'transparent'}`, boxShadow: on > 0.5 ? `0 0 0 6px ${C.violetSoft}` : '0 4px 14px rgba(30,40,80,0.07)', padding: '8px 24px', display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
        <span style={{ color: C.muted, fontSize: 40, fontWeight: 800 }}>{'ABCDE'[i]}</span>
        <span style={{ fontSize: 58, fontWeight: 800 }}>{CH[i]}</span>
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ display: 'flex', gap: 22 }}>{[0, 1, 2].map(chip)}</div>
      <div style={{ display: 'flex', gap: 22 }}>{[3, 4].map(chip)}</div>
    </div>
  );
};

// =====================================================================================
// intro, question, asked, try1
// =====================================================================================

const Intro: SceneComponent = ({ scene }) => {
  const c0 = at(scene, 0, 0.18);
  const total = at(scene, 0, 0.55);
  const card = at(scene, 0, 0.8);
  const f = useCurrentFrame();
  const chip = (k: number): Term => ({ chip: '8', chipO: ease(f, c0 + k * 14, 8) });
  return (
    <>
      <Stage>
        <Wheel seats={sv('2', '2', '2', { ring: RED })} terms={[chip(0), chip(1), chip(2)]} sum="a + b + c = 6" />
      </Stage>
      <Card x={1000} y={110} w={880} start={-30}>
        <div style={{ textAlign: 'center' }}>
          <Tex tex={T`a^2b + b^2c + c^2a`} size={62} />
        </div>
      </Card>
      <Eq x={1000} y={300} start={total} tex={T`8 + 8 + 8 = 24`} size={72} color={GREY} />
      <Card x={1000} y={450} w={600} start={card} border={RED}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
          <Tex tex={T`24`} size={120} color={RED} />
        </div>
      </Card>
      <Cross x={1660} y={475} start={at(scene, 0, 0.88)} />
      <Tag x={1000} y={730} color={RED} start={at(scene, 1, 0.2)} size={52}>
        equal = fair?
      </Tag>
      <Cross x={1450} y={718} start={at(scene, 1, 0.3)} size={80} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const win = (i: number): [number, number] | null => {
    if (i < 3) {
      const w: [number, number][] = [[0.02, 0.3], [0.3, 0.62], [0.62, 1]];
      return [at(scene, 3, w[i][0]), at(scene, 3, w[i][1])];
    }
    const w: [number, number][] = [[0, 0.45], [0.45, 1]];
    return [at(scene, 4, w[i - 3][0]), at(scene, 4, w[i - 3][1])];
  };
  return (
    <>
      <Stage>
        <Wheel seats={[{}, {}, {}]} arrows={[0, 0, 0]} />
      </Stage>
      <QCard start={at(scene, 1, 0.05)} />
      <ChipRows y={500} start={(i) => at(scene, 2, 0.75 + i * 0.04)} hi={win} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const arr = [0, 1, 2].map((i) => ease(f, at(scene, 1, 0.35 + i * 0.2), 14));
  const terms: Term[] = [0, 1, 2].map((i) => ({ o: arr[i] }));
  return (
    <>
      <Stage>
        <Wheel seats={[{}, {}, {}]} arrows={arr} terms={terms} sum="a + b + c = 6" o={ease(f, at(scene, 1, 0), 10)} />
      </Stage>
      <QCard start={-30} scene={scene} />
      <Tag x={1000} y={560} color={PRI} start={at(scene, 0, 0.5)} size={46}>
        <Tex tex={T`a, b, c \ge 0`} size={52} color="#fff" /> (0 allowed!)
      </Tag>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard start={-30} />
    <ChipRows y={500} start={() => -30} />
    <Countdown scene={scene} seconds={5} x={480} y={560} tick={TICK} />
  </>
);

// =====================================================================================
// explore first
// =====================================================================================

const ROWS = [
  { a: '1', b: '5', v: '1 × 5 = 5' },
  { a: '2', b: '4', v: '4 × 4 = 16' },
  { a: '3', b: '3', v: '9 × 3 = 27' },
  { a: '4', b: '2', v: '16 × 2 = 32' },
  { a: '5', b: '1', v: '25 × 1 = 25' },
];
const TX = [1020, 1150, 1290];

const Explore: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 1, 0);
  const s2 = at(scene, 2, 0.45);
  const s3 = at(scene, 3, 0.2);
  const s6 = at(scene, 6, 0.25);
  const s7b = at(scene, 7, 0.62);
  const s8 = at(scene, 8, 0.15);
  const chipO = (st: number) => ease(f, st, 8);
  let seats: Seat[] = [{}, {}, {}];
  let terms: Term[] = [{ o: 0 }, { o: 0 }, { o: 0 }];
  if (f >= s1) {
    seats = sv('2', '2', '2');
    terms = [0, 1, 2].map((i) => ({ chip: '8', chipO: chipO(at(scene, 1, 0.25 + i * 0.15)) }));
  }
  if (f >= s2) {
    seats = [{ v: 'a' }, { v: 'b' }, { v: '0' }];
    seats = [{ ...seats[0], o: 0.9 }, { ...seats[1], o: 0.9 }, seats[2]];
    terms = [{ chip: undefined }, dimTerm(0.18), dimTerm(0.18)];
  }
  if (f >= s3) {
    seats = sv('3', '3', '0');
    terms = [{ chip: '27', chipO: chipO(s3 + 6) }, dimTerm(0.18), dimTerm(0.18)];
  }
  if (f >= s6) {
    seats = sv('4', '2', '0');
    terms = [{ chip: '32', chipO: chipO(s6 + 6) }, dimTerm(0.18), dimTerm(0.18)];
  }
  if (f >= s7b) {
    seats = sv('2', '4', '0');
    terms = [{ chip: '16', chipO: chipO(s7b + 6) }, dimTerm(0.18), dimTerm(0.18)];
  }
  if (f >= s8) seats = [seats[0], seats[1], { ...seats[2], glow: C.amber }];
  const t4 = at(scene, 4, 0);
  const bestStart = at(scene, 6, 0.55);
  const bestOut = at(scene, 8, 0.1);
  const bo = ease(f, bestStart, 10);
  return (
    <>
      <Stage>
        <Wheel seats={seats} terms={terms} arrows={f >= s2 ? [1, 0.15, 0.15] : [1, 1, 1]} sum="a + b + c = 6" />
      </Stage>
      <Card x={1000} y={170} w={880} start={at(scene, 0, 0.4)} out={at(scene, 1, 0.05)}>
        <div style={{ fontSize: 56, fontWeight: 900, textAlign: 'center' }}>Test a few cases first</div>
      </Card>
      <Eq y={150} start={at(scene, 1, 0.3)} out={s2} tex={T`\text{each term: } 4 \times 2 = 8`} size={60} />
      <Eq y={260} start={at(scene, 1, 0.8)} out={s2} tex={T`\text{total} = 24`} size={64} color={GREY} />
      <Eq y={150} start={s2} out={s3} tex={T`\text{total} = a^2b`} size={64} />
      <Eq y={150} start={s3} out={t4} tex={T`9 \times 3 = 27`} size={64} />
      <Eq y={260} start={s3 + 8} out={t4} tex={T`\text{total} = 27`} size={64} />
      <Tag x={1500} y={270} color={PRI} start={s3 + 10} out={t4} size={44}>better!</Tag>
      {/* table */}
      <Show x={1000} y={150} start={t4} style={{ fontSize: 48, fontWeight: 900, color: GREY }}>
        <span style={{ position: 'absolute', left: TX[0] - 1000 }}>a</span>
        <span style={{ position: 'absolute', left: TX[1] - 1000 }}>b</span>
        <span style={{ position: 'absolute', left: TX[2] - 1000 }}>a²b</span>
      </Show>
      <Show x={1000} y={92} start={t4} style={{ fontSize: 40, fontWeight: 800, color: GREY }}>
        <span style={{ position: 'relative', left: 0 }}>c = 0, </span><Tex tex={T`a + b = 6`} size={48} color={GREY} />
      </Show>
      {ROWS.map((r, i) => {
        const st = [at(scene, 5, 0.4), at(scene, 5, 0.62), at(scene, 5, 0.85), at(scene, 6, 0.2), at(scene, 6, 0.7)][i];
        const best = i === 3 ? bo : 0;
        return (
          <Show key={i} x={1000} y={225 + i * 78} start={st} style={{ width: 880, height: 66, background: C.card, borderRadius: 18, border: `6px solid ${best > 0.5 ? PRI : 'transparent'}`, boxSizing: 'border-box', boxShadow: best > 0.5 ? `0 0 0 6px ${C.primarySoft}` : '0 4px 14px rgba(30,40,80,0.07)', fontSize: 50, fontWeight: 800 }}>
            <span style={{ position: 'absolute', left: TX[0] - 1000, top: -2 }}>{r.a}</span>
            <span style={{ position: 'absolute', left: TX[1] - 1000, top: -2 }}>{r.b}</span>
            <span style={{ position: 'absolute', left: TX[2] - 1000, top: -2 }}>{r.v}</span>
          </Show>
        );
      })}
      <Tag x={1600} y={225 + 3 * 78 + 2} color={PRI} start={bestStart} out={bestOut} size={36}>best so far</Tag>
      <Show x={1700} y={225 + 3 * 78 - 8} start={at(scene, 8, 0.3)} style={{ fontSize: 80, fontWeight: 900, color: C.amber }}>?</Show>
      {/* order matters */}
      <Show x={1000} y={640} start={at(scene, 7, 0.1)} out={at(scene, 8, 0.05)} style={{ background: C.card, borderRadius: 22, padding: '8px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.09)' }}>
        <Tex tex={T`(4,2,0) \to 32`} size={54} />
      </Show>
      <Show x={1450} y={640} start={at(scene, 7, 0.5)} out={at(scene, 8, 0.05)} style={{ background: C.card, borderRadius: 22, padding: '8px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.09)' }}>
        <Tex tex={T`(2,4,0) \to 16`} size={54} />
      </Show>
      <Tag x={1180} y={755} color={RED} start={at(scene, 7, 0.55)} out={at(scene, 8, 0.05)} size={46}>order matters</Tag>
      <Tag x={90} y={640} color={C.amber} start={s8} size={52}>
        <Tex tex={T`c > 0 \;?`} size={56} color="#fff" />
      </Tag>
    </>
  );
};

// =====================================================================================
// rotate
// =====================================================================================

const Rotate: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vals = ['1', '3', '2'];
  const p = ease(f, at(scene, 0, 0.5), 34);
  const wheelOut = at(scene, 2, 0);
  const wo = 1 - ease(f, wheelOut, 10);
  const R = 205;
  const mini = [
    { seats: ['1', '3', '2'], x: 440, l: 'shift 0' },
    { seats: ['2', '1', '3'], x: 960, l: 'shift 1' },
    { seats: ['3', '2', '1'], x: 1480, l: 'shift 2' },
  ];
  const nl = at(scene, 3, 0.05);
  const miniOut = at(scene, 3, 0);
  return (
    <>
      <Stage>
        {wo > 0 && (
          <g opacity={wo * ease(f, 0, 8)}>
            <WheelG seats={[{}, {}, {}]} terms={[{}, {}, {}]} sum="shift one seat clockwise" />
            {vals.map((v, i) => {
              const [x, y] = polar(480, 430, R, A_SEAT[i] - 120 * p);
              return (
                <g key={i}>
                  <circle cx={x} cy={y} r={44} fill={C.primarySoft} stroke={PRI} strokeWidth={6} />
                  <text x={x} y={y + 3} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={60} textAnchor="middle" dominantBaseline="central">{v}</text>
                </g>
              );
            })}
          </g>
        )}
        {/* mini wheels */}
        {mini.map((m, k) => {
          const o = ease(f, at(scene, 2, 0.2 + k * 0.25), 12) * (1 - ease(f, miniOut, 10));
          return (
            <g key={k} opacity={o}>
              <WheelG cx={m.x} cy={370} R={150} seatR={52} numSize={58} letters={false} arrows={[0.5, 0.5, 0.5]}
                seats={[{ v: m.seats[0] }, { v: m.seats[1], ring: VIO, glow: VIO }, { v: m.seats[2] }].map((s, i) => ({ ...s, ring: i === 1 ? VIO : GREY }))} />
              <text x={m.x} y={640} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle">{m.l}</text>
              <text x={m.x} y={706} fill={VIO} fontFamily={NUNITO} fontWeight={900} fontSize={56} textAnchor="middle">{`b holds ${m.seats[1]}`}</text>
            </g>
          );
        })}
        <NumLine x0={360} y={560} u={200} dots={[{ v: 4.5, l: 'a', c: PRI }, { v: 2, l: 'b', c: VIO }, { v: 0.5, l: 'c', c: INK }]} o={ease(f, nl, 12)} />
      </Stage>
      <Tag x={1000} y={300} color={PRI} start={at(scene, 0, 0.3)} out={at(scene, 1, 0)} size={46}>every number moves one seat</Tag>
      <Eq y={130} start={at(scene, 1, 0.1)} out={wheelOut} tex={T`S(1,3,2) = ${col(PRI, '3')} + ${col(VIO, '18')} + ${col('#b8860b', '4')} = 25`} size={56} />
      <Eq y={235} start={at(scene, 1, 0.45)} out={wheelOut} tex={T`S(2,1,3) = ${col('#b8860b', '4')} + ${col(PRI, '3')} + ${col(VIO, '18')} = 25`} size={56} />
      <Eq y={345} start={at(scene, 1, 0.75)} out={wheelOut} tex={T`\text{same terms, same total}`} size={56} color={GRN} />
      <Tick x={1760} y={338} start={at(scene, 1, 0.8)} out={wheelOut} />
      <Tag x={560} y={170} color={VIO} start={nl} size={52}>b = middle-sized</Tag>
    </>
  );
};

// =====================================================================================
// squeeze
// =====================================================================================

const PINNED = T`a^2b + b^2c + c^2a \le b(a + c)^2`;
const Squeeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x = 400;
  const o4 = at(scene, 4, 0);
  const o5 = at(scene, 5, 0);
  const o6 = at(scene, 6, 0);
  const slide = ease(f, at(scene, 6, 0.55), 24);
  const mo = 1 - ease(f, o6 + 3, 6);
  const wheelO = ease(f, 0, 10) * (1 - ease(f, o4, 8));
  return (
    <>
      <Stage>
        <Wheel cx={190} cy={420} R={92} seatR={36} numSize={40} labelSize={52} seats={[{}, {}, {}]} arrows={[0.5, 0.5, 0.5]} o={wheelO} />
        <NumLine x0={420} y={370} u={185} dots={[{ v: 4.5, l: 'a', c: PRI }, { v: 2.5, l: 'b', c: VIO }, { v: 0.5, l: 'c', c: INK }]} arrows={[{ from: 2.5, to: 4.5, label: 'a − b', c: PRI }, { from: 0.5, to: 2.5, label: 'b − c', c: VIO }]} o={ease(f, at(scene, 4, 0.1), 12) * (1 - ease(f, o5, 8))} />
        <NumLine x0={420} y={620} u={185} dots={[{ v: 0.5, l: 'a', c: PRI }, { v: 2.5, l: 'b', c: VIO }, { v: 4.5, l: 'c', c: INK }]} arrows={[{ from: 2.5, to: 0.5, label: 'a − b', c: PRI }, { from: 4.5, to: 2.5, label: 'b − c', c: VIO }]} o={ease(f, at(scene, 4, 0.45), 12) * (1 - ease(f, o5, 8))} />
      </Stage>
      <Eq x={x} y={125} start={at(scene, 0, 0.45)} out={o4} tex={T`\text{our total vs } b(a + c)^2`} size={58} />
      <Eq x={x} y={225} start={at(scene, 1, 0.45)} out={o4} tex={T`b(a + c)^2 = a^2b + 2abc + bc^2`} size={58} />
      <Eq x={x} y={330} start={at(scene, 2, 0.35)} out={at(scene, 2, 0.62)} tex={T`(a^2b + 2abc + bc^2) - (a^2b + b^2c + c^2a)`} size={54} />
      <Eq x={x} y={330} start={at(scene, 2, 0.62)} out={o4} tex={T`(\cancel{a^2b} + 2abc + bc^2) - (\cancel{a^2b} + b^2c + c^2a)`} size={54} />
      <Eq x={x} y={430} start={at(scene, 2, 0.85)} out={o4} tex={T`= 2abc + bc^2 - b^2c - c^2a`} size={58} />
      <Eq x={x} y={545} start={at(scene, 3, 0.2)} out={o4} tex={T`= abc + c(a - b)(b - c)`} size={60} color={PRI} />
      <Eq x={x} y={650} start={at(scene, 3, 0.5)} out={o4} tex={T`c(a - b)(b - c) = abc - ac^2 - b^2c + bc^2`} size={50} />
      <Eq x={x} y={740} start={at(scene, 3, 0.8)} out={o4} tex={T`\text{and } + abc \text{ gives } 2abc + bc^2 - b^2c - c^2a`} size={50} />
      <Tick x={1780} y={738} start={at(scene, 3, 0.9)} out={o4} size={56} />
      {/* number-line phase */}
      <Eq x={x} y={125} start={o4} out={o5} tex={T`\text{difference} = abc + c(a - b)(b - c)`} size={56} />
      <Tag x={1620} y={300} color={GRN} start={at(scene, 4, 0.3)} out={o5} size={50}>(+)(+)</Tag>
      <Tag x={1620} y={545} color={GRN} start={at(scene, 4, 0.62)} out={o5} size={50}>(−)(−)</Tag>
      <Boxed x={460} y={715} start={at(scene, 4, 0.82)} out={o5} size={54} tex={T`(a - b)(b - c) \ge 0`} />
      {/* ≥ 0 phase */}
      <Eq x={x} y={150} start={o5} out={o6} tex={T`\text{difference} = \underbrace{abc}_{\ge 0} + \underbrace{c}_{\ge 0}\underbrace{(a - b)(b - c)}_{\ge 0}`} size={58} />
      <Eq x={x} y={420} start={at(scene, 5, 0.6)} out={o6} tex={T`\text{difference} \ge 0`} size={72} color={GRN} />
      <Tick x={1000} y={430} start={at(scene, 5, 0.7)} out={o6} />
      {/* pinned bound */}
      {f >= o6 && (
        <Show x={lerpX(slide)} y={lerp(330, 110, slide)} start={o6 + 2} style={{ border: `7px solid ${GRN}`, borderRadius: 22, padding: '6px 28px', background: C.card }}>
          <Tex tex={PINNED} size={lerp(72, 52, slide)} />
        </Show>
      )}
      <span style={{ opacity: mo * 0 }} />
    </>
  );
};
const lerpX = (s: number) => lerp(560, 1000, s);
const Pinned: React.FC<{ start?: number }> = ({ start = -30 }) => (
  <Boxed x={1000} y={110} start={start} size={52} tex={PINNED} />
);

// =====================================================================================
// sol1
// =====================================================================================

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 1, 0);
  const s2 = at(scene, 2, 0);
  const s3 = at(scene, 3, 0);
  const s4 = at(scene, 4, 0);
  const ans = at(scene, 4, 0.8);
  const flash = (Math.sin(Math.max(0, f - at(scene, 4, 0.35)) / 4) > 0 ? 1 : 0.35) * ease(f, at(scene, 4, 0.35), 4);
  const seats = f >= s3 ? sv('4', '2', '0') : [{}, {}, {}];
  const wo = ease(f, s3, 10);
  const terms: Term[] = [{ chip: '32', chipO: ease(f, s3 + 24, 8) }, { chip: '0', chipO: ease(f, s3 + 36, 8) }, { chip: '0', chipO: ease(f, s3 + 44, 8) }];
  return (
    <>
      <Pinned />
      <Stage>
        <Wheel seats={seats} terms={terms} sum="a + b + c = 6" o={wo} />
        {/* x + y bar */}
        <g opacity={ease(f, at(scene, 0, 0.55), 12) * (1 - ease(f, s1, 8))}>
          <rect x={1000} y={560} width={500} height={90} rx={18} fill={VIO} />
          <rect x={1506} y={560} width={300} height={90} rx={18} fill={PRI} />
          <text x={1250} y={606} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={58} textAnchor="middle" dominantBaseline="central">x</text>
          <text x={1656} y={606} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={58} textAnchor="middle" dominantBaseline="central">y</text>
          <text x={1403} y={715} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={54} textAnchor="middle" dominantBaseline="central">total 6</text>
        </g>
      </Stage>
      <Eq y={240} start={at(scene, 0, 0.3)} out={s1} tex={T`x = a + c`} size={60} />
      <Eq x={1400} y={240} start={at(scene, 0, 0.45)} out={s1} tex={T`y = b`} size={60} />
      <Eq y={340} start={at(scene, 0, 0.6)} out={s1} tex={T`x + y = 6`} size={60} />
      <Eq y={440} start={at(scene, 0, 0.8)} out={s1} tex={T`\text{biggest } x^2y`} size={60} color={VIO} />
      {/* identity */}
      <Eq x={420} y={240} start={at(scene, 1, 0.05)} out={s3} tex={T`y = 6 - x,\ \text{so } x^2y = x^2(6 - x)`} size={54} color={VIO} />
      <Eq x={420} y={345} start={at(scene, 1, 0.42)} out={s2} tex={T`32 - x^2(6 - x) = (x - 4)^2(x + 2)`} size={56} />
      <Eq x={420} y={450} start={at(scene, 1, 0.45)} out={s2} tex={T`\text{left} = x^3 - 6x^2 + 32`} size={54} />
      <Tick x={1500} y={450} start={at(scene, 1, 0.72)} out={s2} size={52} />
      <Eq x={420} y={555} start={at(scene, 1, 0.6)} out={s2} tex={T`\text{right} = (x^2 - 8x + 16)(x + 2)`} size={54} />
      <Eq x={420} y={660} start={at(scene, 1, 0.78)} out={s2} tex={T`= x^3 - 6x^2 + 32`} size={54} />
      <Tick x={1500} y={660} start={at(scene, 1, 0.9)} out={s2} size={52} />
      <Eq x={420} y={345} start={s2} out={s3} tex={T`32 - x^2(6 - x) = \underbrace{(x - 4)^2}_{\ge 0}\,\underbrace{(x + 2)}_{> 0}`} size={56} />
      <Eq x={420} y={575} start={at(scene, 2, 0.65)} out={s3} tex={T`x^2y \le 32`} size={80} color={GRN} />
      <Eq y={250} start={s3} out={s4} tex={T`x^2y \le 32`} size={72} color={GRN} />
      <Eq y={380} start={s3 + 14} out={s4} tex={T`\text{equal only at } x = 4,\ y = 2`} size={54} />
      <Eq y={490} start={s3 + 30} out={s4} tex={T`16 \times 2 = 32`} size={56} color={PRI} />
      {/* answer */}
      <Show x={1000} y={300} start={s4} style={{ background: C.card, border: `8px solid ${flash > 0.6 ? GRN : PRI}`, borderRadius: 22, padding: '6px 26px' }}>
        <Tex tex={T`a = 4,\ b = 2:\ 16 \times 2 = 32`} size={54} />
      </Show>
      <Show x={1000} y={480} start={ans} style={{ background: GRN, color: '#fff', borderRadius: 22, padding: '8px 30px', display: 'flex', alignItems: 'center', gap: 16, fontSize: 64, fontWeight: 900 }}>
        <span style={{ opacity: 0.8, fontSize: 48 }}>C</span> 32
      </Show>
      <Answer x={1620} y={600} value="32" start={ans} chime={CHIME} />
    </>
  );
};

// =====================================================================================
// sol2
// =====================================================================================

const Bars: React.FC<{ y: number; widths: [number, number, number]; labels: string[]; u: number; x0: number }> = ({ y, widths, labels, u, x0 }) => {
  let x = x0;
  return (
    <>
      {widths.map((w, i) => {
        const left = x;
        x += w * u + 10;
        return (
          <div key={i} style={{ position: 'absolute', left, top: y, width: w * u, height: 100, background: i === 2 ? PRI : VIO, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
            <Tex tex={labels[i]} size={56} color="#fff" />
          </div>
        );
      })}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lev = ease(f, at(scene, 3, 0.62), 24);
  const w: [number, number, number] = [lerp(1.4, 2, lev), lerp(1.4, 2, lev), lerp(3.2, 2, lev)];
  const barsO = ease(f, at(scene, 3, 0.1), 12);
  const lv = lev >= 1;
  return (
    <>
      <Pinned />
      <Eq y={240} start={at(scene, 0, 0.3)} tex={T`x + y = 6`} size={58} />
      <Tag x={1350} y={246} color={VIO} start={at(scene, 0, 0.5)} size={46}>AM-GM</Tag>
      <Card x={1000} y={340} w={880} start={at(scene, 1, 0.3)} out={at(scene, 2, 0.1)} border={VIO}>
        <div style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>Fixed sum → the product is biggest when the parts are equal</div>
      </Card>
      <Eq y={340} start={at(scene, 2, 0.3)} tex={T`x^2y = 4 \cdot \dfrac{x}{2} \cdot \dfrac{x}{2} \cdot y`} size={58} />
      <div style={{ opacity: barsO }}>
        <Bars y={330} widths={w} labels={lv ? ['2', '2', '2'] : [T`\dfrac{x}{2}`, T`\dfrac{x}{2}`, 'y']} u={130} x0={70} />
        <Show x={70} y={450} start={at(scene, 3, 0.35)} style={{ fontSize: 52, fontWeight: 900, color: C.ink }}><Tex tex={T`\text{sum} = 6`} size={54} /></Show>
        <Show x={70} y={540} start={at(scene, 3, 0.7)} style={{ fontSize: 48, fontWeight: 800, color: GRN }}>level out: 2, 2, 2</Show>
      </div>
      <Eq y={455} start={at(scene, 4, 0.2)} tex={T`\dfrac{x}{2} \cdot \dfrac{x}{2} \cdot y \le 2 \cdot 2 \cdot 2 = 8`} size={54} />
      <Eq y={585} start={at(scene, 4, 0.7)} tex={T`x^2y \le 4 \cdot 8 = 32`} size={64} color={GRN} />
      <Card x={70} y={640} w={800} start={at(scene, 5, 0.35)} border={PRI}>
        <div style={{ fontSize: 44, fontWeight: 800, textAlign: 'center' }}>When to pick: square × single, fixed sum → AM-GM</div>
      </Card>
    </>
  );
};

// =====================================================================================
// traps
// =====================================================================================

const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; head: string; border?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, head, border = RED, children }) => (
  <Show x={x} y={y} start={start} w={w} style={{ height: h, whiteSpace: 'normal', background: C.card, borderRadius: 28, border: `7px solid ${border}`, boxShadow: '0 8px 28px rgba(30,40,80,0.09)', padding: '14px 30px', boxSizing: 'border-box' }}>
    <div style={{ fontSize: 52, fontWeight: 900, color: RED }}>{head}</div>
    {children}
  </Show>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stamp = ease(f, at(scene, 5, 0.3), 10);
  return (
    <>
      <TrapCard x={90} y={125} w={860} h={340} start={at(scene, 0, 0.1)} head="A  24">
        <Tex tex={T`(2,2,2):\ 8 + 8 + 8 = 24`} size={52} />
      </TrapCard>
      <Show x={120} y={300} start={at(scene, 1, 0.45)} style={{ lineHeight: 1.4 }}>
        <Tex tex={T`(4,2,0) \to 32 \quad (2,4,0) \to 16`} size={50} />
        <div style={{ marginTop: 6 }}>
          <span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 40, fontWeight: 900 }}>a swap changes the total</span>
        </div>
      </Show>
      <TrapCard x={980} y={125} w={860} h={340} start={at(scene, 2, 0.1)} head="B  27">
        <Tex tex={T`(3,3,0):\ 9 \times 3 + 0 + 0 = 27`} size={50} />
        <div style={{ marginTop: 6 }}>
          <Tex tex={T`27 < 32`} size={52} color={RED} />
        </div>
      </TrapCard>
      <Show x={1010} y={365} start={at(scene, 3, 0.35)} style={{ lineHeight: 1.2 }}>
        <Tex tex={T`a: 3 \to 4 \quad b: 3 \to 2`} size={50} />
        <span style={{ fontSize: 38, fontWeight: 800, color: GREY, marginLeft: 16 }}>a is squared</span>
      </Show>
      <TrapCard x={90} y={490} w={860} h={200} start={at(scene, 4, 0.1)} head="D  36">
        <Tex tex={T`36 > 32`} size={56} color={RED} />
      </TrapCard>
      <TrapCard x={980} y={490} w={860} h={200} start={at(scene, 4, 0.5)} head="E  48">
        <Tex tex={T`48 > 32`} size={56} color={RED} />
      </TrapCard>
      <Boxed x={90} y={725} start={at(scene, 5, 0.1)} size={52} tex={T`\text{total} \le 32 \text{ for every } a, b, c`} />
      <div style={{ position: 'absolute', left: 1120, top: 722, opacity: stamp, transform: `rotate(-5deg) scale(${1.2 - 0.2 * stamp})`, border: `10px solid ${RED}`, color: RED, borderRadius: 20, padding: '4px 36px', fontSize: 60, fontWeight: 900, background: 'rgba(255,255,255,0.85)' }}>never reached</div>
    </>
  );
};

// =====================================================================================
// variant
// =====================================================================================

const VCard: React.FC<{ scene: Scene }> = () => (
  <Card x={360} y={190} w={1200} start={-30}>
    <div style={{ fontSize: 52, fontWeight: 600, lineHeight: 1.6, textAlign: 'center' }}>
      Nonnegative real numbers
      <br />
      <Tex tex={T`a + b + c = 9`} size={62} />
      <br />
      Largest possible value of
      <br />
      <Tex tex={T`a^2b + b^2c + c^2a`} size={62} /> ?
    </div>
  </Card>
);
const Variant: SceneComponent = ({ scene }) => <VCard scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={130} w={1000} start={-30}>
      <div style={{ fontSize: 52, fontWeight: 600, lineHeight: 1.6, textAlign: 'center' }}>
        Nonnegative real numbers
        <br />
        <Tex tex={T`a + b + c = 9`} size={62} />
        <br />
        Largest possible value of
        <br />
        <Tex tex={T`a^2b + b^2c + c^2a`} size={62} /> ?
      </div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
  </>
);

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s4 = at(scene, 4, 0);
  const lev = ease(f, at(scene, 2, 0.6), 24);
  const w: [number, number, number] = [lerp(2.2, 3, lev), lerp(2.2, 3, lev), lerp(4.6, 3, lev)];
  const lv = lev >= 1;
  const seats = f >= at(scene, 4, 0.15) ? sv('6', '3', '0') : [{}, {}, {}];
  const terms: Term[] = [{ chip: '108', chipO: ease(f, at(scene, 4, 0.3), 8) }, { chip: '0', chipO: ease(f, at(scene, 4, 0.4), 8) }, { chip: '0', chipO: ease(f, at(scene, 4, 0.45), 8) }];
  const ans = at(scene, 4, 0.72);
  return (
    <>
      <Stage>
        <Wheel seats={seats} terms={terms} sum="a + b + c = 9" o={ease(f, s4 - 6, 10)} />
      </Stage>
      <Eq y={120} start={at(scene, 0, 0.45)} tex={T`a^2b + b^2c + c^2a \le b(a + c)^2`} size={52} />
      <Tag x={1000} y={215} color={VIO} start={at(scene, 0, 0.3)} size={42}>middle number in seat b</Tag>
      <Eq y={320} start={at(scene, 1, 0.4)} tex={T`x = a + c,\ y = b,\ x + y = 9`} size={54} />
      <div style={{ opacity: ease(f, at(scene, 2, 0.15), 12) * (1 - ease(f, s4 - 8, 8)) }}>
        <Bars y={500} widths={w} labels={lv ? ['3', '3', '3'] : [T`\dfrac{x}{2}`, T`\dfrac{x}{2}`, 'y']} u={85} x0={70} />
        <Show x={70} y={620} start={at(scene, 2, 0.3)} style={{ fontSize: 50, fontWeight: 900 }}><Tex tex={T`\text{sum} = 9`} size={54} /></Show>
      </div>
      <Eq y={420} start={at(scene, 3, 0.2)} tex={T`x = 6,\ y = 3`} size={58} />
      <Eq y={520} start={at(scene, 3, 0.45)} tex={T`3 \cdot 3 \cdot 3 = 27`} size={58} />
      <Eq y={620} start={at(scene, 3, 0.75)} tex={T`4 \times 27 = 108`} size={60} color={GRN} />
      <Answer x={1710} y={720} value="108" start={ans} chime={CHIME} />
    </>
  );
};

// =====================================================================================
// recap
// =====================================================================================

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={150} w={1600} start={at(scene, 0, 0.15)} border={PRI}>
      <div style={{ fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: 1.3 }}>Loop sum, fixed total:</div>
      <div style={{ fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: 1.3 }}>test the edges (a zero!), not just equal numbers</div>
    </Card>
    <Card x={160} y={460} w={1600} start={at(scene, 1, 0.1)} border={VIO}>
      <div style={{ fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: 1.3 }}>Middle number in seat b</div>
      <div style={{ textAlign: 'center', margin: '4px 0' }}>
        <Tex tex={T`\to\ \text{total} \le b(a + c)^2 \to`} size={62} />
      </div>
      <div style={{ fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: 1.3 }}>balance the parts</div>
    </Card>
    <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  explore: Explore,
  rotate: Rotate,
  squeeze: Squeeze,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap hook + the loop wheel with seats 2, 2, 2. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 Practice"
    lines={[
      'Think It’s',
      <span key="h" style={{ color: RED }}>
        24?
      </span>,
    ]}
  >
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
      <div style={{ background: C.card, border: `6px solid ${VIO}`, borderRadius: 22, padding: '4px 26px', whiteSpace: 'nowrap' }}>
        <Tex tex={T`a^2b + b^2c + c^2a`} size={56} />
      </div>
      <svg viewBox="0 0 660 600" style={{ width: '100%', height: 520 }}>
        <WheelG cx={330} cy={285} R={175} seatR={62} numSize={74} labelSize={58} letters={false} seats={sv('2', '2', '2', { ring: RED })} terms={[{}, {}, {}]} />
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
void Audio;
void Sequence;
void fadeUp;
