import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti, Mark } from '../../lib/ui';
import { AMB, BLU, Chime, Chips, GRN, SLATE, TICK, VIO, tA, tB, tBoth, tU, type ChipState } from './parts';
import { bump, Chip, Ctr, Row } from './ui2';

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const T = (s: string) => <Tex tex={s} size={46} />;
const RED = C.red;

const QCard: React.FC<{ x?: number; y?: number; w?: number; start?: number; children: React.ReactNode }> = ({ x = 160, y = 112, w = 1500, start = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '20px 36px', fontSize: 46, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const Say: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; w?: number; align?: 'left' | 'center'; out?: number; children: React.ReactNode }> = ({ x, y, start, size = 50, color = C.ink, weight = 800, w = 800, align = 'left', out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, ...s, opacity: op }}>{children}</div>;
};

const Answer: React.FC<{ x: number; y: number; start: number; value: string; size?: number; out?: number }> = ({ x, y, start, value, size = 120, out }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - size * 0.7, width: 260, display: 'flex', justifyContent: 'center', transform: `scale(${s})`, opacity: Math.min(1, s * 2) }}>
      <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '4px 44px', fontSize: size, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Two circles in a box (generic: E2 and E3)
// ---------------------------------------------------------------------------
type Rc = { x: number; y: number; w: number; h: number };
type Ci = { x: number; y: number; r: number };
const TwoCircles: React.FC<{
  uid: string;
  box: Rc;
  A: Ci;
  B: Ci;
  boxO?: number;
  a?: number;
  b?: number;
  pa?: number;
  pb?: number;
  lens?: number;
  lensColor?: string;
  union?: number;
  unionColor?: string;
  good?: number;
  slot?: Rc & { o: number; text: string; fill?: number; pulse?: number; size?: number };
}> = ({ uid, box, A, B, boxO = 1, a = 1, b = 1, pa = 0, pb = 0, lens = 0, lensColor = VIO, union = 0, unionColor = GRN, good = 0, slot }) => (
  <>
    <defs>
      <clipPath id={`${uid}-ca`}><circle cx={A.x} cy={A.y} r={A.r} /></clipPath>
      <mask id={`${uid}-noB`}><rect x={-50} y={-50} width={2100} height={1200} fill="#fff" /><circle cx={B.x} cy={B.y} r={B.r} fill="#000" /></mask>
      <mask id={`${uid}-noA`}><rect x={-50} y={-50} width={2100} height={1200} fill="#fff" /><circle cx={A.x} cy={A.y} r={A.r} fill="#000" /></mask>
      <mask id={`${uid}-out`}><rect x={box.x} y={box.y} width={box.w} height={box.h} fill="#fff" /><circle cx={A.x} cy={A.y} r={A.r} fill="#000" /><circle cx={B.x} cy={B.y} r={B.r} fill="#000" /></mask>
    </defs>
    {boxO > 0 && <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={22} fill="none" stroke={SLATE} strokeWidth={5} opacity={boxO} />}
    {good > 0 && <rect x={box.x} y={box.y} width={box.w} height={box.h} fill={C.green} fillOpacity={0.4 * good} mask={`url(#${uid}-out)`} />}
    {union > 0 && (
      <g opacity={union} fill="none" stroke={unionColor} strokeWidth={20} style={{ filter: 'drop-shadow(0 0 10px rgba(30,40,80,0.35))' }}>
        <circle cx={A.x} cy={A.y} r={A.r} mask={`url(#${uid}-noB)`} />
        <circle cx={B.x} cy={B.y} r={B.r} mask={`url(#${uid}-noA)`} />
      </g>
    )}
    {[[A, a, BLU, pa], [B, b, AMB, pb]].map(([c, p, col, pl], i) => {
      const cc = c as Ci;
      return (p as number) <= 0 ? null : (
        <g key={i}>
          <circle cx={cc.x} cy={cc.y} r={cc.r} fill={col as string} fillOpacity={0.12 * (p as number)} />
          <circle cx={cc.x} cy={cc.y} r={cc.r} fill="none" stroke={col as string} strokeWidth={5 + 6 * (pl as number)} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - (p as number)} transform={`rotate(-90 ${cc.x} ${cc.y})`} />
        </g>
      );
    })}
    {lens > 0 && <circle cx={B.x} cy={B.y} r={B.r} clipPath={`url(#${uid}-ca)`} fill={lensColor} fillOpacity={0.3 * lens} />}
    {slot && slot.o > 0 && (
      <g opacity={slot.o}>
        <rect x={slot.x} y={slot.y} width={slot.w} height={slot.h} rx={16} fill={SLATE} fillOpacity={0.1 + 0.25 * (slot.pulse ?? 0)} stroke={SLATE} strokeWidth={5 + 5 * (slot.pulse ?? 0)} strokeDasharray="14 10" />
        <text x={slot.x + slot.w / 2} y={slot.y + slot.h / 2} fill={SLATE} fontFamily={NUNITO} fontWeight={900} fontSize={slot.size ?? 44} textAnchor="middle" dominantBaseline="central">{slot.text}</text>
      </g>
    )}
  </>
);

