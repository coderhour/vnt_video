import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-median-after-adding';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const MID = C.violet; // median / middle seat
const NEW = '#f59e0b'; // the new numbers
const GRY = '#64748b'; // front numbers we push up
const TOP = C.primary; // back three / largest
const OK = C.green; // the answer
const RED = C.red; // traps
const MUTED = C.muted;
const INK = C.ink;
const EMPTY = '#cfd5e2';

const cv = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const ordOf = (i: number) => (i === 0 ? '1st' : i === 1 ? '2nd' : i === 2 ? '3rd' : `${i + 1}th`);

// ---------- seat geometry ----------
const ROW_Y = 340;
const ROW_H = 150;
const xA = (i: number) => 293 + i * 194; // 7 seats, width 170
const xB = (i: number) => 213 + i * 168; // 9 seats, width 150
const WA = 170;
const WB = 150;

type Cd = { x: number; w: number; v?: string; c?: string; soft?: boolean; o?: number; at?: number; tag?: string; tagBump?: number };

const SeatCards: React.FC<{ cards: (Cd | undefined)[]; y?: number; h?: number; fs?: number; tagSize?: number; tf?: string; o?: number }> = ({ cards, y = ROW_Y, h = ROW_H, fs = 72, tagSize = 32, tf, o = 1 }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  return (
    <g opacity={o} transform={tf}>
      {cards.map((cd, i) => {
        if (!cd || (cd.o ?? 1) <= 0.01) return null;
        const when = cd.at ?? -999;
        const filled = cd.v !== undefined && f >= when;
        const bump = filled ? Math.sin(Math.PI * cv((f - when) / 10, 0, 1)) : 0;
        const c = cd.c ?? EMPTY;
        const cx = cd.x + cd.w / 2;
        const cy = y + h / 2;
        const bg = filled ? (cd.soft ? `${c}2e` : c) : C.card;
        const fg = filled ? (cd.soft ? c : '#fff') : MUTED;
        const txt = filled ? cd.v! : '?';
        const size = txt.length > 2 ? fs * 0.78 : fs;
        const tb = cd.tagBump ?? -999;
        const tp = Math.sin(Math.PI * cv((f - tb) / 26, 0, 1));
        return (
          <g key={i} opacity={cd.o ?? 1}>
            <g transform={`translate(${cx} ${cy}) scale(${1 + 0.14 * bump}) translate(${-cx} ${-cy})`}>
              <rect x={cd.x} y={y} width={cd.w} height={h} rx={24} fill={bg} stroke={c} strokeWidth={6} />
              <text x={cx} y={cy + 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={fg}>
                {txt}
              </text>
            </g>
            {cd.tag && (
              <text x={cx} y={y - 14} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={tagSize * (1 + 0.22 * tp)} fill={tp > 0.05 ? MID : MUTED}>
                {cd.tag}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
};

/** Seat-number plates under the row (layout A = 7 seats, B = 9 seats). */
const Plates: React.FC<{ lay: 'A' | 'B'; o: number; n?: number }> = ({ lay, o, n }) => {
  if (o <= 0.01) return null;
  const cnt = n ?? (lay === 'A' ? 7 : 9);
  const w = lay === 'A' ? WA : WB;
  return (
    <g opacity={o}>
      {range(cnt).map((i) => {
        const x = lay === 'A' ? xA(i) : xB(i);
        return (
          <g key={i}>
            <rect x={x + 6} y={ROW_Y + ROW_H + 16} width={w - 12} height={52} rx={14} fill={C.card} stroke={C.line} strokeWidth={3} />
            <text x={x + w / 2} y={ROW_Y + ROW_H + 43} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={800} fontSize={36} fill={MUTED}>
              seat {i + 1}
            </text>
          </g>
        );
      })}
    </g>
  );
};

/** Violet ▼ + "middle" label over a seat. */
const Mid: React.FC<{ cx: number; o?: number }> = ({ cx, o = 1 }) =>
  o <= 0.01 ? null : (
    <g opacity={o}>
      <path d={`M ${cx - 30} ${ROW_Y - 112} L ${cx + 30} ${ROW_Y - 112} L ${cx} ${ROW_Y - 70} Z`} fill={MID} />
      <text x={cx} y={ROW_Y - 140} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={42} fill={MID}>
        middle
      </text>
    </g>
  );

const Brk: React.FC<{ x1: number; x2: number; y: number; dir?: 1 | -1; color: string; o?: number; w?: number }> = ({ x1, x2, y, dir = 1, color, o = 1, w = 8 }) =>
  o <= 0 ? null : <path d={`M ${x1} ${y + 16 * dir} L ${x1} ${y} L ${x2} ${y} L ${x2} ${y + 16 * dir}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

const ArrV: React.FC<{ x: number; y: number; len?: number; up: boolean; color: string; o?: number; w?: number }> = ({ x, y, len = 46, up, color, o = 1, w = 9 }) => {
  if (o <= 0) return null;
  const y0 = up ? y + len : y;
  const y1 = up ? y : y + len;
  const h = 18;
  const hy = up ? y1 + h : y1 - h;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={x} y1={y0} x2={x} y2={y1} />
      <path d={`M ${x - 17} ${hy} L ${x} ${y1} L ${x + 17} ${hy}`} />
    </g>
  );
};

const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 24 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={RED} strokeWidth={s * 0.32} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const Dash: React.FC<{ x1: number; x2: number; y: number; color: string; o?: number }> = ({ x1, x2, y, color, o = 1 }) =>
  o <= 0 ? null : <line x1={x1} y1={y} x2={x1 + (x2 - x1) * o} y2={y} stroke={color} strokeWidth={6} strokeDasharray="16 12" strokeLinecap="round" />;

// ---------- HTML helpers ----------
const Chip: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; pad?: number; end?: number; cx?: boolean; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, color = INK, size = 50, pad = 30, end, cx = false, solid = false, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.01) return null;
  const inner = (
    <div style={{ background: solid ? color : C.card, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, opacity: o, transform: `translateY(${(1 - ease(f, start, 10)) * 24}px)` }}>
      {children}
    </div>
  );
  return cx ? <div style={{ position: 'absolute', left: x - 700, top: y, width: 1400, display: 'flex', justifyContent: 'center' }}>{inner}</div> : <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
};

const Note: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 46, color = INK, w = 1400, align = 'center', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      {children}
    </div>
  );
};

/** One maths row, fading in at `start` (and out at `end`); `strike` draws a red line through the whole row from that frame. */
const TX: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; end?: number; strike?: number; dim?: number }> = ({ x, y, start, tex, size = 58, color = INK, end, strike, dim }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) * (dim !== undefined ? fadeTo(f, dim, 0.35, 10) : 1);
  if (o <= 0.01) return null;
  const sp = strike !== undefined ? ease(f, strike, 14) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <Tex tex={tex} size={size} color={color} />
        {sp > 0 && <div style={{ position: 'absolute', left: -12, top: '50%', height: 9, width: `calc(${sp * 100}% + 24px)`, background: RED, borderRadius: 5, marginTop: -5 }} />}
      </div>
    </div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const TotalChip: React.FC<{ start: number; end?: number }> = ({ start, end }) => (
  <Chip x={1450} y={108} start={start} end={end} color={INK} size={46} pad={26}>
    total 84
  </Chip>
);

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Tick: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={12} layout="none">
    <Audio src={TICK} volume={0.2} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; start: number; value: string; r?: number }> = ({ x, y, start, value, r = 95 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0.01) return null;
  const sc = 1 + 0.12 * Math.sin(Math.PI * cv((f - start) / 14, 0, 1));
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 1.0, fontWeight: 900, opacity: p, transform: `scale(${p * sc})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {value}
    </div>
  );
};

// ---------- choice row + question card ----------
const CHOICES = ['14', '15', '16', '17', '18'];
type Mk = { i: number; from: number; to?: number; color: string; fill?: boolean };
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; marks?: Mk[] }> = ({ x, y, start, pulse, size = 56, marks = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {CHOICES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * cv((f - pulse(i)) / 26, 0, 1)) : 0;
        let ring = on > 0.05 ? `0 0 0 ${5 * on}px ${MID}` : '0 4px 14px rgba(30,40,80,0.07)';
        let bg: string = C.card;
        let fg: string = INK;
        for (const m of marks) {
          if (m.i !== i) continue;
          const p = ease(f, m.from, 8) * (m.to !== undefined ? fadeTo(f, m.to, 0, 8) : 1);
          if (p > 0.05) {
            ring = `0 0 0 ${7 * p}px ${m.color}`;
            if (m.fill) {
              bg = m.color;
              fg = '#fff';
            }
          }
        }
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: bg, color: fg, borderRadius: 18, padding: '4px 22px', display: 'flex', alignItems: 'center', boxShadow: ring, transform: `scale(${1 + 0.07 * on})`, fontSize: size, fontWeight: 900 }}>
            <span style={{ color: bg === C.card ? MUTED : '#fff', fontSize: size * 0.64, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const ColMark: React.FC<{ on: number; bg: string; children: React.ReactNode }> = ({ on, bg, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>;
};
const SOFT_INK = 'rgba(51,51,51,0.14)';
const SOFT_NEW = 'rgba(245,158,11,0.26)';
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: number[] }> = ({ x, y, w, size = 48, start = 0, m = [] }) => {
  const f = useCurrentFrame();
  const k = (i: number) => m[i] ?? -999;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.38, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      A list of <ColMark on={k(0)} bg={C.primarySoft}>seven positive whole numbers</ColMark> has <ColMark on={k(1)} bg={C.violetSoft}>median 10</ColMark> and <ColMark on={k(2)} bg={SOFT_INK}>mean 12</ColMark>. Two new numbers, <ColMark on={k(3)} bg={SOFT_NEW}>both equal to 3</ColMark>, are added to the list, and the <ColMark on={k(4)} bg={C.violetSoft}>new median is 9</ColMark>. What is the <ColMark on={k(5)} bg={C.primarySoft}>smallest possible value of the largest number in the original list</ColMark>?
    </div>
  );
};

/** Seven seats in layout A from a sparse spec list. */
type Sp = { v?: string; c?: string; at?: number; soft?: boolean; tag?: string; o?: number; tagBump?: number };
const rowA = (specs: (Sp | undefined)[]): Cd[] => range(7).map((i) => ({ x: xA(i), w: WA, ...(specs[i] ?? {}) }));

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const t3 = s(0, 0.3);
  const cards: Cd[] = [];
  for (let i = 0; i < 7; i++) {
    const p = ease(f, t3 + (6 - i) * 2, 24);
    let sp: Sp = {};
    if (i === 3) sp = { v: '10', c: MID };
    if (i === 2) sp = { v: '?', c: MID, soft: true, at: s(0, 0.8) };
    cards.push({ x: lerp(xA(i), xB(i + 2), p), w: lerp(WA, WB, p), ...sp });
  }
  for (let j = 0; j < 2; j++) {
    const pn = ease(f, t3 + (1 - j) * 4, 24);
    cards.push({ x: lerp(-200, xB(j), pn), w: WB, v: '3', c: NEW, at: -999, o: pn > 0 ? 1 : 0 });
  }
  const pm = ease(f, s(0, 0.55), 18);
  const mcx = lerp(xA(3) + WA / 2, xB(4) + WB / 2, pm);
  return (
    <>
      <Chip x={640} y={78} start={2} color={MID} size={52}>
        median 10
      </Chip>
      <Chip x={1040} y={78} start={8} color={INK} size={52}>
        mean 12
      </Chip>
      <Stage>
        <SeatCards cards={cards} />
        <Mid cx={mcx} o={ease(f, 6, 10)} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const p = ease(f, 0, 26);
  const cards = rowA([undefined, undefined, undefined, { v: '10', c: MID }]);
  const cy = lerp(415, 185, p);
  const sc = lerp(1, 0.55, p);
  return (
    <>
      <Stage>
        <SeatCards cards={cards} tf={`translate(960 ${cy}) scale(${sc}) translate(-960 -415)`} />
      </Stage>
      <QCard x={200} y={270} w={1520} size={48} start={4} m={[s(0, 0.2), s(0, 0.5), s(0, 0.8), s(1, 0.3), s(1, 0.8), s(2, 0.3)]} />
      <ChoiceRow x={560} y={650} start={(i) => 6 + i * 2} size={56} pulse={(i) => [s(3, 0.3), s(3, 0.5), s(3, 0.62), s(3, 0.76), s(3, 0.9)][i]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const cards = rowA([undefined, undefined, undefined, { v: '10', c: MID }]);
  return (
    <>
      <Chip x={420} y={170} start={s(0, 0.15)} color={MID} size={50}>
        old middle: 10
      </Chip>
      <Chip x={1010} y={170} start={s(0, 0.3)} color={MID} size={50}>
        new middle: 9
      </Chip>
      <Chip x={960} y={265} start={s(0, 0.55)} color={TOP} size={50} cx>
        old largest: as SMALL as possible
      </Chip>
      <Stage>
        <SeatCards cards={cards} y={400} h={140} fs={64} o={ease(f, 4, 10)} />
        <ArrV x={xA(6) + WA / 2} y={570} len={60} up={false} color={TOP} o={ease(f, s(0, 0.7), 10)} />
      </Stage>
      <ChoiceRow x={560} y={700} start={() => -30} size={44} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={170} w={1020} size={42} start={-30} m={[-30, -30, -30, -30, -30, -30]} />
    <ChoiceRow x={100} y={650} start={() => 4} size={50} />
    <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
  </>
);

// ---- Solution 1 ----
const Sol1Seats: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const t3 = s(2, 0.04);
  const q = ease(f, t3, 24);
  const cards: Cd[] = [];
  const fill10 = s(1, 0.8);
  const fill9 = s(2, 0.88);
  const row = ease(f, 2, 10);
  for (let i = 0; i < 7; i++) {
    const p = ease(f, t3 + (6 - i) * 2, 24);
    const x = lerp(xA(i), xB(i + 2), p);
    const w = lerp(WA, WB, p);
    let sp: Sp = {};
    if (i === 3) sp = { v: '10', c: f >= s(2, 0.5) ? GRY : MID, at: fill10, soft: f >= s(2, 0.5) };
    if (i === 2) sp = { v: '9', c: MID, at: fill9 };
    cards.push({ x, w, ...sp, o: row, tag: `old ${ordOf(i)}`, tagBump: i === 2 ? s(4, 0.3) : undefined });
  }
  // tags only once the slide starts
  const tagO = ease(f, s(2, 0.2), 10);
  const withTags: Cd[] = cards.map((c) => ({ ...c, tag: tagO > 0.5 ? c.tag : undefined }));
  for (let j = 0; j < 2; j++) {
    const pn = ease(f, t3 + (1 - j) * 4, 24);
    withTags.push({ x: lerp(-200, xB(j), pn), w: WB, v: '3', c: NEW, at: -999, o: pn > 0 ? 1 : 0 });
  }
  const pm = ease(f, s(2, 0.55), 18);
  const mcx = lerp(xA(3) + WA / 2, xB(4) + WB / 2, pm);
  const mo = ease(f, s(1, 0.3), 10);
  const brk = ease(f, s(3, 0.55), 12);
  return (
    <>
      <Chip x={960} y={150} start={s(0, 0.05)} end={s(1, 0.1)} color={MID} size={46} pad={26} cx>
        Strategy 1: seats in order
      </Chip>
      <Stage>
        <SeatCards cards={withTags} />
        <Plates lay="A" o={ease(f, s(0, 0.6), 10) * (1 - q)} />
        <Plates lay="B" o={ease(f, s(0, 0.6), 10) * q} />
        <Mid cx={mcx} o={mo} />
        <Brk x1={xB(0) + 4} x2={xB(3) + WB - 4} y={606} dir={-1} color={NEW} o={brk} />
      </Stage>
      <Note x={xB(0) + 4 + (xB(3) + WB - xB(0)) / 2} y={622} start={s(3, 0.7)} size={44} color={NEW} w={900}>
        two 3s + two old numbers
      </Note>
      <Note x={960} y={720} start={s(4, 0.62)} size={58} color={MID} w={1000}>
        old 3rd = 9
      </Note>
    </>
  );
};

const front = (f: number, at9: number): (Sp | undefined)[] => [
  { v: '9', c: GRY, at: at9 },
  { v: '9', c: GRY, at: at9 },
  { v: '9', c: MID },
  { v: '10', c: MID },
];

const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const back = f >= s(1, 0.3) ? TOP : EMPTY;
  const cards = rowA([...front(f, s(2, 0.4)), { c: back }, { c: back }, { c: back }]);
  const ceil = ease(f, s(2, 0.2), 14);
  const up = ease(f, s(1, 0.45), 10);
  const bk = ease(f, s(1, 0.3), 12);
  const share = ease(f, s(3, 0.45), 12);
  return (
    <>
      <TotalChip start={s(0, 0.8)} />
      <Stage>
        <SeatCards cards={cards} />
        <Plates lay="A" o={1} />
        <ArrV x={xA(0) + WA / 2} y={ROW_Y - 100} len={44} up color={GRY} o={up} />
        <ArrV x={xA(1) + WA / 2} y={ROW_Y - 100} len={44} up color={GRY} o={up} />
        <Brk x1={xA(4) + 4} x2={xA(6) + WA - 4} y={ROW_Y - 40} dir={1} color={TOP} o={bk} />
        <Dash x1={xA(0) + 4} x2={xA(2) + WA - 4} y={ROW_Y - 28} color={GRY} o={ceil} />
      </Stage>
      <Note x={xA(0) + WA} y={ROW_Y - 170} start={s(1, 0.45)} size={42} color={GRY} w={500} weight={900}>
        front: make big
      </Note>
      <Note x={xA(5) + WA / 2} y={ROW_Y - 110} start={s(1, 0.3)} end={s(3, 0.4)} size={42} color={TOP} w={500} weight={900}>
        back: keep small
      </Note>
      <Note x={xA(5) + WA / 2} y={ROW_Y - 110} start={s(3, 0.45)} size={42} color={TOP} w={500} weight={900}>
        share 47
      </Note>
      <Note x={xA(2) + WA + 70} y={ROW_Y - 60} start={s(2, 0.25)} size={42} color={GRY} w={300} weight={900}>
        ≤ 9
      </Note>
      <TX x={560} y={620} start={s(0, 0.6)} end={s(2, 0.05)} tex="7 \times 12 = 84" size={66} />
      <TX x={560} y={620} start={s(2, 0.55)} tex="9 + 9 + 9 + 10 = 37" size={62} />
      <TX x={560} y={730} start={s(3, 0.55)} tex="84 - 37 = 47" size={62} />
      <div style={{ opacity: share }} />
    </>
  );
};

const Sol1Share: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const PAUSE_END = 0.725; // "sixteen" starts after the pause in line 4
  const t4 = s(3, 0.02);
  const q = ease(f, t4, 24);
  const reveal = s(3, PAUSE_END);
  const rv = ease(f, reveal, 10);
  const mk = (i: number, v: string, c: string, a: number): Sp => ({ v, c, at: a });
  const g = [mk(0, '9', GRY, -999), mk(1, '9', GRY, -999), mk(2, '9', MID, -999), mk(3, '10', MID, -999)];
  const back: Sp[] = [mk(4, '15', TOP, s(1, 0.5)), mk(5, '16', TOP, s(1, 0.6)), mk(6, '16', TOP, s(1, 0.7))];
  const specs: Sp[] = [...g, ...back];
  const cards: Cd[] = [];
  for (let i = 0; i < 7; i++) {
    const p = ease(f, t4 + (6 - i) * 2, 24);
    const sp = { ...specs[i] };
    if (i === 3 && f >= s(3, 0.3)) {
      sp.c = GRY;
      sp.soft = true;
    }
    if (i === 6 && rv > 0.5) sp.c = OK;
    if (i === 6 && rv <= 0.5 && f < s(1, 0.7)) delete sp.v;
    if (i >= 4 && f < specs[i].at!) sp.c = TOP;
    cards.push({ x: lerp(xA(i), xB(i + 2), p), w: lerp(WA, WB, p), ...sp });
  }
  for (let j = 0; j < 2; j++) {
    const pn = ease(f, t4 + (1 - j) * 4, 24);
    cards.push({ x: lerp(-200, xB(j), pn), w: WB, v: '3', c: NEW, at: -999, o: pn > 0 ? 1 : 0 });
  }
  const mcx = lerp(xA(3) + WA / 2, xB(4) + WB / 2, q);
  const fr = ease(f, s(0, 0.05), 12);
  const toRoman = s(2, 0.0);
  return (
    <>
      <Confetti x={1640} y={690} start={reveal} seed={11} />
      <Stage>
        <SeatCards cards={cards} />
        <Plates lay="A" o={1 - q} />
        <Plates lay="B" o={q} />
        <Mid cx={mcx} o={1} />
      </Stage>
      {/* line 1-2: the fraction */}
      <TX x={330} y={590} start={s(0, 0.5)} end={toRoman} tex="\dfrac{47}{3} = 15\dfrac{2}{3}" size={60} />
      <Note x={850} y={650} start={s(0, 0.12)} end={s(1, 0.05)} size={44} color={TOP} w={900} align="left">
        the biggest is at least the average
      </Note>
      <Chip x={1150} y={590} start={s(1, 0.32)} end={toRoman} color={TOP} size={50} pad={26}>
        round UP: 16
      </Chip>
      <TX x={1150} y={680} start={s(1, 0.85)} end={toRoman} tex="15 + 16 + 16 = 47" size={52} />
      {/* line 3: checks */}
      <div style={{ opacity: fr }} />
      <ChecksRow start1={s(2, 0.45)} start2={s(2, 0.85)} end={t4} />
      {/* line 4 */}
      <Win from={s(3, 0.3)} to={undefined}>
        <ChkLabel x={160} y={600}>
          seat 5 holds 9
        </ChkLabel>
      </Win>
      <Badge x={1640} y={690} start={reveal} value="16" />
      <ChoiceRow
        x={330}
        y={770}
        start={() => -30}
        size={40}
        marks={[{ i: 2, from: s(3, 0.9), color: OK, fill: true }]}
      />
      <Chime at={s(3, 0.95)} />
    </>
  );
};

const ChkLabel: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' }}>
    <svg width={54} height={54} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={C.primary} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    {children}
  </div>
);

const ChecksRow: React.FC<{ start1: number; start2: number; end: number }> = ({ start1, start2, end }) => {
  const f = useCurrentFrame();
  const o = fadeTo(f, end, 0, 10);
  if (o <= 0.01) return null;
  return (
    <div style={{ opacity: o }}>
      <div style={{ opacity: ease(f, start1, 12), transform: `translateY(${(1 - ease(f, start1, 12)) * 16}px)` }}>
        <ChkLabel x={330} y={595}>
          the middle is 10
        </ChkLabel>
      </div>
      <div style={{ opacity: ease(f, start2, 12), transform: `translateY(${(1 - ease(f, start2, 12)) * 16}px)` }}>
        <ChkLabel x={330} y={668}>
          the total is 84
        </ChkLabel>
      </div>
    </div>
  );
};

// ---- Solution 2: towers ----
const FLOOR = 730;
const BH = 30;
const TW = 140;
const TX0 = [1090, 1290, 1490];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const T10 = s(1, 0.5);
  const births: number[][] = [0, 1, 2].map((t) => range(10).map((k) => T10 + t * 5 + k * 1.2));
  const deals: { tw: number; at: number }[] = [{ tw: 0, at: s(3, 0.55) }, { tw: 1, at: s(4, 0.03) }, { tw: 2, at: s(4, 0.03) + 5 }];
  const rounds = [0.14, 0.24, 0.34, 0.44];
  rounds.forEach((r) => [0, 1, 2].forEach((t) => deals.push({ tw: t, at: s(4, r) + t * 5 })));
  deals.push({ tw: 0, at: s(5, 0.2) }, { tw: 1, at: s(5, 0.4) });
  deals.forEach((d) => births[d.tw].push(d.at));
  const dealt = deals.filter((d) => f >= d.at).length;
  const left = 17 - dealt;
  const roundNo = f >= s(3, 0.55) ? 1 + rounds.filter((r) => f >= s(4, r)).length : 0;
  const top16 = ease(f, s(5, 0.55), 12);
  const g10 = ease(f, s(1, 0.55), 14);
  const g15 = ease(f, s(4, 0.6), 14);
  const lcol = fadeTo(f, s(6, 0.0), 0, 10);
  return (
    <>
      <Chip x={960} y={150} start={s(0, 0.1)} end={s(1, 0.1)} color={TOP} size={46} pad={26} cx>
        Strategy 2: deal like cards
      </Chip>
      <Chip x={110} y={500} start={s(6, 0.3)} color={TOP} size={40} pad={26}>
        pick it when: you'd rather see it than divide
      </Chip>
      <Stage>
        {/* front strip */}
        <g opacity={ease(f, s(0, 0.5), 12) * lcol}>
          {[9, 9, 9, 10].map((v, i) => (
            <g key={i}>
              <rect x={110 + i * 108} y={300} width={96} height={100} rx={18} fill={i === 3 ? MID : GRY} />
              <text x={110 + i * 108 + 48} y={352} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={54} fill="#fff">
                {v}
              </text>
            </g>
          ))}
        </g>
        {/* gridlines */}
        <Dash x1={1060} x2={1660} y={FLOOR - 10 * BH} color={MUTED} o={g10} />
        <Dash x1={1060} x2={1660} y={FLOOR - 15 * BH} color={MUTED} o={g15} />
        <line x1={1060} y1={FLOOR} x2={1660} y2={FLOOR} stroke={EMPTY} strokeWidth={6} strokeLinecap="round" />
        {births.map((bs, t) => {
          const col = t < 2 && top16 > 0.5 ? OK : TOP;
          return (
            <g key={t}>
              {bs
                .slice()
                .sort((a, b) => a - b)
                .map((b, k) => {
                  if (f < b) return null;
                  const p = ease(f, b, 9);
                  return <rect key={k} x={TX0[t]} y={FLOOR - (k + 1) * BH - (1 - p) * 70 + 2} width={TW} height={BH - 4} rx={6} fill={col} stroke="#fff" strokeWidth={2} opacity={p} />;
                })}
            </g>
          );
        })}
        {[0, 1, 2].map((t) => (
          <text key={t} x={TX0[t] + TW / 2} y={FLOOR + 48} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={38} fill={MUTED} opacity={ease(f, s(0, 0.6), 10)}>
            seat {t + 5}
          </text>
        ))}
        <ArrV x={TX0[0] + TW / 2} y={FLOOR - 10 * BH - 120} len={70} up={false} color={GRY} o={ease(f, s(3, 0.35), 10) * fadeTo(f, s(4, 0.0), 0, 10)} />
        {[0, 1].map((t) => (
          <text key={t} x={TX0[t] + TW / 2} y={FLOOR - 16 * BH - 26} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={OK} opacity={top16}>
            16
          </text>
        ))}
      </Stage>
      <Note x={1665} y={FLOOR - 10 * BH - 76} start={s(1, 0.55)} size={40} color={MUTED} w={200} align="left">
        ≥ 10
      </Note>
      <Note x={1665} y={FLOOR - 15 * BH - 76} start={s(4, 0.6)} size={40} color={MUTED} w={200} align="left">
        15
      </Note>
      <Note x={TX0[0] + 270} y={FLOOR - 10 * BH - 190} start={s(3, 0.35)} end={s(4, 0.0)} size={42} color={GRY} w={500}>
        shortest first
      </Note>
      <div style={{ opacity: lcol }}>
        <Note x={450 + 110} y={305} start={s(2, 0.2)} size={58} color={INK} w={500} align="left" weight={900}>
          = 37
        </Note>
        <TX x={110} y={420} start={s(1, 0.7)} end={s(4, 0.45)} tex="10 + 10 + 10 = 30" size={58} />
        <TX x={110} y={510} start={s(2, 0.4)} end={s(4, 0.45)} tex="37 + 30 = 67" size={58} />
        <TX x={110} y={600} start={s(2, 0.65)} end={s(4, 0.45)} tex="84 - 67 = 17" size={58} />
        <TX x={110} y={420} start={s(4, 0.62)} tex="37 + 15 + 15 + 15 = 82" size={58} />
        <Chip x={110} y={520} start={s(4, 0.86)} color={RED} size={50} pad={26}>
          84 − 82 = 2 short
        </Chip>
        <Chip x={110} y={690} start={s(2, 0.88)} color={TOP} size={48} pad={26}>
          {left} blocks left
        </Chip>
        <Chip x={110} y={610} start={s(4, 0.03)} color={MUTED} size={44} pad={24} end={s(5, 0.0)}>
          round {Math.max(1, roundNo)}
        </Chip>
      </div>
      {rounds.map((r) => (
        <Tick key={r} at={s(4, r)} />
      ))}
    </>
  );
};

// ---- Traps ----
const MiniRow: React.FC<{ vals: (string | undefined)[]; cols: (string | undefined)[]; start: (i: number) => number; y: number; x?: number }> = ({ vals, cols, start, y, x = 330 }) => {
  const cards = range(7).map((i) => ({ x: x + i * 134, w: 120, v: vals[i], c: cols[i], at: start(i) }));
  return <SeatCards cards={cards} y={y} h={100} fs={54} />;
};

const TrapCard: React.FC<{ from: number; to?: number; letter: string; val: string; children: React.ReactNode }> = ({ from, to, letter, val, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 160, top: 150, width: 1600, height: 660, background: C.card, border: `6px solid ${RED}`, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <div style={{ position: 'absolute', left: 200, top: 168, display: 'flex', alignItems: 'center', gap: 22, fontSize: 80, fontWeight: 900, color: RED }}>
        <span style={{ background: RED, color: '#fff', borderRadius: 18, padding: '0 26px' }}>{letter}</span>
        <span>{val}</span>
        <svg width={64} height={64} viewBox="-32 -32 64 64">
          <XS x={0} y={0} s={24} />
        </svg>
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const aS = s(2, 0);
  const dS = s(5, 0);
  const eS = s(8, 0);
  return (
    <>
      <TrapCard from={-30} to={aS} letter="B" val="15">
        <TX x={230} y={290} start={s(0, 0.45)} tex="15\dfrac{2}{3} \to 15" size={64} />
        <Note x={760} y={318} start={s(0, 0.7)} size={46} color={RED} w={700} align="left">
          rounded DOWN
        </Note>
        <TX x={230} y={480} start={s(1, 0.4)} tex="37 + 15 + 15 + 15 = 82" size={62} />
        <TX x={230} y={590} start={s(1, 0.68)} tex="82 < 84" size={62} />
        <Chip x={720} y={594} start={s(1, 0.82)} color={RED} size={50} pad={26}>
          2 short
        </Chip>
      </TrapCard>
      <TrapCard from={aS} to={dS} letter="A" val="14">
        <Note x={230} y={290} start={s(2, 0.45)} size={48} color={RED} w={1400} align="left">
          took the two 3s out of 84
        </Note>
        <TX x={230} y={380} start={s(3, 0.2)} tex="84 - 37 - 6 = 41" size={62} strike={s(4, 0.1)} />
        <TX x={230} y={490} start={s(3, 0.55)} tex="\dfrac{41}{3} = 13\dfrac{2}{3} \to 14" size={66} strike={s(4, 0.1)} />
        <Note x={230} y={650} start={s(4, 0.45)} size={48} color={RED} w={1400} align="left">
          the 3s came later, not in 84
        </Note>
      </TrapCard>
      <TrapCard from={dS} to={eS} letter="D" val="17">
        <Stage>
          <MiniRow
            y={290}
            vals={[
              f >= s(7, 0.2) ? '9' : '8',
              f >= s(7, 0.2) ? '9' : '8',
              f >= s(5, 0.6) ? '9' : undefined,
              f >= s(6, 0.1) ? '10' : undefined,
              undefined,
              undefined,
              undefined,
            ]}
            cols={[f >= s(7, 0.2) ? GRY : RED, f >= s(7, 0.2) ? GRY : RED, f >= s(7, 0.2) ? GRY : MID, MID]}
            start={(i) => [s(5, 0.55), s(5, 0.65), s(5, 0.4), s(6, 0.1)][i] ?? -999}
          />
        </Stage>
        <Note x={230} y={405} start={s(5, 0.3)} end={s(6, 0.0)} size={44} color={RED} w={1000} align="left">
          first two below 9
        </Note>
        <TX x={230} y={420} start={s(6, 0.25)} tex="8 + 8 + 9 + 10 = 35" size={56} dim={s(7, 0.15)} />
        <TX x={230} y={505} start={s(6, 0.5)} tex="84 - 35 = 49" size={56} dim={s(7, 0.15)} />
        <TX x={230} y={590} start={s(6, 0.72)} tex="\dfrac{49}{3} = 16\dfrac{1}{3} \to 17" size={62} dim={s(7, 0.15)} />
        <Win from={s(7, 0.3)}>
          <ChkLabel x={1040} y={440}>
            repeats are OK
          </ChkLabel>
        </Win>
      </TrapCard>
      <TrapCard from={eS} letter="E" val="18">
        <Stage>
          <MiniRow
            y={290}
            vals={[
              f >= s(9, 0.4) ? '7' : undefined,
              f >= s(9, 0.5) ? '8' : undefined,
              f >= s(9, 0.6) ? '9' : undefined,
              f >= s(9, 0.7) ? '10' : undefined,
              f >= s(10, 0.15) ? '15' : undefined,
              f >= s(10, 0.2) ? '16' : undefined,
              f >= s(10, 0.25) ? '17' : undefined,
            ]}
            cols={[GRY, GRY, GRY, GRY, TOP, TOP, TOP]}
            start={(i) => [s(9, 0.4), s(9, 0.5), s(9, 0.6), s(9, 0.7), s(10, 0.15), s(10, 0.2), s(10, 0.25)][i]}
          />
        </Stage>
        <Note x={230} y={405} start={s(8, 0.4)} end={s(9, 0.0)} size={44} color={RED} w={1000} align="left">
          all 7 different
        </Note>
        <TX x={230} y={420} start={s(9, 0.6)} end={s(10, 0.0)} tex="7 + 8 + 9 + 10 = 34" size={56} />
        <TX x={230} y={505} start={s(9, 0.78)} end={s(10, 0.0)} tex="84 - 34 = 50" size={56} />
        <Chip x={880} y={510} start={s(9, 0.88)} end={s(10, 0.0)} color={TOP} size={44} pad={24}>
          back three ≥ 50
        </Chip>
        <TX x={230} y={440} start={s(10, 0.3)} tex="15 + 16 + 17 = 48 < 50" size={62} />
        <Chip x={230} y={550} start={s(10, 0.62)} color={RED} size={52} pad={28}>
          so you need 18
        </Chip>
        <Chip x={230} y={660} start={s(10, 0.82)} color={RED} size={46} pad={28}>
          ✗ nothing says different
        </Chip>
      </TrapCard>
    </>
  );
};

// ---- Variant ----
const VCard: React.FC<{ x: number; y: number; w: number; size?: number; s1: number; s2: number; s3: number; m3?: number }> = ({ x, y, w, size = 50, s1, s2, s3, m3 = -999 }) => {
  const f = useCurrentFrame();
  const sp = (a: number): React.CSSProperties => ({ opacity: ease(f, a, 12) });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.38, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <span style={sp(s1)}>
        Seven positive whole numbers have <span style={{ color: MID, fontWeight: 800 }}>median 8</span> and <span style={{ fontWeight: 800 }}>mean 11</span>.{' '}
      </span>
      <span style={sp(s2)}>
        Two new numbers, <span style={{ color: NEW, fontWeight: 800 }}>both 25</span>, join the list. The <span style={{ color: MID, fontWeight: 800 }}>new median is 9</span>.{' '}
      </span>
      <span style={sp(s3)}>
        What is the <ColMark on={m3} bg={C.primarySoft}>smallest possible value of the largest number in the original list</ColMark>?
      </span>
    </div>
  );
};

const VSEAT = { y: 590, h: 110, fs: 56, sc: 0.8 };

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const cards = rowA([undefined, undefined, undefined, { v: '8', c: MID }]);
  const tf = `translate(960 ${VSEAT.y + 75}) scale(${VSEAT.sc}) translate(-960 -${ROW_Y + 75})`;
  const n25 = (j: number): Cd => ({ x: 1530 + j * 180, w: 150, v: '25', c: NEW, at: -999, o: ease(f, s(1, 0.25 + j * 0.1), 10) });
  return (
    <>
      <VCard x={200} y={150} w={1520} s1={4} s2={s(1, 0.05)} s3={s(2, 0.0)} m3={s(2, 0.3)} />
      <Stage>
        <SeatCards cards={cards} y={ROW_Y} h={ROW_H} o={ease(f, s(0, 0.5), 12)} tf={tf} />
        <SeatCards cards={[n25(0), n25(1)]} y={VSEAT.y + 10} h={110} fs={56} />
      </Stage>
      <Chip x={1180} y={760} start={s(1, 0.8)} color={MID} size={46} pad={26}>
        new median 9
      </Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={100} y={170} w={1020} size={44} s1={-30} s2={-30} s3={-30} />
    <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const PAUSE_END = 0.642;
  const reveal = s(3, PAUSE_END);
  const rv = ease(f, reveal, 10);
  const t1 = s(0, 0.02);
  // layout progress: 0 = 7 seats (A), 1 = 9 seats (B); back to A at line 3
  const pf = (i: number) => ease(f, t1 + (6 - i) * 2, 22) * (1 - ease(f, s(2, 0.0) + (i % 3) * 2, 20));
  const cards: Cd[] = [];
  for (let i = 0; i < 7; i++) {
    const p = pf(i);
    let sp: Sp = {};
    if (i === 3) sp = { v: '8', c: f >= s(2, 0.2) ? GRY : MID, at: -999 };
    if (i === 4) sp = { v: '9', c: MID, at: s(0, 0.3) };
    if (i < 3 && f >= s(2, 0.3)) sp = { v: '8', c: GRY, at: s(2, 0.3) + i * 3 };
    if (i === 3 && f >= s(2, 0.2)) sp = { v: '8', c: GRY, at: -999 };
    if (i === 3 && f < s(2, 0.2)) sp = { v: '8', c: MID, at: -999 };
    if (i >= 5 && f >= reveal) sp = { v: '18', c: OK, at: reveal + (i - 5) * 4 };
    if (i >= 5 && f < reveal && f >= s(2, 0.0)) sp = { c: TOP };
    const tagN = f >= s(1, 0.05) && f < s(2, 0.0) && i <= 4 ? `old ${ordOf(i)}` : undefined;
    cards.push({ x: lerp(xA(i), xB(i), p), w: lerp(WA, WB, p), ...sp, tag: tagN, tagBump: i === 4 ? s(1, 0.45) : undefined });
  }
  const inP = ease(f, t1, 24);
  const outP = 1 - ease(f, s(2, 0.0), 14);
  for (let j = 0; j < 2; j++) {
    const pn = ease(f, t1 + j * 4, 24);
    cards.push({ x: lerp(2000, xB(7 + j), pn), w: WB, v: '25', c: NEW, at: -999, o: pn > 0 ? outP : 0 });
  }
  void inP;
  const q = Math.max(...range(7).map(pf));
  const mcx = f < s(2, 0.0) ? lerp(xA(3) + WA / 2, xB(4) + WB / 2, ease(f, s(0, 0.15), 14)) : xA(3) + WA / 2;
  const lay7 = 1 - ease(f, s(2, 0.0), 12);
  return (
    <>
      <Confetti x={1640} y={720} start={reveal} seed={5} />
      <Stage>
        <SeatCards cards={cards} />
        <Plates lay="A" o={ease(f, 2, 10) * (1 - ease(f, t1, 12)) + ease(f, s(2, 0.3), 12) * 0} />
        <Plates lay="B" o={ease(f, t1 + 18, 10) * lay7} />
        <Plates lay="A" o={ease(f, s(2, 0.3), 12)} />
        <Mid cx={mcx} o={ease(f, s(0, 0.12), 10) * lay7 + 0} />
        <Dash x1={xA(0) + 4} x2={xA(3) + WA - 4} y={ROW_Y - 24} color={GRY} o={ease(f, s(2, 0.15), 14)} />
        <ArrV x={xB(4) + WB / 2} y={ROW_Y + 330} len={0} up color={MID} o={0} />
      </Stage>
      <Chip x={1330} y={620} start={s(0, 0.7)} end={s(1, 0.0)} color={NEW} size={46} pad={26}>
        25 {'>'} 9
      </Chip>
      <Win from={s(1, 0.5)} to={s(2, 0.0)}>
        <Note x={960} y={640} start={s(1, 0.5)} size={56} color={MID} w={1200} weight={900}>
          old 5th = 9
        </Note>
        <Note x={960} y={720} start={s(1, 0.65)} size={48} color={MID} w={1200}>
          ↑ the middle moved UP
        </Note>
      </Win>
      <Win from={s(2, 0.0)}>
        <TX x={120} y={595} start={s(2, 0.12)} tex="7 \times 11 = 77" size={56} />
        <TX x={120} y={670} start={s(2, 0.45)} tex="4 \times 8 = 32" size={56} />
        <TX x={120} y={745} start={s(2, 0.72)} tex="32 + 9 = 41" size={56} />
        <Note x={xA(0) + 20} y={ROW_Y - 90} start={s(2, 0.4)} size={42} color={GRY} w={400} align="left">
          ≤ 8
        </Note>
        <TX x={880} y={595} start={s(3, 0.12)} tex="77 - 41 = 36" size={56} />
        <TX x={880} y={695} start={s(3, 0.5)} tex="\dfrac{36}{2} = \phantom{18}" size={54} />
        <TX x={880} y={695} start={s(3, PAUSE_END)} tex="\phantom{\dfrac{36}{2} = }\,18" size={54} color={OK} />
      </Win>
      <Badge x={1640} y={720} start={reveal} value="18" r={90} />
      <Chime at={s(3, 0.95)} />
      <div style={{ opacity: q * 0 }} />
    </>
  );
};

const RuleCard: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; icon: React.ReactNode }> = ({ x, y, start, color, children, icon }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 740, height: 420, background: C.card, border: `6px solid ${color}`, borderRadius: 32, padding: '30px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</div>
      <div style={{ fontSize: 50, fontWeight: 800, color: INK, lineHeight: 1.3, textAlign: 'center' }}>{children}</div>
    </div>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const mini = (v: string, c: string, key: number) => (
    <div key={key} style={{ width: 84, height: 96, borderRadius: 16, border: `5px solid ${c}`, background: c === MID ? MID : C.card, color: c === MID ? '#fff' : c, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900 }}>
      {v}
    </div>
  );
  return (
    <>
      <RuleCard
        x={150}
        y={250}
        start={s(0, 0.1)}
        color={MID}
        icon={
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {mini('3', NEW, 0)}
            {mini('3', NEW, 1)}
            {mini('?', EMPTY, 2)}
            {mini('?', MID, 3)}
            <span style={{ fontSize: 60, color: MID, fontWeight: 900 }}>→</span>
          </div>
        }
      >
        find which OLD number lands in the NEW middle
      </RuleCard>
      <RuleCard
        x={1030}
        y={250}
        start={s(0, 0.55)}
        color={GRY}
        icon={
          <svg width={330} height={120} viewBox="0 0 330 120">
            {[0, 1, 2, 3].map((i) => (
              <g key={i}>
                <rect x={10 + i * 80} y={30} width={66} height={80} rx={14} fill={GRY} />
                <ArrV x={43 + i * 80} y={4} len={20} up color={GRY} w={7} />
              </g>
            ))}
          </svg>
        }
      >
        make the front as big as the rules allow
      </RuleCard>
      <SignOff start={s(1, 0.1)} text="Find the middle seat!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-seats': Sol1Seats,
  'sol1-total': Sol1Total,
  'sol1-share': Sol1Share,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the nine-seat row, two orange 3s up front, violet 9 in the middle seat,
// a green "?" at the end. No answer, no choices.
export const Thumb: React.FC = () => {
  const w = 64;
  const g = 6;
  const x0 = (700 - (9 * w + 8 * g)) / 2;
  const y = 250;
  const h = 190;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['The Middle', <span key="m" style={{ color: MID }}>Moved!</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        {range(9).map((i) => {
          const x = x0 + i * (w + g);
          const c = i < 2 ? NEW : i === 4 ? MID : i === 5 ? GRY : i === 8 ? TOP : EMPTY;
          const filled = i < 2 || i === 4 || i === 5;
          const txt = i < 2 ? '3' : i === 4 ? '9' : i === 5 ? '10' : '?';
          return (
            <g key={i}>
              <rect x={x} y={y} width={w} height={h} rx={14} fill={filled ? (i === 5 ? `${GRY}2e` : c) : C.card} stroke={c} strokeWidth={6} strokeDasharray={i === 5 ? '10 8' : undefined} />
              <text x={x + w / 2} y={y + h / 2 + 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={i === 5 ? 38 : 50} fill={filled ? (i === 5 ? GRY : '#fff') : i === 8 ? TOP : MUTED}>
                {txt}
              </text>
            </g>
          );
        })}
        <path d={`M ${x0 + 4 * (w + g) + w / 2 - 30} ${y - 90} L ${x0 + 4 * (w + g) + w / 2 + 30} ${y - 90} L ${x0 + 4 * (w + g) + w / 2} ${y - 36} Z`} fill={MID} />
        <text x={x0 + 4 * (w + g) + w / 2} y={y - 120} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={MID}>
          middle
        </text>
        <ArrV x={x0 + 8 * (w + g) + w / 2} y={y + h + 24} len={90} up={false} color={TOP} w={14} />
        <text x={690} y={y + h + 160} textAnchor="end" fontFamily={NUNITO} fontWeight={900} fontSize={50} fill={TOP}>
          how small?
        </text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
