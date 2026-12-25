import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-digit-sum-lands-square';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const GREY = '#8d9ab3';

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; sub: string; start: number; subSize?: number }> = ({ x, y, value, sub, start, subSize = 56 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: subSize, fontWeight: 900, lineHeight: 1.1 }}>{sub}</div>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const lineEnd = (s: Scene, i: number) => at(s, i, 0.92);

/** A number tile. `hot` turns it from grey to green; `cross` strikes it out in red. */
const Tile: React.FC<{ x: number; y: number; text: string; start: number; end?: number; w?: number; h?: number; size?: number; color?: string; soft?: boolean; hot?: number; cross?: number }> = ({
  x, y, text, start, end = INF, w = 104, h = 76, size = 52, color = VIO, soft = true, hot = INF, cross = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = f >= hot ? OK : color;
  const isSoft = f >= hot ? false : soft;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      background: isSoft ? '#fff' : col, color: isSoft ? col : '#fff', border: `5px solid ${col}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {text}
      {f >= cross && <div style={{ position: 'absolute', left: -8, top: h / 2 - 5, width: (w + 16) * ease(f, cross, 10), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-6deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};

/** A bar that draws itself left to right. */
const Bar: React.FC<{ x1: number; x2: number; y: number; color: string; start: number; end?: number }> = ({ x1, x2, y, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x1, top: y, width: (x2 - x1) * ease(f, start, 24), height: 16, borderRadius: 8, background: color, opacity: 1 - ease(f, end - 7, 7) }} />;
};

// ---------- the question card and the choices ----------
const CH = ['18', '20', '21', '22', '24'];
const QCard: React.FC<{ marks?: number[]; variant?: boolean; start?: number }> = ({ marks = [INF, INF, INF], variant = false, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 200, top: 140, width: 1520, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      How many whole numbers from <Mark on={marks[0]}>1 to 100</Mark> have a <Mark on={marks[1]}>digit sum</Mark> that is {variant ? 'a multiple of 5?' : <>a <Mark on={marks[2]}>perfect square</Mark>?</>}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; starts?: number[]; size?: number }> = ({ x, y, starts, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...(starts ? fadeUp(f, starts[i], 10) : {}), background: C.card, color: C.ink, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          <span style={{ opacity: 0.55, fontSize: size * 0.8, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
        </div>
      ))}
    </div>
  );
};

// ---------- intro ----------
/** two "?" digit cards, "+", an arrow to a square tile "?²". */
const Hook: React.FC<{ y: number; at0: number[] }> = ({ y, at0 }) => (
  <>
    <Tile x={300} y={y} w={190} h={230} size={120} text="?" start={at0[0]} color={VIO} />
    <Label x={540} y={y + 60} size={120} weight={900} start={at0[1]}>+</Label>
    <Tile x={680} y={y} w={190} h={230} size={120} text="?" start={at0[2]} color={VIO} />
    <Label x={920} y={y + 55} size={120} weight={900} start={at0[3]} color={GREY}>→</Label>
    <Tile x={1150} y={y} w={260} h={230} size={110} text="?²" start={at0[4]} color={GRN} soft={false} />
  </>
);
const Intro: SceneComponent = ({ scene }) => (
  <Hook y={300} at0={[0.05, 0.2, 0.3, 0.5, 0.65].map((k) => at(scene, 0, k))} />
);

const Question: SceneComponent = ({ scene }) => {
  const t = (i: number, k: number) => at(scene, i, k);
  return (
    <>
      <Win from={0} to={t(1, 0.1)}>
        <Hook y={300} at0={[0, 0, 0, 0, 0]} />
      </Win>
      <QCard start={t(1, 0.1)} marks={[t(2, 0.55), t(2, 0.68), t(2, 0.85)]} />
      <ChoiceRow x={200} y={500} starts={[0.03, 0.22, 0.42, 0.6, 0.82].map((k) => t(3, k))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const t = (i: number, k: number) => at(scene, i, k);
  return (
    <>
      <Tile x={200} y={150} w={200} h={130} size={84} text="35" start={t(0, 0.2)} color={VIO} cross={t(1, 0.3)} />
      <Label x={440} y={165} size={84} weight={900} color={GREY} start={t(0, 0.5)}>→</Label>
      <EqSplit x={560} y={160} size={84} parts={[[T`3 + 5 =`, t(0, 0.6)], [T`8`, t(0, 0.85)]]} />
      <Chip x={560} y={320} start={t(1, 0.05)} color={RED} soft size={56}>8 is not a square</Chip>
      <Tile x={200} y={480} w={200} h={130} size={84} text="7" start={t(1, 0.62)} color={VIO} />
      <Label x={440} y={495} size={84} weight={900} color={GREY} start={t(1, 0.72)}>→</Label>
      <Tile x={560} y={480} w={200} h={130} size={84} text="7" start={t(1, 0.8)} color={GRN} soft={false} />
      <Chip x={820} y={500} start={t(1, 0.85)} color={VIO} soft size={52}>its own digit sum</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow x={200} y={400} />
    <Countdown scene={scene} seconds={5} x={1400} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: which squares can a digit sum be ----------
const NX = (v: number) => 160 + (v - 1) * 62; // number line: value -> x
const SQS = [1, 4, 9, 16, 25];
const Sums: SceneComponent = ({ scene }) => {
  const t = (i: number, k: number) => at(scene, i, k);
  const hot = t(3, 0.35);
  return (
    <>
      {SQS.map((v, i) => (
        <Tile key={v} x={NX(v) - 55} y={330} w={110} h={90} size={60} text={String(v)} start={t(0, 0.4 + i * 0.1)} color={v === 25 ? RED : GREY} hot={v === 25 ? INF : hot + i * 5} cross={v === 25 ? t(3, 0.8) : INF} />
      ))}
      <EqSplit x={160} y={150} parts={[[T`99 \to 9 + 9 =`, t(1, 0.35)], [T`18`, t(1, 0.7)]]} end={t(3, 0)} />
      <Bar x1={NX(1)} x2={NX(18)} y={500} color={VIO} start={t(1, 0.5)} />
      <Label x={NX(18)} y={530} center size={56} weight={900} color={VIO} start={t(1, 0.8)}>18</Label>
      <Label x={NX(1)} y={530} center size={56} weight={900} color={VIO} start={t(2, 0.5)}>1</Label>
      <Chip x={160} y={640} start={t(2, 0.3)} color={VIO} soft size={52}>at least 1</Chip>
      <Label x={NX(25)} y={440} center size={48} weight={900} color={RED} start={t(3, 0.85)}>too big</Label>
    </>
  );
};

// ---------- solution 1: count each sum ----------
const ROW = [140, 260, 380, 500];
const TX = (i: number) => 340 + i * 116;
const Row: React.FC<{ r: number; label: string; start: number }> = ({ r, label, start }) => (
  <Label x={100} y={ROW[r] + 8} size={52} weight={900} color={VIO} start={start}>{label}</Label>
);
const Count: React.FC<{ r: number; n: string; start: number; x?: number }> = ({ r, n, start, x = 1560 }) => (
  <Chip x={x} y={ROW[r] - 2} start={start} color={OK} size={56}>{n}</Chip>
);
const List: SceneComponent = ({ scene }) => {
  const t = (i: number, k: number) => at(scene, i, k);
  const L5 = t(5, 0), L6 = t(6, 0), L7 = t(7, 0);
  const end = lineEnd(scene, 7);
  const r1 = ['1', '10', '100'];
  const r4 = ['4', '13', '22', '31', '40'];
  const r9 = ['9', '18', '27', '36', '45', '54', '63', '72', '81', '90'];
  const r16 = ['79', '88', '97'];
  return (
    <>
      <Row r={0} label="sum 1" start={t(0, 0.05)} />
      {r1.map((s, i) => <Tile key={s} x={TX(i)} y={ROW[0]} text={s} w={s.length > 2 ? 140 : 104} start={t(0, 0.25 + i * 0.17)} />)}
      <Count r={0} n="3" start={t(0, 0.88)} />
      <Row r={1} label="sum 4" start={t(1, 0.05)} />
      {r4.map((s, i) => <Tile key={s} x={TX(i)} y={ROW[1]} text={s} start={t(1, 0.18 + i * 0.12)} />)}
      <Count r={1} n="5" start={t(1, 0.9)} />
      <Row r={2} label="sum 9" start={t(2, 0.05)} />
      {r9.map((s, i) => {
        const st = i < 3 ? t(2, 0.2 + i * 0.15) : i === 9 ? t(2, 0.82) : t(3, 0.12 + (i - 3) * 0.07);
        return <Tile key={s} x={TX(i)} y={ROW[2]} text={s} start={st} />;
      })}
      <Chip x={TX(0)} y={640} start={t(3, 0.35)} end={t(4, 0)} color={VIO} soft size={52}>tens digit: 0 to 9</Chip>
      <Count r={2} n="10" start={t(3, 0.92)} x={1540} />
      <Row r={3} label="sum 16" start={t(4, 0.05)} />
      <EqSplit x={100} y={650} size={64} parts={[[T`9 + 7 = 16`, t(4, 0.12)]]} end={L6} />
      {range10.map((d) => (
        <Tile key={d} x={560 + d * 100} y={654} w={86} h={76} size={52} text={String(d)} start={t(4, 0.3)} end={L6} color={d < 7 ? GREY : OK} cross={d < 7 ? t(4, 0.62 + d * 0.025) : INF} />
      ))}
      {r16.map((s, i) => <Tile key={s} x={TX(i)} y={ROW[3]} text={s} start={t(5, 0.2 + i * 0.18)} />)}
      <Count r={3} n="3" start={t(5, 0.88)} />
      <EqSplit x={100} y={670} size={72} parts={[[T`3 + 5 + 10 + 3 =\ ?`, L6 + 4]]} end={t(7, 0.35)} />
      <EqSplit x={100} y={670} size={72} parts={[[T`3 + 5 + 10 + 3 =`, t(7, 0.35)], [T`21`, t(7, 0.45)]]} lastColor={OK} />
      <Badge x={1560} y={740} value="21" sub="C" start={end} />
      <Confetti x={1560} y={740} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};
const range10 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

// ---------- solution 2: the grid ----------
const CELL = 70, GX = 120, GY = 135;
const PX = 940;
const TINT = [VIO, GRN, AMB];
type HL = { cell?: [number, number]; s: number; at: number; end?: number; color: string; a?: number };
const Grid: React.FC<{ tintAt?: number; hl?: HL[]; arrow?: number; arrowEnd?: number }> = ({ tintAt = INF, hl = [], arrow = INF, arrowEnd = INF }) => {
  const f = useCurrentFrame();
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      const s = r + c;
      const x = GX + c * CELL, y = GY + r * CELL;
      let fill = '#fff', fo = 1;
      if (f >= tintAt) { fill = TINT[s % 3]; fo = 0.16 * ease(f, tintAt, 14) + 0; }
      cells.push(
        <g key={`${r}-${c}`}>
          <rect x={x} y={y} width={CELL} height={CELL} fill="#fff" stroke="#cfd5e3" strokeWidth={2} />
          {fo < 1 && <rect x={x} y={y} width={CELL} height={CELL} fill={fill} fillOpacity={fo} />}
          {hl.filter((h) => (h.cell ? h.cell[0] === r && h.cell[1] === c : h.s === s) && f >= h.at).map((h, i) => (
            <rect key={i} x={x} y={y} width={CELL} height={CELL} fill={h.color} fillOpacity={(h.a ?? 0.5) * ease(f, h.at, 10) * (1 - ease(f, (h.end ?? INF) - 8, 8))} stroke={h.color} strokeWidth={3} />
          ))}
          <text x={x + CELL / 2} y={y + CELL / 2 + 2} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={C.ink} fontFamily={NUNITO}>{r * 10 + c}</text>
        </g>,
      );
    }
  }
  const a = ease(f, arrow, 14), ao = a * (1 - ease(f, arrowEnd - 8, 8));
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
      <defs><marker id="ah" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill={C.ink} /></marker></defs>
      {cells}
      <rect x={GX} y={GY} width={CELL * 10} height={CELL * 10} fill="none" stroke={C.ink} strokeWidth={5} />
      {f >= arrow && f < arrowEnd && <line x1={GX + 3.5 * CELL - 14} y1={GY + 1.5 * CELL + 14} x2={GX + 3.5 * CELL - 14 - (CELL - 28) * a} y2={GY + 1.5 * CELL + 14 + (CELL - 28) * a} stroke={C.ink} strokeWidth={6} markerEnd="url(#ah)" opacity={ao} />}
    </svg>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const t = (i: number, k: number) => at(scene, i, k);
  const L6 = t(6, 0), L7 = t(7, 0);
  const hl: HL[] = [
    { s: 4, at: t(1, 0.1), end: t(2, 0.2), color: AMB, a: 0.55, cell: [1, 3] },
    { s: 4, at: t(1, 0.1), end: t(2, 0.2), color: AMB, a: 0.55, cell: [2, 2] },
    { s: 4, at: t(2, 0.35), end: t(3, 0.2), color: AMB, a: 0.55 },
    { s: 1, at: t(3, 0.3), color: GRN },
    { s: 4, at: t(3, 0.5), color: VIO },
    { s: 9, at: t(3, 0.75), color: BLU },
    { s: 16, at: t(4, 0.4), color: RED, a: 0.5 },
  ];
  return (
    <>
      <Grid tintAt={t(2, 0.25)} hl={hl} arrow={t(1, 0.3)} arrowEnd={t(3, 0)} />
      <Win from={t(0, 0.5)} to={t(1, 0)}>
        <Chip x={PX} y={160} start={t(0, 0.5)} color={VIO} soft size={52}>rows: tens digit</Chip>
        <Chip x={PX} y={270} start={t(0, 0.75)} color={GRN} soft size={52}>columns: ones digit</Chip>
      </Win>
      <Win from={t(1, 0.1)} to={t(3, 0)}>
        <Chip x={PX} y={160} start={t(1, 0.3)} color={VIO} size={52}>tens + 1</Chip>
        <Chip x={PX} y={270} start={t(1, 0.6)} color={GRN} size={52}>ones − 1</Chip>
        <Chip x={PX} y={380} start={t(2, 0.12)} color={AMB} soft size={52}>same digit sum</Chip>
      </Win>
      <Chip x={PX} y={140} start={t(3, 0.3)} color={GRN} soft size={52}>sum 1: 2 boxes</Chip>
      <Chip x={PX} y={235} start={t(3, 0.5)} color={VIO} soft size={52}>sum 4: 5 boxes</Chip>
      <Chip x={PX} y={330} start={t(3, 0.78)} color={BLU} soft size={52}>sum 9: 10 boxes</Chip>
      <Chip x={PX} y={425} start={t(4, 0.45)} color={RED} soft size={52}>sum 16: 3 boxes</Chip>
      <EqSplit x={PX} y={530} size={64} parts={[[T`2 + 5 + 10 + 3 =`, t(5, 0.12)], [T`20`, t(5, 0.62)]]} end={L7} />
      <Tile x={PX} y={630} w={170} h={90} size={56} text="100" start={t(6, 0.1)} end={L7} color={VIO} />
      <Chip x={PX + 200} y={633} start={t(6, 0.2)} end={L7} color={VIO} soft size={48}>digit sum 1</Chip>
      <EqSplit x={PX} y={745} size={64} parts={[[T`20 + 1 =`, t(6, 0.4)], [T`21`, t(6, 0.65)]]} end={L7} lastColor={OK} />
      <Chip x={PX} y={680} start={t(7, 0.45)} color={VIO} soft size={52}>lots of sums? use the grid</Chip>
    </>
  );
};

// ---------- traps ----------
const TC: React.FC<{ y: number; start: number; letter: string; num: string; children: React.ReactNode }> = ({ y, start, letter, num, children }) => (
  <>
    <Card x={160} y={y} w={1100} h={96} start={start} color={RED} />
    <Label x={188} y={y + 12} size={60} weight={900} start={start}><span style={{ opacity: 0.5, fontSize: 46, marginRight: 10 }}>{letter}</span>{num}</Label>
    <Label x={400} y={y + 20} size={48} weight={800} color={RED} start={start + 6}>{children}</Label>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const t = (i: number, k: number) => at(scene, i, k);
  const w = (i: number) => ({ from: t(i, 0), to: i === 5 ? INF : t(i + 1, 0) });
  const R = 1320;
  return (
    <>
      {[['1', '3'], ['4', '5'], ['9', '10'], ['16', '3']].map(([s, n], i) => (
        <span key={s}>
          <Tile x={160 + i * 270} y={140} w={150} h={100} size={64} text={n} start={t(0, 0.04 + i * 0.03)} end={i === 3 ? t(1, 0) : INF} color={i === 3 ? RED : VIO} cross={i === 3 ? t(0, 0.5) : INF} />
          {i === 3 && <Tile x={160 + i * 270} y={140} w={150} h={100} size={64} text={n} start={t(1, 0)} color={VIO} />}
          <Label x={160 + i * 270} y={252} size={48} color={GREY} start={t(0, 0.1 + i * 0.03)}>sum {s}</Label>
        </span>
      ))}
      <TC y={360} start={t(0, 0.1)} letter="A" num="18">leaves out 79, 88, 97</TC>
      <TC y={470} start={t(1, 0.05)} letter="B" num="20">leaves out 100</TC>
      <TC y={580} start={t(2, 0.1)} letter="D" num="22">counts 0 too</TC>
      <TC y={690} start={t(4, 0.05)} letter="E" num="24">counts sum 16 twice</TC>
      <Win {...w(0)}>
        {['79', '88', '97'].map((s, i) => <Tile key={s} x={R + i * 160} y={180} w={140} text={s} start={t(0, 0.2 + i * 0.1)} color={RED} cross={t(0, 0.55 + i * 0.05)} />)}
      </Win>
      <Win {...w(1)}>
        <Tile x={R} y={180} w={170} text="100" start={t(1, 0.1)} color={VIO} />
        <EqSplit x={R} y={300} size={64} parts={[[T`1 + 0 + 0 = 1`, t(1, 0.6)]]} />
      </Win>
      <Win {...w(2)}>
        <Tile x={R} y={180} w={140} text="0" start={t(2, 0.5)} color={RED} />
        <Label x={R + 170} y={190} size={48} color={RED} start={t(2, 0.6)}>sum 0</Label>
      </Win>
      <Win {...w(3)}>
        <Tile x={R} y={180} w={140} text="0" start={0} color={RED} cross={t(3, 0.55)} />
        <EqSplit x={R} y={300} size={64} parts={[[T`0 = 0^2`, t(3, 0.1)]]} />
        <Chip x={R} y={420} start={t(3, 0.6)} color={RED} soft size={52}>starts at 1</Chip>
      </Win>
      <Win {...w(4)}>
        {['79', '88', '97'].map((s, i) => <Tile key={s} x={R + i * 160} y={180} w={140} text={s} start={t(4, 0.35 + i * 0.07)} color={OK} />)}
        {['79', '88', '97'].map((s, i) => <Tile key={s} x={R + i * 160} y={300} w={140} text={s} start={t(4, 0.65 + i * 0.07)} color={RED} />)}
        <Chip x={R} y={420} start={t(4, 0.8)} color={RED} soft size={52}>counted twice</Chip>
      </Win>
      <Win {...w(5)}>
        <Tile x={R} y={180} w={140} text="79" start={t(5, 0.15)} color={OK} />
        <Tile x={R + 180} y={180} w={140} text="97" start={t(5, 0.3)} color={OK} />
        <Chip x={R} y={300} start={t(5, 0.6)} color={OK} soft size={52}>listed once</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard variant start={0} />
    <Chip x={200} y={370} start={at(scene, 0, 0.1)} color={GRN} size={64}>Your turn!</Chip>
    <Chip x={200} y={510} start={at(scene, 0, 0.7)} color={VIO} soft size={56}>sum: 5, 10, 15 ...?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard variant start={0} />
    <Chip x={200} y={370} start={0} color={GRN} size={64}>Your turn!</Chip>
    <Countdown scene={scene} seconds={5} x={1400} y={590} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const t = (i: number, k: number) => at(scene, i, k);
  const end = lineEnd(scene, 5);
  const R = [370, 470, 570];
  const rows: [string, string[], string][] = [
    ['sum 5', ['5', '14', '23', '32', '41', '50'], '6'],
    ['sum 10', ['19', '28', '37', '46', '55', '64', '73', '82', '91'], '9'],
    ['sum 15', ['69', '78', '87', '96'], '4'],
  ];
  return (
    <>
      <Bar x1={NX(1)} x2={NX(18)} y={235} color={VIO} start={0} />
      <Label x={NX(1)} y={265} center size={52} weight={900} color={VIO} start={0}>1</Label>
      <Label x={NX(18)} y={265} center size={52} weight={900} color={VIO} start={0}>18</Label>
      {[5, 10, 15].map((v, i) => (
        <Tile key={v} x={NX(v) - 45} y={150} w={90} h={70} size={50} text={String(v)} start={t(0, 0.45 + i * 0.15)} color={GRN} soft={false} />
      ))}
      {rows.map(([lab, tiles, n], r) => (
        <span key={lab}>
          <Label x={100} y={R[r] + 8} size={52} weight={900} color={VIO} start={t(r + 1, 0.05)}>{lab}</Label>
          {tiles.map((s, i) => <Tile key={s} x={TX(i) + 60} y={R[r]} text={s} start={t(r + 1, 0.2 + i * (0.6 / tiles.length))} />)}
          <Chip x={TX(tiles.length - 1) + 60 + 140} y={R[r] - 2} start={t(r + 1, 0.9)} color={OK} size={56}>{n}</Chip>
        </span>
      ))}
      <Tile x={1100} y={R[2]} w={150} text="100" start={t(4, 0.1)} end={t(5, 0)} color={RED} cross={t(4, 0.3)} />
      <Chip x={1280} y={R[2] + 2} start={t(4, 0.35)} end={t(5, 0)} color={RED} soft size={48}>sum 1: out</Chip>
      <EqSplit x={100} y={690} size={72} parts={[[T`6 + 9 + 4 =\ ?`, t(4, 0.5)]]} end={t(5, 0.1)} />
      <EqSplit x={100} y={690} size={72} parts={[[T`6 + 9 + 4 =`, t(5, 0.1)], [T`19`, t(5, 0.2)]]} lastColor={OK} />
      <Badge x={1600} y={740} value="19" sub="numbers" start={end} subSize={44} />
      <Confetti x={1600} y={740} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, k: number) => at(scene, i, k);
  return (
    <>
      {[['1', '3'], ['4', '5'], ['9', '10'], ['16', '3']].map(([s, n], i) => (
        <Chip key={s} x={150 + i * 410} y={240} start={t(0, 0.25 + i * 0.15)} color={i % 2 ? GRN : VIO} soft size={52}>sum {s}: {n}</Chip>
      ))}
      <Tile x={450} y={520} w={170} h={100} size={64} text="0" start={t(1, 0.45)} color={RED} cross={t(1, 0.62)} />
      <Chip x={650} y={525} start={t(1, 0.7)} color={RED} soft size={52}>out</Chip>
      <Tile x={1000} y={520} w={190} h={100} size={64} text="100" start={t(1, 0.8)} color={OK} soft={false} />
      <Chip x={1220} y={525} start={t(1, 0.88)} color={OK} soft size={52}>in</Chip>
      <SignOff start={t(2, 0.1)} text="Happy digit hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sums': Sums,
  'sol1-list': List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): digit cards 3 + 5, an arrow, an empty square tile. No sum, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Ones', <span key="u" style={{ color: RED }}>Fit?</span>]}>
    <svg width={640} height={640} viewBox="0 0 640 640">
      {[40, 380].map((x, i) => (
        <g key={i}>
          <rect x={x} y={40} width={220} height={260} rx={30} fill="#fff" stroke={VIO} strokeWidth={10} />
          <text x={x + 110} y={170} textAnchor="middle" dominantBaseline="central" fontSize={190} fontWeight={900} fill={VIO} fontFamily={NUNITO}>{i ? 5 : 3}</text>
        </g>
      ))}
      <text x={320} y={170} textAnchor="middle" dominantBaseline="central" fontSize={120} fontWeight={900} fill={C.ink} fontFamily={NUNITO}>+</text>
      <path d="M320 330 L320 410 M280 380 L320 420 L360 380" stroke={GREY} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x={190} y={440} width={260} height={180} rx={30} fill={GRN} fillOpacity={0.18} stroke={GRN} strokeWidth={10} />
      <text x={320} y={532} textAnchor="middle" dominantBaseline="central" fontSize={130} fontWeight={900} fill={GRN} fontFamily={NUNITO}>?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