const Txt: React.FC<{ x: number; y: number; t: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; halo?: boolean; haloColor?: string }> = ({ x, y, t, color = C.ink, size = 48, o = 1, anchor = 'middle', halo = true, haloColor = C.bg }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={halo ? haloColor : 'none'} strokeWidth={8} strokeLinejoin="round">{t}</text>
  );

// =====================================================================================
// Figure G: 1..30 in rows of ten
// =====================================================================================
const GX = 160;
const GY = 330;
const CW = 100;
const cellN = (c: number, r: number) => r * 10 + c + 1;
const GridG: React.FC<{ blue?: number[]; amb?: number[]; vio?: number[]; green?: number[]; pulse?: (n: number) => number; appear: (n: number) => number; x?: number; y?: number; cw?: number; ns?: number }> = ({ blue = [], amb = [], vio = [], green = [], pulse, appear, x = GX, y = GY, cw = CW, ns = 56 }) => (
  <g>
    <defs>
      <pattern id="stripe" width={26} height={26} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width={13} height={26} fill={BLU} fillOpacity={0.5} />
        <rect x={13} width={13} height={26} fill={AMB} fillOpacity={0.6} />
      </pattern>
    </defs>
    {Array.from({ length: 30 }, (_, i) => {
      const c = i % 10;
      const r = Math.floor(i / 10);
      const n = i + 1;
      const o = appear(n);
      if (o <= 0) return null;
      const b = blue[c] ?? 0;
      const a = amb[c] ?? 0;
      const v = vio[c] ?? 0;
      const both = Math.min(a, b);
      const ps = pulse ? pulse(n) : 0;
      const cx = x + c * cw;
      const cy = y + r * cw;
      return (
        <g key={n} opacity={o}>
          <rect x={cx + 3} y={cy + 3} width={cw - 6} height={cw - 6} rx={12} fill="#fff" stroke={C.line} strokeWidth={3} />
          {b > 0 && <rect x={cx + 3} y={cy + 3} width={cw - 6} height={cw - 6} rx={12} fill={BLU} fillOpacity={0.38 * b * (both > 0.5 ? 0 : 1)} />}
          {a > 0 && <rect x={cx + 3} y={cy + 3} width={cw - 6} height={cw - 6} rx={12} fill={AMB} fillOpacity={0.45 * a * (both > 0.5 ? 0 : 1)} />}
          {both > 0.5 && <rect x={cx + 3} y={cy + 3} width={cw - 6} height={cw - 6} rx={12} fill="url(#stripe)" />}
          {v > 0 && <rect x={cx + 3} y={cy + 3} width={cw - 6} height={cw - 6} rx={12} fill={VIO} fillOpacity={0.6 * v} />}
          <text x={cx + cw / 2} y={cy + cw / 2 + 2} fontFamily={NUNITO} fontWeight={900} fontSize={ns * (1 + 0.3 * ps)} fill={v > 0.5 ? '#fff' : C.ink} textAnchor="middle" dominantBaseline="central">{n}</text>
        </g>
      );
    })}
    {green.map((g, c) => g > 0 && <rect key={c} x={x + c * cw + 1} y={y + 1} width={cw - 2} height={3 * cw - 2} rx={14} fill="none" stroke={GRN} strokeWidth={9} opacity={g} />)}
  </g>
);
export { GridG };

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard>
        How many whole numbers from <Mark on={at(scene, 0, 0.3)}>{T('1')} to {T('30')}</Mark> are <span style={{ color: BLU, fontWeight: 800 }}>even,</span> or <span style={{ color: AMB, fontWeight: 800, whiteSpace: 'nowrap' }}>multiples of {T('5')},</span> or&nbsp;both?
      </QCard>
      <Stage>
        <GridG appear={(n) => F(f, at(scene, 0, 0.5) + n * 1.5, 8)} />
      </Stage>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const PXc = 1580;
  const evenCols = [1, 3, 5, 7, 9];
  const blue = Array.from({ length: 10 }, (_, c) => {
    const i = evenCols.indexOf(c);
    return i < 0 ? 0 : F(f, at(scene, 1, 0.3 + i * 0.09), 8);
  });
  const amb = Array.from({ length: 10 }, (_, c) => (c === 4 ? F(f, at(scene, 2, 0.3), 8) : c === 9 ? F(f, at(scene, 2, 0.5), 8) : 0));
  const v9 = F(f, at(scene, 3, 0.3), 10);
  const vio = Array.from({ length: 10 }, (_, c) => (c === 9 ? v9 : 0));
  const pulse = (n: number) => {
    if (n % 10 !== 0) return 0;
    const i = n / 10 - 1;
    return bump(f, at(scene, 3, 0.45 + i * 0.12), at(scene, 3, 0.55 + i * 0.12));
  };
  const out5 = at(scene, 4, 0.0);
  const revealT = at(scene, 4, 0.72);
  return (
    <>
      <Stage>
        <GridG appear={() => 1} blue={blue} amb={amb} vio={vio} pulse={pulse} />
      </Stage>
      <Chip x={460} y={170} start={at(scene, 0, 0.45)} color={BLU} size={50}>A = evens</Chip>
      <Chip x={1090} y={170} start={at(scene, 0, 0.8)} color={AMB} size={50}>B = multiples of 5</Chip>
      <Row x={PXc} y={330} start={at(scene, 1, 0.55)} out={out5} tex={`5 \\times 3 =`} res={tA('15')} resAt={at(scene, 1, 0.84)} size={64} />
      <Chip x={PXc} y={430} start={at(scene, 1, 0.84)} out={out5} color={BLU} size={48}>A = 15</Chip>
      <Row x={PXc} y={520} start={at(scene, 2, 0.6)} out={out5} tex={`2 \\times 3 = ${tB('6')}`} size={64} />
      <Chip x={PXc} y={610} start={at(scene, 2, 0.8)} out={out5} color={AMB} size={48}>B = 6</Chip>
      <Chip x={PXc} y={705} start={at(scene, 3, 0.88)} out={out5} color={VIO} size={48}>both = 3</Chip>
      <Row x={PXc} y={340} start={at(scene, 4, 0.15)} tex={`${tA('15')} + ${tB('6')} = 21`} size={68} />
      <Row x={PXc} y={440} start={at(scene, 4, 0.5)} tex={`21 - ${tBoth('3')} =`} res={tU('18')} resAt={at(scene, 4, 0.72)} size={68} />
      <Answer x={PXc} y={730} start={revealT} value="18" />
      <Chime at={at(scene, 4, 0.97)} />
    </>
  );
};

