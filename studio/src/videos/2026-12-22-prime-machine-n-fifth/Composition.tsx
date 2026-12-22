import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-prime-machine-n-fifth';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.green;
const PUR = C.violet;
const RED = C.red;
const AMB = C.amber;
const BLU = C.blue;
const GREY = '#aab2c5';

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean; dim?: number }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false, dim = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * dim }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; r?: number }> = ({ x, y, w, h, start, end = INF, color = C.line, fill = '#fff', r = 30 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: r, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const InlineIcon: React.FC<{ bad?: boolean; size?: number }> = ({ bad = false, size = 50 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={bad ? RED : GRN} />
    {bad ? <path d="M17 17 L37 37 M37 17 L17 37" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" /> : <path d="M14 28 L24 38 L41 17" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
  </svg>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Rounded answer badge with room for "B · 1". */
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 170, top: y - 100, width: 340, height: 200, borderRadius: 100, background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

/** A strike-through bar over a box at (x, y, w, h). */
const Strike: React.FC<{ x: number; y: number; w: number; h?: number; start: number; color?: string }> = ({ x, y, w, h = 70, start, color = RED }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y + h / 2 - 3, width: w * p, height: 6, borderRadius: 3, background: color, transform: 'rotate(-4deg)' }} />;
};

// ---------- the prime machine ----------
// local frame 860 × 620: tile row y 0–76, funnel 96–200, box 40..560 × 200..440, chute to the right, counter under it.
type MachineProps = {
  x: number; y: number; scale: number; labelSize?: number;
  drop?: number;      // frame the "n" tile starts dropping (none = no tile)
  card?: number;      // frame the blank card slides out
  queue?: number;     // frame the 1 2 3 … 100 tiles start to queue
  counter?: number;   // frame "? primes" appears
  tag?: boolean;      // thumbnail: a big "PRIME?" tag on the chute
  fixedQueue?: boolean;
  bodyW?: number;     // width of the machine body (thumbnail: wider, for a bigger label)
};
const QUEUE = ['1', '2', '3', '…', '100'];
const Machine: React.FC<MachineProps> = ({ x, y, scale, labelSize = 72, drop, card, queue, counter, tag = false, fixedQueue = false, bodyW = 520 }) => {
  const bx2 = 40 + bodyW;
  const cx = 40 + bodyW / 2;
  const f = useCurrentFrame();
  const dropP = drop === undefined ? 0 : ease(f, drop, 26);
  const cardP = card === undefined ? 0 : ease(f, card, 30);
  const qx = (i: number) => cx - 172 + [0, 76, 152, 228, 304][i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 620, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
      {/* queue of tiles */}
      {QUEUE.map((q, i) => {
        const o = fixedQueue ? 1 : queue === undefined ? 0 : ease(f, queue + 6 + i * 9, 8);
        return (
          <div key={q} style={{ position: 'absolute', left: qx(i) - (i === 4 ? 10 : 0), top: 4 + (1 - o) * -20, width: i === 4 ? 100 : 66, height: 70, borderRadius: 16, background: '#fff', border: `5px solid ${PUR}`, color: PUR, fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, boxSizing: 'border-box' }}>{q}</div>
        );
      })}
      {/* the dropping n tile */}
      {drop !== undefined && dropP > 0 && dropP < 1 && (
        <div style={{ position: 'absolute', left: cx - 34, top: 4 + dropP * 190, width: 66, height: 70, borderRadius: 16, background: PUR, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - Math.max(0, dropP - 0.85) / 0.15 }}>n</div>
      )}
      {/* funnel */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={860} height={620}>
        <polygon points={`${cx - 190},96 ${cx + 190},96 ${cx + 60},204 ${cx - 60},204`} fill="#efeaff" stroke={PUR} strokeWidth={8} strokeLinejoin="round" />
        <polygon points={`${bx2 - 4},318 ${bx2 + 140},378 ${bx2 + 140},462 ${bx2 - 4},420`} fill="#efeaff" stroke={PUR} strokeWidth={8} strokeLinejoin="round" />
      </svg>
      {/* machine body */}
      <div style={{ position: 'absolute', left: 40, top: 200, width: bodyW, height: 240, boxSizing: 'border-box', background: '#fff', border: `10px solid ${PUR}`, borderRadius: 40, boxShadow: '0 10px 30px rgba(123,97,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex={T`n^5+n^4+1`} size={labelSize} />
      </div>
      {/* output card */}
      {card !== undefined && cardP > 0 && (
        <div style={{ position: 'absolute', left: bx2 + 40 + cardP * 120, top: 346 + cardP * 100, width: 130, height: 90, borderRadius: 18, background: '#fff', border: `5px solid ${C.line}`, color: GREY, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', boxShadow: '0 4px 14px rgba(30,40,80,0.12)', transform: `rotate(${cardP * 8}deg)`, opacity: ease(f, card, 6) }}>?</div>
      )}
      {tag && (
        <div style={{ position: 'absolute', left: bx2 - 120, top: 470, padding: '10px 30px', borderRadius: 24, background: AMB, color: '#fff', fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap', transform: 'rotate(6deg)', boxShadow: '0 8px 22px rgba(245,159,10,0.4)' }}>PRIME?</div>
      )}
      {counter !== undefined && f >= counter && (
        <div style={{ position: 'absolute', left: bx2, top: 540, width: 290, textAlign: 'center', fontSize: 56, fontWeight: 900, color: PUR, opacity: ease(f, counter, 10) }}>? primes</div>
      )}
    </div>
  );
};

/** Machine in the top-left corner (all scenes after the intro). Shrinks from the big intro pose at `shrinkAt` when given. */
const CORNER = { x: 50, y: 120, s: 0.4 };
const BIG = { x: 487, y: 150, s: 1.1 };
const CornerMachine: React.FC<{ shrinkAt?: number }> = ({ shrinkAt }) => {
  const f = useCurrentFrame();
  const p = shrinkAt === undefined ? 1 : ease(f, shrinkAt, 26);
  return (
    <Machine x={BIG.x + (CORNER.x - BIG.x) * p} y={BIG.y + (CORNER.y - BIG.y) * p} scale={BIG.s + (CORNER.s - BIG.s) * p} labelSize={72} fixedQueue counter={0} />
  );
};

// ---------- the question card ----------
const QCard: React.FC<{ x: number; y: number; w?: number; start?: number; markRange?: number; markPrime?: number }> = ({ x, y, w = 1440, start = 0, markRange = INF, markPrime = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.line}`, borderRadius: 30, padding: '18px 34px', fontSize: 54, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 16) }}>
      For how many integers <Tex tex="n" size={54} /> from <Mark on={markRange}>1 to 100</Mark> is <span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`n^5+n^4+1`} size={54} /></span> a <Mark on={markPrime}>prime</Mark>?
    </div>
  );
};

const CHOICES = ['0', '1', '2', '3', '4'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: number; hiAt?: number; hiColor?: string; size?: number; gap?: number }> = ({ x, y, start, hi, hiAt = INF, hiColor = GRN, size = 52, gap = 20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const on = hi === i ? ease(f, hiAt, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? hiColor : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.08 * on})` }}>
            <span style={{ color: on > 0 ? '#fff' : C.muted, fontSize: size * 0.7 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return <Machine x={BIG.x} y={BIG.y} scale={BIG.s} labelSize={72} drop={L(0, 0.15)} card={L(0, 0.55)} queue={L(1)} counter={L(1, 0.5)} />;
};

// ---------- question ----------
const QuestionScene: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  return (
    <>
      <CornerMachine shrinkAt={0} />
      <QCard x={420} y={140} start={8} />
      <ChoiceRow x={420} y={400} start={(i) => L(1) + 6 + i * 14} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <CornerMachine />
      <QCard x={420} y={140} start={0} markRange={L(0, 0.35)} markPrime={L(1, 0.25)} />
      <Chip x={420} y={380} start={L(0, 0.45)} color={GRN} soft size={52}><Tex tex={T`1 \le n \le 100`} size={52} /></Chip>
      <Chip x={420} y={500} start={L(1, 0.45)} color={PUR} size={50}>Goal: Count the prime outputs</Chip>
      <Box x={420} y={640} w={1160} h={150} start={L(2)} color={GRN} />
      <Label x={460} y={660} start={L(2) + 8} size={50} weight={800}>prime = exactly two factors:</Label>
      <Label x={460} y={724} start={L(2) + 14} size={50} weight={800} color={GRN}>1 and itself</Label>
      <Chip x={1230} y={672} start={L(2, 0.5)} color={PUR} soft size={50}><Tex tex={T`7 = 1 \times 7`} size={54} /></Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <CornerMachine />
    <QCard x={420} y={140} />
    <ChoiceRow x={420} y={400} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the table ----------
const COLX = [160, 400, 650, 940];
const RY = (i: number) => 200 + i * 118;
type Row = { n: string; a: string; b: string; out: string; fac?: string };
const ROWS: Row[] = [
  { n: '1', a: '1', b: '1', out: '3' },
  { n: '2', a: '32', b: '16', out: '49', fac: T`= 7 \times 7` },
  { n: '3', a: '243', b: '81', out: '325', fac: T`= 13 \times 25` },
  { n: '10', a: '100{,}000', b: '10{,}000', out: '110{,}001', fac: T`= 111 \times 991` },
];
const TableHead: React.FC = () => (
  <>
    <Eq x={COLX[0]} y={122} start={0} tex="n" size={56} center color={C.muted} />
    <Eq x={COLX[1]} y={122} start={0} tex="n^5" size={56} center color={C.muted} />
    <Eq x={COLX[2]} y={122} start={0} tex="n^4" size={56} center color={C.muted} />
    <Eq x={COLX[3]} y={122} start={0} tex="n^5+n^4+1" size={52} center color={C.muted} />
  </>
);
const RowBand: React.FC<{ i: number; start: number; dim?: number }> = ({ i, start, dim = 1 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 60, top: RY(i) - 6, width: 1820, height: 100, borderRadius: 24, background: '#fff', border: `4px solid ${C.line}`, boxSizing: 'border-box', opacity: ease(f, start, 10) * dim }} />;
};
const TRow: React.FC<{ i: number; t: number[]; dim?: number; outColor?: string }> = ({ i, t, dim = 1, outColor = C.ink }) => {
  const r = ROWS[i];
  const y = RY(i) + 10;
  return (
    <>
      <RowBand i={i} start={t[0]} dim={dim} />
      <Eq x={COLX[0]} y={y} start={t[0]} tex={r.n} center dim={dim} />
      <Eq x={COLX[1]} y={y} start={t[1]} tex={r.a} center dim={dim} />
      <Eq x={COLX[2]} y={y} start={t[2]} tex={r.b} center dim={dim} />
      <Eq x={COLX[3]} y={y} start={t[3]} tex={r.out} center color={outColor} dim={dim} />
    </>
  );
};
const NotePrime: React.FC<{ i: number; eqAt: number; chipAt: number; dim?: number }> = ({ i, eqAt, chipAt, dim = 1 }) => (
  <>
    <Eq x={1120} y={RY(i) + 10} start={eqAt} tex={ROWS[i].fac ?? ''} dim={dim} />
    <Chip x={1530} y={RY(i) + 8} start={chipAt} color={RED} size={44}><InlineIcon bad size={40} />not prime</Chip>
  </>
);

const TableScene: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0}>
        <TableHead />
        <TRow i={0} t={[L(0, 0.1), L(0, 0.3), L(0, 0.5), L(0, 0.72)]} />
        <Chip x={1120} y={RY(0) + 8} start={L(0, 0.82)} color={GRN} size={44}><InlineIcon size={40} />prime</Chip>
        <TRow i={1} t={[L(1, 0.05), L(1, 0.35), L(1, 0.55), L(1, 0.8)]} />
        <NotePrime i={1} eqAt={L(2, 0.35)} chipAt={L(2, 0.7)} />
        <TRow i={2} t={[L(3, 0.05), L(3, 0.3), L(3, 0.5), L(3, 0.8)]} />
        <NotePrime i={2} eqAt={L(4, 0.2)} chipAt={L(4, 0.75)} />
      </Win>
    </>
  );
};

const TenScene: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TableHead />
      <TRow i={0} t={[0, 0, 0, 0]} dim={0.45} />
      <Chip x={1120} y={RY(0) + 8} start={0} color={GRN} size={44}><InlineIcon size={40} />prime</Chip>
      <TRow i={1} t={[0, 0, 0, 0]} dim={0.45} />
      <NotePrime i={1} eqAt={0} chipAt={0} dim={0.45} />
      <TRow i={2} t={[0, 0, 0, 0]} dim={0.45} />
      <NotePrime i={2} eqAt={0} chipAt={0} dim={0.45} />
      <TRow i={3} t={[L(0, 0.08), L(0, 0.3), L(0, 0.5), L(0, 0.88)]} />
      <Eq x={1120} y={RY(3) + 10} start={L(1, 0.35)} tex={ROWS[3].fac ?? ''} />
    </>
  );
};

// ---------- solution 1: spot the factors ----------
const SPOT: { num: string; a: string; b: string }[] = [
  { num: '49', a: '7', b: '7' },
  { num: '325', a: '13', b: '25' },
  { num: '110,001', a: '111', b: '991' },
];
const SY = (i: number) => 140 + i * 235;
const SpotScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const glowA = ease(f, L(0, 0.35), 10);
  const glowB = ease(f, L(3, 0.3), 10);
  const pulse = (s: number) => 0.5 + 0.5 * Math.sin((f - s) / 5);
  const cell = (cx: number, y: number, txt: string, col: string, on: number, s: number) => (
    <div style={{ position: 'absolute', left: cx - 95, top: y, width: 190, height: 96, boxSizing: 'border-box', borderRadius: 24, background: on > 0 ? col + '22' : '#fff', border: `6px solid ${on > 0 ? col : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, color: on > 0 ? col : C.ink, boxShadow: on > 0 ? `0 0 ${10 + 16 * pulse(s)}px ${col}` : 'none', transform: `scale(${1 + 0.05 * on})` }}>{txt}</div>
  );
  return (
    <>
      {SPOT.map((r, i) => {
        const t = [0, 0.15, 0.3][i];
        return (
          <div key={i} style={{ opacity: ease(f, 4 + i * 5, 10) }}>
            <div style={{ position: 'absolute', left: 40, top: SY(i) + 12, width: 290, textAlign: 'right', fontSize: 62, fontWeight: 900 }}>{r.num}</div>
            <div style={{ position: 'absolute', left: 350, top: SY(i) + 12, fontSize: 62, fontWeight: 900, color: C.muted }}>=</div>
            {cell(520, SY(i), r.a, GRN, glowA, L(0))}
            <div style={{ position: 'absolute', left: 640, top: SY(i) + 12, fontSize: 62, fontWeight: 900, color: C.muted }}>×</div>
            {cell(790, SY(i), r.b, PUR, glowB, L(3))}
            {t < 0 && null}
          </div>
        );
      })}
      {/* sums under the first factors */}
      <Label x={520} y={SY(0) + 108} start={L(1, 0.05)} size={52} weight={900} center>4 + 2 + 1</Label>
      {[['n^2', 426], ['n', 518], ['1', 608]].map(([lab, cx]) => (
        <Eq key={lab as string} x={cx as number} y={SY(0) + 160} start={L(1, 0.3)} tex={lab as string} size={48} color={C.muted} center />
      ))}
      <Label x={520} y={SY(1) + 108} start={L(1, 0.65)} size={52} weight={900} center>9 + 3 + 1</Label>
      <Label x={520} y={SY(2) + 108} start={L(2, 0.1)} size={52} weight={900} center>100 + 10 + 1</Label>
      <Chip x={1450} y={SY(1) - 20} start={L(2, 0.75)} color={GRN} size={56}><Tex tex={T`n^2+n+1`} size={60} color="#fff" /></Chip>
      {/* checks of the second factors */}
      <Eq x={930} y={SY(0) + 14} start={L(4, 0.45)} tex={T`8-2+1=7`} size={52} />
      <Eq x={930} y={SY(1) + 14} start={L(4, 0.75)} tex={T`27-3+1=25`} size={52} />
      <Chip x={1450} y={SY(2) + 20} start={L(4, 0.92)} color={PUR} size={56}><Tex tex={T`n^3-n+1`} size={60} color="#fff" /></Chip>
    </>
  );
};

// ---------- solution 1: multiply out (box method, like powers in columns) ----------
const GX = [700, 910, 1120, 1330, 1540, 1750];
const GHEAD = ['n^5', 'n^4', 'n^3', 'n^2', 'n', '1'];
const GROWS: { lab: string; cells: { c: number; tex: string; pair?: number }[] }[] = [
  { lab: T`n^2\times(n^3-n+1)`, cells: [{ c: 0, tex: '+n^5' }, { c: 2, tex: '-n^3', pair: 0 }, { c: 3, tex: '+n^2', pair: 1 }] },
  { lab: T`n\times(n^3-n+1)`, cells: [{ c: 1, tex: '+n^4' }, { c: 3, tex: '-n^2', pair: 1 }, { c: 4, tex: '+n', pair: 2 }] },
  { lab: T`1\times(n^3-n+1)`, cells: [{ c: 2, tex: '+n^3', pair: 0 }, { c: 4, tex: '-n', pair: 2 }, { c: 5, tex: '+1' }] },
];
const PAIRCOL = [AMB, BLU, PUR];
const GY = (r: number) => 310 + r * 110;
const CheckScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={1100} y={120} start={4} tex={T`(n^2+n+1)(n^3-n+1)=\,?`} size={60} center />
      {GHEAD.map((h, c) => (
        <Eq key={h} x={GX[c]} y={222} start={L(1) - 10} tex={h} size={52} color={C.muted} center />
      ))}
      {GROWS.map((r, ri) => (
        <div key={ri}>
          <Eq x={60} y={GY(ri) + 6} start={L(1 + ri)} tex={r.lab} size={48} />
          {r.cells.map((cell, ci) => {
            const s = L(1 + ri, 0.35 + ci * 0.2);
            const pc = cell.pair === undefined ? null : PAIRCOL[cell.pair];
            const cancelAt = L(4, 0.1 + (cell.pair ?? 0) * 0.25);
            const cancelled = pc !== null && f >= cancelAt;
            const tint = pc !== null ? ease(f, cancelAt, 8) : 0;
            return (
              <div key={ci}>
                <div style={{ position: 'absolute', left: GX[cell.c] - 85, top: GY(ri) - 4, width: 170, height: 88, borderRadius: 20, boxSizing: 'border-box', background: pc && tint > 0 ? pc + '26' : 'transparent', border: pc && tint > 0 ? `5px solid ${pc}` : '5px solid transparent', opacity: ease(f, s, 10) }} />
                <Eq x={GX[cell.c]} y={GY(ri) + 6} start={s} tex={cell.tex} size={60} color={pc && tint > 0 ? pc : C.ink} center dim={cancelled && f > cancelAt + 14 ? 0.55 : 1} />
                {cancelled && <Strike x={GX[cell.c] - 62} y={GY(ri) + 2} w={124} h={80} start={cancelAt + 6} color={pc as string} />}
              </div>
            );
          })}
        </div>
      ))}
      {/* sum row */}
      <div style={{ position: 'absolute', left: 620, top: 640, width: 1200, height: 5, borderRadius: 3, background: C.line, opacity: ease(f, L(4, 0.6), 10) }} />
      {[[0, 'n^5'], [1, 'n^4'], [5, '1']].map(([c, tex]) => (
        <Eq key={tex as string} x={GX[c as number]} y={660} start={L(4, 0.75)} tex={tex as string} size={60} color={GRN} center />
      ))}
      <Eq x={1100} y={745} start={L(5, 0.45)} tex={T`=\;n^5+n^4+1`} size={68} color={GRN} center />
      <Chip x={1430} y={745} start={L(5, 0.8)} color={GRN} size={44}><InlineIcon size={40} />It matches!</Chip>
    </>
  );
};

// ---------- solution 1: why only n = 1 ----------
const CountScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const miniAt = [L(4, 0.25), L(4, 0.45), L(4, 0.65)];
  const mini = [T`n=2:\;7\times7`, T`n=3:\;13\times25`, T`n=10:\;111\times991`];
  const miniX = [60, 500, 990];
  return (
    <>
      <Eq x={60} y={140} start={4} tex={T`n^5+n^4+1=`} size={52} />
      <Box x={480} y={120} w={350} h={110} start={L(0, 0.35)} color={GRN} r={28} />
      <Eq x={655} y={140} start={L(0, 0.35)} tex={T`(n^2+n+1)`} size={56} center />
      <Label x={870} y={134} start={L(0, 0.55)} size={64} weight={900} color={C.muted}>×</Label>
      <Box x={940} y={120} w={390} h={110} start={L(0, 0.7)} color={PUR} r={28} />
      <Eq x={1135} y={140} start={L(0, 0.7)} tex={T`(n^3-n+1)`} size={56} center />
      <Label x={655} y={236} start={L(0, 0.4)} size={44} weight={900} color={GRN} center>A</Label>
      <Label x={1135} y={236} start={L(0, 0.75)} size={44} weight={900} color={PUR} center>B</Label>
      {/* rule */}
      <Box x={60} y={290} w={1380} h={150} start={L(1)} color={AMB} r={28} />
      <div style={{ position: 'absolute', left: 90, top: 304, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, fontSize: 50, fontWeight: 800, opacity: ease(f, L(1, 0.1), 10) }}>
        <Tex tex={T`a\times b`} size={56} /> is prime only if <Tex tex="a=1" size={56} /> or <Tex tex="b=1" size={56} />
      </div>
      <Label x={90} y={380} start={L(1, 0.6)} size={44} weight={700} color={C.muted}>(positive whole numbers)</Label>
      {/* A and B facts */}
      <Eq x={100} y={470} start={L(2, 0.45)} tex={T`n\ge1\;\Rightarrow\;n^2+n+1\ge3`} size={52} />
      <Chip x={900} y={470} start={L(2, 0.8)} color={RED} size={46}>≠ 1</Chip>
      <Eq x={100} y={560} start={L(3, 0.4)} tex={T`n^3-n+1=1\iff n^3=n\iff n=1\;\;(n\ge1)`} size={52} />
      {/* mini table */}
      {mini.map((m, i) => (
        <Chip key={i} x={miniX[i]} y={660} start={miniAt[i]} color={PUR} soft size={46}><Tex tex={m} size={50} /></Chip>
      ))}
      <Label x={60} y={765} start={L(4, 0.8)} size={50} weight={900} color={RED}>n = 2 … 100: never prime</Label>
      <Eq x={800} y={760} start={L(5, 0.5)} tex={T`n=1:\;3\times1=3`} size={56} color={GRN} />
      <Chip x={1345} y={760} start={L(5, 0.8)} color={GRN} size={40}><InlineIcon size={36} />prime</Chip>
      {/* answer */}
      <ChoiceRow x={1270} y={480} start={(i) => L(6) + 4 + i * 4} hi={1} hiAt={L(6, 0.15)} size={44} gap={10} />
      <Badge x={1650} y={340} value="B · 1" start={L(6, 0.9)} />
      <Chime start={L(6) + scene.lines[6].frames - 6} />
      <Confetti x={1650} y={340} start={L(6) + scene.lines[6].frames - 6} seed={4} />
    </>
  );
};

// ---------- solution 2 ----------
const PANEL_X = 560;
const PY = [150, 260, 370, 480, 590];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const p5 = L(5, 0);
  return (
    <>
      <Win from={0} to={p5 + 4}>
        <div style={{ position: 'absolute', left: PANEL_X - 30, top: 120, width: 1330, height: 640, borderRadius: 34, background: '#fff', border: `5px solid ${C.line}`, boxSizing: 'border-box', boxShadow: '0 6px 24px rgba(30,40,80,0.07)' }} />
        <Eq x={PANEL_X + 20} y={PY[0]} start={L(0, 0.4)} tex={T`n^5+n^4+1`} size={60} />
        <Eq x={PANEL_X + 20} y={PY[1]} start={L(1, 0.3)} tex={T`=\;n^5+n^4`} size={60} />
        <Eq x={PANEL_X + 420} y={PY[1]} start={L(1, 0.5)} tex={T`\textcolor{#21c45d}{+n^3}`} size={60} />
        <Eq x={PANEL_X + 590} y={PY[1]} start={L(1, 0.5)} tex={T`\textcolor{#ef4343}{-n^3}`} size={60} />
        <Eq x={PANEL_X + 770} y={PY[1]} start={L(1, 0.5)} tex={T`+1`} size={60} />
        <Eq x={PANEL_X + 20} y={PY[2]} start={L(2, 0.5)} tex={T`=\;n^3(n^2+n+1)\;-n^3+1`} size={60} />
        <Eq x={PANEL_X + 20} y={PY[3]} start={L(3, 0.45)} tex={T`-n^3+1=-(n^3-1)`} size={60} />
        <Eq x={PANEL_X + 20} y={PY[4]} start={L(4, 0.4)} tex={T`n^3-1=(n-1)(n^2+n+1)`} size={60} />
        <Label x={40} y={PY[1] + 8} start={L(1, 0.3)} size={44} weight={800} color={C.muted} w={500}>add n³, subtract n³</Label>
        <Label x={40} y={PY[2] + 8} start={L(2, 0.5)} size={44} weight={800} color={C.muted} w={500}>group the first three</Label>
        <Label x={40} y={PY[3] + 8} start={L(3, 0.45)} size={44} weight={800} color={C.muted} w={500}>what's left</Label>
        <Label x={40} y={PY[4] + 8} start={L(4, 0.4)} size={44} weight={800} color={C.muted} w={500}>factor n³ − 1</Label>
      </Win>
      <Win from={p5} to={L(7) + 4}>
        <div style={{ position: 'absolute', left: PANEL_X - 30, top: 120, width: 1330, height: 500, borderRadius: 34, background: '#fff', border: `5px solid ${C.line}`, boxSizing: 'border-box', boxShadow: '0 6px 24px rgba(30,40,80,0.07)' }} />
        <Eq x={PANEL_X + 20} y={150} start={L(5, 0.1)} tex={T`n^3\textcolor{#21c45d}{(n^2+n+1)}-(n-1)\textcolor{#21c45d}{(n^2+n+1)}`} size={60} />
        <Eq x={PANEL_X + 20} y={280} start={L(5, 0.55)} tex={T`=\;\textcolor{#21c45d}{(n^2+n+1)}\bigl(n^3-(n-1)\bigr)`} size={60} />
        <Eq x={PANEL_X + 20} y={410} start={L(6, 0.55)} tex={T`=\;(n^2+n+1)(n^3-n+1)`} size={60} color={PUR} />
        <Chip x={PANEL_X + 20} y={510} start={L(6, 0.85)} color={GRN} size={44}><InlineIcon size={40} />matches Solution 1</Chip>
        <Label x={40} y={160} start={L(5, 0.1)} size={44} weight={800} color={C.muted} w={500}>share the group</Label>
        <Label x={40} y={290} start={L(5, 0.55)} size={44} weight={800} color={C.muted} w={500}>pull it out</Label>
      </Win>
      {/* tip card */}
      <Win from={L(7)}>
        <div style={{ position: 'absolute', left: 300, top: 150, width: 1320, height: 560, borderRadius: 34, background: '#fff', border: `6px solid ${AMB}`, boxSizing: 'border-box', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
        <Label x={960} y={185} start={L(7, 0.1)} size={56} weight={900} color={AMB} center>Tip</Label>
        <Label x={960} y={265} start={L(7, 0.2)} size={58} weight={900} center>Powers missing? Add and subtract one.</Label>
        {['n^5', 'n^4', 'n^3', 'n^2', 'n', '1'].map((p, i) => {
          const gap = i === 2;
          const absent = i === 3 || i === 4;
          const cx = 540 + i * 168;
          const gp = gap ? ease(f, L(7, 0.55), 12) : 0;
          return (
            <div key={p} style={{ position: 'absolute', left: cx - 70, top: 400, width: 140, height: 120, boxSizing: 'border-box', borderRadius: 24, border: `6px ${gap || absent ? 'dashed' : 'solid'} ${gap ? AMB : absent ? GREY : PUR}`, background: gap ? `rgba(245,159,10,${0.12 + 0.2 * gp})` : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(7, 0.3 + i * 0.03), 8) }}>
              {absent ? <span style={{ color: GREY, fontSize: 50, fontWeight: 900 }}>–</span> : <Tex tex={p} size={58} color={gap ? AMB : C.ink} />}
            </div>
          );
        })}
        <Label x={960} y={540} start={L(8, 0.35)} size={46} weight={900} color={AMB} center>n³: makes n⁵ + n⁴ + n³ share n³</Label>
        <Eq x={960} y={615} start={L(8, 0.7)} tex={T`n^5+n^4+\textcolor{#21c45d}{n^3}\textcolor{#ef4343}{-n^3}+1`} size={52} center />
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCorner: React.FC<{ start: number; cur: number }> = ({ start, cur }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1040, top: 126, display: 'flex', gap: 12, opacity: ease(f, start, 10) }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ background: i === 1 ? GRN : '#fff', color: i === 1 ? '#fff' : C.ink, border: `4px solid ${i === cur ? RED : i === 1 ? GRN : C.line}`, borderRadius: 16, padding: '4px 18px', display: 'flex', alignItems: 'center', gap: 8, fontSize: 44, fontWeight: 800, transform: `scale(${i === cur ? 1.1 : 1})` }}>
          <span style={{ fontSize: 30, color: i === 1 ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={44} />
        </div>
      ))}
    </div>
  );
};
const TrapCard: React.FC<{ letter: string; value: string; from: number; to: number }> = ({ letter, value, from, to }) => (
  <Win from={from} to={to}>
    <div style={{ position: 'absolute', left: 90, top: 250, width: 1740, height: 560, borderRadius: 36, background: '#fff', border: `8px solid ${RED}`, boxSizing: 'border-box', boxShadow: '0 8px 28px rgba(239,67,67,0.14)' }} />
    <div style={{ position: 'absolute', left: 130, top: 290, width: 340, height: 480, borderRadius: 28, background: 'rgba(239,67,67,0.1)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontSize: 60, fontWeight: 900, color: RED }}>Choice {letter}</div>
      <div style={{ fontSize: 190, fontWeight: 900, color: RED, lineHeight: 1.1 }}>{value}</div>
    </div>
  </Win>
);
const TrapsScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 540;
  const cur = f < L(2) ? 0 : f < L(4) ? 2 : f < L(6) ? 3 : 4;
  return (
    <>
      <TrapCorner start={4} cur={cur} />
      {/* A */}
      <TrapCard letter="A" value="0" from={0} to={L(2)} />
      <Win from={0} to={L(2)}>
        <Eq x={X} y={300} start={L(0, 0.35)} tex={T`\text{product}\to\text{never prime?}`} size={60} />
        <Strike x={X} y={296} w={760} h={80} start={L(1, 0.15)} />
        <Eq x={X} y={470} start={L(1, 0.55)} tex={T`n=1:\;3\times1=3`} size={64} color={GRN} />
        <Chip x={X} y={600} start={L(1, 0.85)} color={GRN} size={48}><InlineIcon size={44} />3 is prime</Chip>
      </Win>
      {/* C */}
      <TrapCard letter="C" value="2" from={L(2)} to={L(4)} />
      <Win from={L(2)} to={L(4)}>
        <Eq x={X} y={300} start={L(2, 0.4)} tex={T`n=0`} size={64} />
        <Eq x={X + 300} y={300} start={L(2, 0.5)} tex={T`\text{and}`} size={52} color={C.muted} />
        <Eq x={X + 470} y={300} start={L(2, 0.55)} tex={T`n=1`} size={64} />
        <Strike x={X} y={296} w={200} h={80} start={L(3, 0.2)} />
        <Label x={X} y={410} start={L(3, 0.35)} size={50} weight={800} color={RED}>outside 1 to 100</Label>
        <Eq x={X} y={500} start={L(3, 0.6)} tex={T`0^5+0^4+1=1`} size={60} />
        <Chip x={X} y={620} start={L(3, 0.85)} color={RED} size={46}><InlineIcon bad size={42} />1 is not prime</Chip>
      </Win>
      {/* D */}
      <TrapCard letter="D" value="3" from={L(4)} to={L(6)} />
      <Win from={L(4)} to={L(6)}>
        <Eq x={X} y={290} start={L(4, 0.35)} tex={T`n^3=n\;\to\;n=-1,\;0,\;1`} size={60} />
        <Strike x={1040} y={290} w={120} h={80} start={L(5, 0.15)} />
        <Strike x={1168} y={290} w={64} h={80} start={L(5, 0.25)} />
        <Label x={X} y={410} start={L(5, 0.35)} size={50} weight={800} color={RED}>out of range</Label>
        <Label x={X} y={490} start={L(5, 0.6)} size={50} weight={800} color={RED}>both give 1</Label>
        <Chip x={X} y={620} start={L(5, 0.85)} color={RED} size={46}><InlineIcon bad size={42} />only n = 1 counts</Chip>
      </Win>
      {/* E */}
      <TrapCard letter="E" value="4" from={L(6)} to={INF} />
      <Win from={L(6)}>
        <Label x={X} y={310} start={L(6, 0.25)} size={64} weight={900} color={RED}>too many</Label>
        <Eq x={X} y={440} start={L(6, 0.6)} tex={T`n\ge2:\;\text{both factors}>1`} size={60} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VariantCard: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 420, top: 140, width: 1440, boxSizing: 'border-box', background: '#fff', border: `6px solid ${PUR}`, borderRadius: 30, padding: '18px 34px', fontSize: 54, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 16) }}>
      For how many <Tex tex="n" size={54} /> from 1 to 100 is <Tex tex={T`n^5+n+1`} size={54} /> prime?
    </div>
  );
};
const VariantScene: SceneComponent = () => (
  <>
    <VariantCard start={4} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard />
    <Countdown scene={scene} seconds={5} x={1160} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 160;
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 120, width: 1300, height: 700, borderRadius: 34, background: '#fff', border: `5px solid ${C.line}`, boxSizing: 'border-box', boxShadow: '0 6px 24px rgba(30,40,80,0.07)' }} />
      <Eq x={X} y={150} start={L(0, 0.45)} tex={T`n^5+n+1=n^5\textcolor{#ef4343}{-n^2}\textcolor{#21c45d}{+n^2}+n+1`} size={58} />
      <Eq x={X} y={270} start={L(1, 0.4)} tex={T`n^5-n^2=n^2(n^3-1)`} size={58} />
      <Eq x={X} y={390} start={L(2, 0.3)} tex={T`n^3-1=(n-1)\textcolor{#21c45d}{(n^2+n+1)}`} size={58} />
      <Eq x={X} y={500} start={L(2, 0.6)} tex={T`\text{leftover: }\;\textcolor{#21c45d}{(n^2+n+1)}`} size={58} />
      <Eq x={X} y={610} start={L(3, 0.5)} tex={T`=\;(n^2+n+1)(n^3-n^2+1)`} size={58} color={PUR} />
      <Eq x={X} y={720} start={L(4, 0.3)} tex={T`n^3-n^2+1=1\text{ only at }n=1\to3`} size={52} />
      <Badge x={1640} y={440} value="1" start={L(5, 0.85)} />
      <Chime start={L(5) + scene.lines[5].frames - 6} />
      <Confetti x={1640} y={440} start={L(5) + scene.lines[5].frames - 6} seed={11} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(1) + 6}>
        <Label x={960} y={140} start={0} size={60} weight={900} color={C.muted} center>The big idea</Label>
        <Box x={260} y={230} w={1400} h={150} start={8} color={GRN} />
        <Label x={960} y={272} start={14} size={52} weight={900} center w={1340}>Rarely prime? Add and subtract → two factors.</Label>
        <Eq x={960} y={450} start={L(0, 0.55)} tex={T`n^5+n^4+1\;\to\;(n^2+n+1)(n^3-n+1)`} size={62} center />
      </Win>
      <Win from={L(1)} to={L(2) + 10}>
        <Label x={960} y={140} start={L(1)} size={60} weight={900} color={C.muted} center>A prime hides…</Label>
        <Box x={260} y={240} w={1400} h={190} start={L(1) + 8} color={PUR} />
        <Label x={960} y={290} start={L(1) + 14} size={60} weight={900} center w={1300}>only where a factor = 1</Label>
        <Eq x={960} y={500} start={L(1, 0.5)} tex={T`n=1:\;3\times1=3`} size={68} color={GRN} center />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: QuestionScene,
  asked: Asked,
  try1: Pause,
  'sol1-table': TableScene,
  'sol1-ten': TenScene,
  'sol1-spot': SpotScene,
  'sol1-check': CheckScene,
  'sol1-count': CountScene,
  sol2: Sol2,
  traps: TrapsScene,
  variant: VariantScene,
  try2: Pause2,
  'var-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the prime machine with its n^5+n^4+1 label, tiles in the funnel, no tag (the title already says "Primes").
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="z" style={{ color: RED }}>Zero?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, marginLeft: -20 }}>
      <Machine x={0} y={0} scale={0.76} labelSize={96} fixedQueue bodyW={640} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