// =====================================================================================
// Figure E2: class of 40
// =====================================================================================
const E2BOX: Rc = { x: 120, y: 220, w: 760, h: 520 };
const E2A: Ci = { x: 360, y: 465, r: 180 };
const E2B: Ci = { x: 560, y: 465, r: 165 };
const E2SLOT: Rc = { x: 585, y: 655, w: 280, h: 70 };

const E2Fig: React.FC<{
  circ?: number;
  soccer?: string;
  basket?: string;
  neither?: string;
  nOn?: number;
  q?: number;
  lensTxt?: string;
  union?: number;
  uLabel?: number;
  slotPulse?: number;
  lens?: number;
  a?: number;
  b?: number;
  pa?: number;
  pb?: number;
}> = ({ soccer = 'soccer 60%', basket = 'basketball 45%', neither = 'neither 10%', circ = 1, a = circ, b = circ, nOn = 1, q = 0, lensTxt = '?', union = 0, uLabel = 0, slotPulse = 0, lens = 0, pa = 0, pb = 0 }) => (
  <Stage>
    <TwoCircles uid="e2" box={E2BOX} A={E2A} B={E2B} a={a} b={b} pa={pa} pb={pb} union={union} lens={lens} slot={{ ...E2SLOT, o: nOn, text: '', pulse: slotPulse }} />
    <Txt x={E2BOX.x + 14} y={248} t={soccer} color={BLU} anchor="start" size={44} o={a} />
    <Txt x={E2BOX.x + E2BOX.w - 14} y={248} t={basket} color={AMB} anchor="end" size={44} o={b} />
    <Txt x={E2SLOT.x + E2SLOT.w / 2} y={E2SLOT.y + E2SLOT.h / 2} t={neither} color={SLATE} size={40} o={nOn} />
    <Txt x={467} y={465} t={lensTxt} color={VIO} size={lensTxt === '?' ? 90 : 64} o={q} />
    <Txt x={330} y={695} t="A or B = 36" color={GRN} size={44} anchor="middle" o={uLabel} />
  </Stage>
);

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = F(f, at(scene, 0, 0.45), 12);
  const s2 = F(f, at(scene, 1, 0.1), 12);
  const s3 = F(f, at(scene, 1, 0.6), 12);
  return (
    <>
      <E2Fig a={F(f, at(scene, 0, 0.45), 18)} b={F(f, at(scene, 1, 0.1), 18)} circ={1} nOn={s3} q={F(f, at(scene, 2, 0.4))} soccer={s1 > 0 ? 'soccer 60%' : ''} basket={s2 > 0 ? 'basketball 45%' : ''} neither="neither 10%" />
      <QCard x={940} y={130} w={920} start={at(scene, 0, 0.1)}>
        <div style={{ fontWeight: 800 }}>
          <span style={{ color: SLATE }}>40 students</span>
          <div style={{ color: BLU, opacity: s1 }}>60% like soccer</div>
          <div style={{ color: AMB, opacity: s2 }}>45% like basketball</div>
          <div style={{ color: SLATE, opacity: s3 }}>10% like neither</div>
          <div style={{ color: VIO, opacity: F(f, at(scene, 2, 0.3)) }}>How many like both?</div>
        </div>
      </QCard>
      <Chips x={940} y={680} items={CH2.map((label, i) => ({ label, start: at(scene, 3, [0.17, 0.32, 0.48, 0.66, 0.8][i]) }))} />
    </>
  );
};
const CH2 = ['2', '4', '6', '12', '36'];

const Pause: React.FC<{ scene: Scene; fig: React.ReactNode; chips: ChipState[]; q: string; chipsX?: number }> = ({ scene, fig, chips, q, chipsX = 900 }) => (
  <>
    {fig}
    <Say x={chipsX + 70} y={240} start={0} size={60} weight={900}>{q}</Say>
    <Chips x={chipsX} y={140} items={chips} />
    <Countdown scene={scene} seconds={5} x={1420} y={650} tick={TICK} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <Pause scene={scene} q="How many like both?" chips={CH2.map((label) => ({ label, start: -10 }))} fig={<E2Fig q={1} />} />
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const PXc = 1400;
  const out7 = at(scene, 6, 0.0); // the chips (old L8/L9) start here
  const l6 = at(scene, 5, 0.88);
  const lensTxt = f >= l6 ? '6' : '?';
  const rowOut1 = at(scene, 5, 0.9); // keep through L6, gone at L7
  void rowOut1;
  return (
    <>
      <E2Fig
        soccer={f >= at(scene, 0, 0.72) ? 'soccer 24' : 'soccer 60%'}
        basket={f >= at(scene, 1, 0.29) ? 'basketball 18' : 'basketball 45%'}
        neither={f >= at(scene, 1, 0.8) ? 'neither 4' : 'neither 10%'}
        q={1}
        lensTxt={lensTxt}
        slotPulse={bump(f, at(scene, 2, 0.4), at(scene, 2, 0.8))}
        union={F(f, at(scene, 3, 0.55), 14) * (1 - F(f, at(scene, 5, 0.2), 10))}
        uLabel={F(f, at(scene, 3, 0.7))}
        lens={F(f, l6, 12)}
      />
      <Row x={PXc} y={130} start={at(scene, 0, 0.35)} out={out7} tex={`60\\% \\times 40 =`} res={tA('24')} resAt={at(scene, 0, 0.72)} size={60} />
      <Row x={PXc} y={220} start={at(scene, 1, 0.1)} out={out7} tex={`45\\% \\times 40 =`} res={tB('18')} resAt={at(scene, 1, 0.29)} size={60} />
      <Row x={PXc} y={310} start={at(scene, 1, 0.6)} out={out7} tex={`10\\% \\times 40 =`} res="4" resAt={at(scene, 1, 0.8)} size={60} />
      <Chip x={PXc} y={400} start={at(scene, 2, 0.45)} out={out7} color={SLATE} size={44}>outside the circles</Chip>
      <Row x={PXc} y={480} start={at(scene, 3, 0.3)} out={out7} tex={`40 - 4 = ${tU('36')}`} size={60} />
      <Row x={PXc} y={560} start={at(scene, 4, 0.05)} out={out7} tex={`${tU('36')} = ${tA('24')} + ${tB('18')} - ${tBoth('\\text{both}')}`} size={56} />
      <Row x={PXc} y={635} start={at(scene, 4, 0.55)} out={out7} tex={`${tA('24')} + ${tB('18')} =`} res="42" resAt={at(scene, 4, 0.88)} size={56} />
      <Row x={PXc} y={715} start={at(scene, 5, 0.1)} out={out7} tex={`42 - ${tU('36')} = ${tBoth('6')}`} size={60} />
      <Answer x={PXc + 330} y={760} start={l6} value="6" size={100} />
      <Chime at={at(scene, 5, 0.97)} />
      <Chips
        x={940}
        y={440}
        items={CH2.map((label, i) => ({
          label,
          start: at(scene, 6, 0.0),
          right: i === 2 ? at(scene, 6, 0.0) : undefined,
          dim: i === 0 ? at(scene, 6, 0.2) : i === 1 ? at(scene, 6, 0.55) : i === 3 ? at(scene, 7, 0.15) : i === 4 ? at(scene, 7, 0.6) : undefined,
        }))}
        tags={{
          0: { text: '42 − 40', start: at(scene, 6, 0.25) },
          1: { text: 'neither', start: at(scene, 6, 0.6), dy: 44 },
          3: { text: '42 − 30', start: at(scene, 7, 0.2) },
          4: { text: 'A or B', start: at(scene, 7, 0.65), dy: 44 },
        }}
      />
    </>
  );
};

// =====================================================================================
// Figure E3: the codes
// =====================================================================================
const SX = 160;
const SY = 345;
const SLOT_X = (i: number) => 160 + i * 140;
const E3BOX: Rc = { x: 1000, y: 330, w: 850, h: 500 };
const E3A: Ci = { x: 1295, y: 600, r: 170 };
const E3B: Ci = { x: 1535, y: 600, r: 170 };
const CH3 = ['46', '256', '302', '671', '1040'];

const Digits: React.FC<{ txt: string[]; col?: string; o?: number; sample?: number; t?: number }> = ({ txt, col = C.ink, o = 1, sample = 1 }) => (
  <g>
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <rect x={SLOT_X(i)} y={150} width={120} height={140} rx={18} fill="#fff" stroke={SLATE} strokeWidth={4} />
        <text x={SLOT_X(i) + 60} y={222} fontFamily={NUNITO} fontWeight={900} fontSize={96} fill={col} opacity={o * (sample > 0 ? 1 : 0)} textAnchor="middle" dominantBaseline="central">{txt[i]}</text>
      </g>
    ))}
  </g>
);

const Strip: React.FC<{ o?: number; lo?: number; hi?: number; barColor?: string; bar?: number; label?: string; labelO?: number }> = ({ o = 1, lo = 2, hi = 9, barColor = BLU, bar = 0, label, labelO = 0 }) => (
  <g opacity={o}>
    {Array.from({ length: 10 }, (_, d) => {
      const inb = bar > 0 && d >= lo && d <= hi;
      return (
        <g key={d}>
          <rect x={SX + d * 80} y={SY} width={76} height={76} rx={10} fill={inb ? barColor : '#fff'} fillOpacity={inb ? 0.3 : 1} stroke={inb ? barColor : C.line} strokeWidth={inb ? 5 : 3} />
          <text x={SX + d * 80 + 38} y={SY + 40} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={C.ink} textAnchor="middle" dominantBaseline="central">{d}</text>
        </g>
      );
    })}
    {bar > 0 && <rect x={SX + lo * 80} y={SY + 88} width={(hi - lo + 1) * 80 - 4} height={16} rx={8} fill={barColor} opacity={bar} />}
    {label && <Txt x={SX + (lo * 80 + (hi + 1) * 80) / 2} y={SY + 140} t={label} color={barColor} size={50} o={labelO} />}
  </g>
);

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Digits txt={['0', '5', '2', '7']} />
        <Strip o={F(f, at(scene, 1, 0.1))} bar={0} />
      </Stage>
      <QCard x={1000} y={130} w={860} start={at(scene, 1, 0.1)}>
        <div style={{ fontWeight: 800 }}>
          <div>How many 4-digit codes have</div>
          <div style={{ color: BLU, opacity: F(f, at(scene, 1, 0.35)) }}>smallest digit exactly 2</div>
          <div style={{ color: AMB, opacity: F(f, at(scene, 1, 0.65)) }}>largest digit exactly 7</div>
        </div>
      </QCard>
      <Chips x={160} y={520} items={CH3.map((label, i) => ({ label, start: at(scene, 2, 0.3 + i * 0.1) }))} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <Pause scene={scene} q="Smallest 2, largest 7?" chipsX={900} chips={CH3.map((label) => ({ label, start: -10 }))} fig={<Stage><Digits txt={['0', '5', '2', '7']} /><Strip /></Stage>} />
);

// ex3-solve is split in four scenes (setup, bad codes, good codes, wrong choices) that share this figure.
// `base` = global index of the scene's first line (0..15); lines before it count as long past, lines after it as far future.
const E3: React.FC<{ scene: Scene; base: number }> = ({ scene, base }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => (i < base ? -1e6 : i >= base + scene.lines.length ? 1e9 : at(scene, i - base, t));
  // bar state over the lines
  let lo = 2, hi = 9, col = BLU, label: string | undefined, labelT = L(2, 0.3);
  if (f >= L(1, 0.1)) hi = 7;
  if (f >= L(2, 0)) { lo = 2; hi = 7; col = GRN; label = '6 choices'; labelT = L(2, 0.25); }
  if (f >= L(5, 0)) { lo = 3; hi = 7; col = BLU; label = '5 choices'; labelT = L(5, 0.15); }
  if (f >= L(6, 0)) { lo = 2; hi = 6; col = AMB; label = '5 choices'; labelT = L(6, 0.15); }
  if (f >= L(7, 0)) { lo = 3; hi = 6; col = VIO; label = '4 choices'; labelT = L(7, 0.15); }
  const barO = f >= L(8, 0) ? 1 - F(f, L(8, 0), 10) : F(f, L(0, 0.55), 10);
  const n = f >= L(7, 0) ? '4' : f >= L(5, 0) ? '5' : f >= L(2, 0) ? '6' : '';
  const digitsCol = f >= L(7, 0) ? VIO : f >= L(6, 0) ? AMB : f >= L(5, 0) ? BLU : GRN;
  const slotsO = f >= L(8, 0) ? 1 - F(f, L(8, 0), 10) : 1;
  const diag = F(f, L(4, 0.3), 14);
  const rowOut = L(10, 0.5);
  const l11 = F(f, L(10, 0.3), 14);
  const rev = L(11, 0.83);
  const flashRed = bump(f, L(12, 0.35), L(12, 0.75));
  const pulseV = bump(f, L(15, 0.3), L(15, 0.8));
  const lensCol = flashRed > 0 ? RED : VIO;
  return (
    <>
      <Stage>
        <Digits txt={[n, n, n, n]} col={digitsCol} o={slotsO} />
        <Txt x={SLOT_X(0)} y={126} t="choices per digit" color={C.muted} size={38} anchor="start" o={F(f, L(2, 0.5), 10) * slotsO} />
        <Strip lo={lo} hi={hi} barColor={col} bar={barO} label={label} labelO={F(f, labelT, 10) * (1 - F(f, L(8, 0), 10))} />
        {/* tags on the 2 and the 7 */}
        <g opacity={F(f, L(0, 0.55), 10) * (1 - F(f, L(1, 0.0), 6))}>
          <rect x={SX + 2 * 80 - 66} y={SY + 120} width={250} height={54} rx={27} fill={BLU} />
          <Txt x={SX + 2 * 80 + 59} y={SY + 147} t="must use a 2" color="#fff" size={34} halo={false} />
        </g>
        <g opacity={F(f, L(1, 0.55), 10) * (1 - F(f, L(2, 0.0), 6))}>
          <rect x={SX + 7 * 80 - 86} y={SY + 120} width={250} height={54} rx={27} fill={AMB} />
          <Txt x={SX + 7 * 80 + 39} y={SY + 147} t="must use a 7" color="#fff" size={34} halo={false} />
        </g>
        {diag > 0 && (
          <g opacity={diag}>
            <TwoCircles uid="e3" box={E3BOX} A={E3A} B={E3B} boxO={1} a={F(f, L(5, 0.3), 14)} b={F(f, L(6, 0.3), 14)} lens={F(f, L(7, 0.3), 12)} lensColor={lensCol} union={F(f, L(9, 0.4), 14) * (1 - l11)} unionColor={RED} good={l11} />
            <Txt x={E3BOX.x + 20} y={E3BOX.y + 30} t={f >= L(3, 0.7) ? 'digits 2–7: 1296' : 'digits 2–7'} color={SLATE} size={44} anchor="start" o={F(f, L(3, 0.2), 10)} />
            <Txt x={1230} y={540} t="no 2" color={BLU} size={48} o={F(f, L(5, 0.15))} />
            <Txt x={1600} y={540} t="no 7" color={AMB} size={48} o={F(f, L(6, 0.15))} />
            <Txt x={1190} y={410} t="no 2: 625" color={BLU} size={44} o={F(f, L(5, 0.76))} />
            <Txt x={1640} y={410} t="no 7: 625" color={AMB} size={44} o={F(f, L(6, 0.75))} />
            <Txt x={1415} y={600} t="256" color={VIO} size={44} haloColor="#fff" o={F(f, L(7, 0.83))} />
            <Txt x={1830} y={800} t="bad = 994" color={RED} size={48} anchor="end" o={F(f, L(9, 0.56)) * (1 - F(f, L(11, 0.0), 8))} />
            <Txt x={1415} y={800} t={pulseV > 0 ? 'bad codes' : 'no 2, no 7'} color={VIO} size={pulseV > 0 ? 44 : 38} o={F(f, L(7, 0.5))} />
          </g>
        )}
      </Stage>
      <Chip x={1425} y={255} start={L(4, 0.45)} out={L(10, 0)} color={RED} size={44}>no 2 OR no 7 = bad</Chip>
      <Chip x={1425} y={255} start={L(10, 0.4)} out={L(11, 0.0)} color={C.green} size={44}>neither = good</Chip>
      <Row x={560} y={570} start={L(3, 0.3)} out={rowOut} tex="6^4 = 36 \times 36 =" res="1296" resAt={L(3, 0.7)} size={56} />
      <Row x={560} y={650} start={L(5, 0.4)} out={L(8, 0.0)} tex="5^4 = 25 \times 25 =" res={tA('625')} resAt={L(5, 0.76)} size={56} />
      <Row x={560} y={730} start={L(7, 0.4)} out={L(8, 0.0)} tex="4^4 = 16 \times 16 =" res={tBoth('256')} resAt={L(7, 0.83)} size={56} />
      <Row x={560} y={650} start={L(8, 0.45)} out={rowOut} tex={`${tA('625')} + ${tB('625')} =`} res="1250" resAt={L(8, 0.82)} size={56} />
      <Row x={560} y={730} start={L(9, 0.3)} out={rowOut} tex={`1250 - ${tBoth('256')} =`} res={tU('994')} resAt={L(9, 0.56)} size={56} />
      <Row x={560} y={540} start={L(11, 0.45)} out={L(12, 0.3)} tex="1296 - 994 =" res="{\color{#21c45d}302}" resAt={rev} size={64} />
      <Answer x={560} y={720} start={rev} value="302" size={110} out={L(12, 0.3)} />
      <Confetti x={560} y={680} start={rev + 4} seed={5} />
      <Chime at={L(11, 0.97)} />
      {/* wrong choices */}
      <Chips
        x={900}
        y={140}
        out={undefined}
        items={CH3.map((label, i) => ({
          label,
          start: L(11, 0.7),
          right: i === 2 ? L(11, 0.92) : undefined,
          dim: i === 0 ? L(12, 0.1) : i === 3 ? L(13, 0.1) : i === 4 ? L(14, 0.1) : i === 1 ? L(15, 0.1) : undefined,
        }))}
        tags={{
          0: { text: 'twice', start: L(12, 0.3) },
          3: { text: '− 625', start: L(13, 0.3) },
          4: { text: '− 256', start: L(14, 0.3) },
          1: { text: 'both', start: L(15, 0.3) },
        }}
      />
      <Row x={560} y={510} start={L(12, 0.25)} out={L(13, 0.0)} tex="1296 - 625 - 625 =" res="{\color{#ef4343}46}" resAt={L(12, 0.58)} size={56} />
      <Row x={560} y={510} start={L(13, 0.3)} out={L(14, 0.0)} tex="1296 - 625 =" res="{\color{#ef4343}671}" resAt={L(13, 0.58)} size={56} />
      <Row x={560} y={510} start={L(14, 0.3)} out={L(15, 0.0)} tex="1296 - 256 =" res="{\color{#ef4343}1040}" resAt={L(14, 0.55)} size={56} />
      <Chip x={560} y={600} start={L(12, 0.7)} out={L(13, 0.0)} color={RED} size={44}>both thrown out twice</Chip>
    </>
  );
};
export const Ex3Setup: SceneComponent = ({ scene }) => <E3 scene={scene} base={0} />;
export const Ex3Bad: SceneComponent = ({ scene }) => <E3 scene={scene} base={4} />;
export const Ex3Good: SceneComponent = ({ scene }) => <E3 scene={scene} base={10} />;
export const Ex3Wrong: SceneComponent = ({ scene }) => <E3 scene={scene} base={12} />;
void [tBoth, Chime, Mark, GRN];
