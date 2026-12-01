import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { BrandMark, SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark, Pill, Text } from '../../lib/ui';

export const SLUG = '2026-11-30-unbreakable-card-orders';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary;
const V = C.violet;
const R = C.red;
const OK = C.green;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- card geometry (px on the 1920x1080 frame) ----------
const X0 = 80;
const DX = 140;
const Y0 = 140;
const CW = 120;
const CH = 160;
const gx = (k: number) => 70 + DX * k; // centre of the gap after card k (k = 1..5)
type Order = number[];
type Orders = [number, Order][]; // [start frame, order]: cards slide to the new slots

const slotPos = (orders: Orders, d: number, f: number) => {
  let i = 0;
  while (i + 1 < orders.length && orders[i + 1][0] <= f) i++;
  const cur = orders[i][1].indexOf(d);
  if (i === 0) return cur;
  const prev = orders[i - 1][1].indexOf(d);
  return prev + (cur - prev) * ease(f, orders[i][0], 16);
};

const SvgCard: React.FC<{ x: number; y: number; d?: number; w?: number; h?: number; fs?: number; fill?: string; dop?: number; op?: number; stroke?: string; sw?: number }> = ({
  x, y, d, w = CW, h = CH, fs = 72, fill = C.card, dop = 1, op = 1, stroke = C.ink, sw = 3,
}) => (
  <g opacity={op}>
    <rect x={x} y={y} width={w} height={h} rx={w * 0.12} fill={fill} stroke={stroke} strokeWidth={sw} />
    {d !== undefined && dop > 0 && (
      <text x={x + w / 2} y={y + h / 2 + 2} fontFamily={NUNITO} fontWeight={800} fontSize={fs} fill={C.ink} opacity={dop} textAnchor="middle" dominantBaseline="middle">
        {d}
      </text>
    )}
  </g>
);

/** The main six-card row. Cards slide between slots; `digitOp` can blank a digit, `fill` tints a card. */
const CardRow: React.FC<{ orders: Orders; y?: number; blank?: boolean; digitOp?: (d: number, f: number) => number; fill?: (d: number, f: number) => string | undefined; op?: number; pulse?: number }> = ({
  orders, y = Y0, blank, digitOp, fill, op = 1, pulse = 0,
}) => {
  const f = useCurrentFrame();
  const ds = orders[0][1];
  return (
    <g opacity={op}>
      {ds.map((d) => {
        const p = slotPos(orders, d, f);
        const sc = 1 + 0.07 * Math.sin(pulse * Math.PI) * 1;
        const x = X0 + DX * p;
        return (
          <g key={d} transform={`translate(${x + CW / 2} ${y + CH / 2}) scale(${sc}) translate(${-(x + CW / 2)} ${-(y + CH / 2)})`}>
            <SvgCard x={x} y={y} d={d} fill={fill?.(d, f) ?? C.card} dop={blank ? 0 : digitOp ? digitOp(d, f) : 1} />
          </g>
        );
      })}
    </g>
  );
};

const Wash: React.FC<{ x1: number; x2: number; color: string; op: number; y?: number }> = ({ x1, x2, color, op, y = Y0 }) =>
  op <= 0 ? null : <rect x={x1} y={y - 12} width={x2 - x1} height={CH + 24} rx={18} fill={color} opacity={op * 0.16} />;

/** Green cut line in gap k, drawn top to bottom. */
const Cut: React.FC<{ k: number; p: number; op?: number; color?: string; y?: number }> = ({ k, p, op = 1, color = G, y = Y0 }) =>
  p <= 0 ? null : (
    <g opacity={op}>
      <line x1={gx(k)} y1={y - 20} x2={gx(k)} y2={y - 20 + (CH + 40) * p} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <path d={`M ${gx(k) - 11} ${y - 40} L ${gx(k) + 11} ${y - 40} L ${gx(k)} ${y - 20} Z`} fill={color} opacity={p} />
    </g>
  );

const Dash: React.FC<{ k: number; op: number; y?: number }> = ({ k, op, y = Y0 }) =>
  op <= 0 ? null : <line x1={gx(k)} y1={y - 20} x2={gx(k)} y2={y + CH + 20} stroke={C.muted} strokeWidth={4} strokeDasharray="10 9" opacity={op * 0.8} />;

const XBadge: React.FC<{ x: number; y: number; p: number; r?: number }> = ({ x, y, p, r = 20 }) =>
  p <= 0 ? null : (
    <g opacity={Math.min(1, p * 1.5)} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * p})`}>
      <circle r={r} fill="#fff" stroke={R} strokeWidth={4} />
      <path d={`M ${-r * 0.42} ${-r * 0.42} L ${r * 0.42} ${r * 0.42} M ${r * 0.42} ${-r * 0.42} L ${-r * 0.42} ${r * 0.42}`} stroke={R} strokeWidth={5} strokeLinecap="round" />
    </g>
  );

const TickBadge: React.FC<{ x: number; y: number; p: number; r?: number }> = ({ x, y, p, r = 20 }) =>
  p <= 0 ? null : (
    <g opacity={Math.min(1, p * 1.5)} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * p})`}>
      <circle r={r} fill={OK} />
      <path d={`M ${-r * 0.5} ${r * 0.05} L ${-r * 0.1} ${r * 0.45} L ${r * 0.55} ${-r * 0.4}`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

const Label: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; op?: number; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({
  x, y, w = 500, size = 44, color = C.ink, op = 1, weight = 800, align = 'center', children,
}) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.3, opacity: op, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );

const Mini: React.FC<{ x: number; y: number; ds: number[]; op?: number; fill?: string; stroke?: string }> = ({ x, y, ds, op = 1, fill, stroke }) => (
  <g opacity={op}>
    {ds.map((d, i) => (
      <SvgCard key={i} x={x + 82 * i} y={y} d={d} w={72} h={96} fs={52} fill={fill} stroke={stroke} />
    ))}
  </g>
);

/** A maths line on the right panel (one idea per row, nowrap). */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number }> = ({ x, y, tex, start, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${OK}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const FadeBox: React.FC<{ start?: number; out?: number; children: React.ReactNode }> = ({ start = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <div style={{ opacity: o }}>{children}</div>;
};

// ---------- table of unbreakable counts ----------
const Table: React.FC<{ x: number; y: number; vals: string[]; starts: (number | null)[]; hdr: number; size?: number; step?: number; w?: number; hl?: number }> = ({
  x, y, vals, starts, hdr, size = 56, step = 100, w = 660, hl,
}) => {
  const f = useCurrentFrame();
  const hs = Math.max(28, size * 0.62);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: ease(f, hdr, 12) }}>
      <div style={{ display: 'flex', fontSize: hs, fontWeight: 800, color: C.muted, borderBottom: `4px solid ${C.line}`, paddingBottom: 6 }}>
        <div style={{ width: w * 0.36 }}>cards</div>
        <div>unbreakable</div>
      </div>
      {vals.map((v, i) => {
        const s = starts[i];
        const p = s === null ? 0 : ease(f, s, 12);
        const glow = hl === i ? 1 : 0;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', height: step, fontSize: size, fontWeight: 900, borderBottom: `2px solid ${C.line}`, background: glow ? C.primarySoft : 'transparent', borderRadius: 10 }}>
            <div style={{ width: w * 0.36, paddingLeft: 24, color: C.muted }}>{i + 1}</div>
            <div style={{ color: C.ink, opacity: p, transform: `scale(${0.8 + 0.2 * p})`, transformOrigin: 'left center' }}>{v}</div>
            {p < 1 && <div style={{ position: 'absolute', marginLeft: w * 0.36 + 24, width: 48, height: 6, background: C.line, borderRadius: 3, opacity: 1 - p }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question ----------
const Prompt: React.FC<{ x: number; y: number; w: number; size?: number; marks?: [number, number]; op?: number }> = ({ x, y, w, size = 44, marks, op = 1 }) => {
  const Mk: React.FC<{ on: number | undefined; children: React.ReactNode }> = ({ on, children }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  const t = (s: string) => <Tex tex={s} size={size} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '34px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: op }}>
      Six cards numbered {t('1')} to {t('6')} are laid in a row. For how many of the {t('720')} orders is there no {t('k')} with {t('1\\le k\\le 5')} such that{' '}
      <Mk on={marks?.[0]}>the first {t('k')} cards</Mk> are <Mk on={marks?.[1]}>exactly the cards {t('1, 2, \\ldots, k')} in some order</Mk>?
    </div>
  );
};

const CHOICE_VALS = ['348', '455', '461', '467', '600'];

const ChoiceChips: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; checkC?: number; size?: number }> = ({ x, y, start, pulse, checkC, size = 44 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CHOICE_VALS.map((v, i) => {
        const pl = pulse ? pulse(i) : 0;
        const win = checkC !== undefined && i === 2 ? ease(f, checkC, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'relative', background: win ? OK : C.card, color: win ? '#fff' : C.ink, borderRadius: 18, padding: '12px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: pl ? `5px solid ${G}` : 'none', transform: `${fadeUp(f, start(i), 10).transform} scale(${1 + 0.1 * pl})` }}>
            <span style={{ color: win ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
            {win > 0 && <svg width={44} height={44} viewBox="0 0 54 54" style={{ position: 'absolute', right: -14, top: -22 }}><circle cx={27} cy={27} r={27} fill={OK} stroke="#fff" strokeWidth={4} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
          </div>
        );
      })}
    </div>
  );
};

const pulseWin = (f: number, a: number, b: number) => {
  if (f < a || f > b) return 0;
  return Math.sin(((f - a) / (b - a)) * Math.PI);
};

// ---------- scenes ----------
const R1: Order = [2, 4, 1, 6, 3, 5];
const ID: Order = [1, 2, 3, 4, 5, 6];
const R3: Order = [3, 1, 2, 5, 6, 4];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sx = at(scene, 0, 0.78);
  const strike = ease(f, sx, 10);
  return (
    <>
      <Stage>
        {range(5).map((i) => <Dash key={i} k={i + 1} op={1} />)}
        <CardRow orders={[[0, R1]]} />
      </Stage>
      <Label x={80} y={370} w={820} size={52} align="left" op={ease(f, 20, 12)}>Six cards, 720 orders.</Label>
      <Label x={80} y={450} w={820} size={44} align="left" color={C.muted} op={ease(f, 40, 12)}>Any clean breaks in this one?</Label>
      <Label x={1000} y={170} w={800} size={44} align="left" color={R} op={ease(f, 8, 12)}>The trap</Label>
      <div style={{ position: 'absolute', left: 1000, top: 240, ...fadeUp(f, 8) }}>
        <Tex tex={'720 - 372 = 348\\,?'} size={72} color={R} />
        <div style={{ position: 'absolute', left: -8, top: 38, height: 9, width: 590 * strike, background: R, borderRadius: 5 }} />
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pul = (i: number) => {
    const k = i < 2 ? 4 : i < 4 ? 5 : 6;
    const a = at(scene, k, 0.05 + 0.4 * (i < 2 ? i : i < 4 ? i - 2 : 0));
    return pulseWin(f, a, a + 22);
  };
  const row = pulseWin(f, at(scene, 1, 0.3), at(scene, 1, 0.3) + 30);
  return (
    <>
      <Stage>
        <CardRow orders={[[0, R1]]} pulse={row} />
      </Stage>
      <div style={{ opacity: fadeTo(f, 4, 0, 12), position: 'absolute', left: 1000, top: 240 }}>
        <Tex tex={'720 - 372 = 348\\,?'} size={72} color={R} />
        <div style={{ position: 'absolute', left: -8, top: 38, height: 9, width: 590, background: R, borderRadius: 5 }} />
      </div>
      <Prompt x={100} y={370} w={1720} size={46} marks={[at(scene, 3, 0.1), at(scene, 3, 0.5)]} op={ease(f, 0, 14)} />
      <ChoiceChips x={100} y={700} start={(i) => at(scene, 4, 0.05 + i * 0.1)} pulse={pul} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slideBack = at(scene, 3, 0);
  const orders: Orders = [[0, R1], [6, R3], [slideBack, R1]];
  const cut3 = ease(f, at(scene, 1, 0.1), 16) * (1 - ease(f, slideBack - 14, 10));
  const dashOp = ease(f, at(scene, 2, 0.1), 12);
  const dashFade = 1 - ease(f, slideBack - 14, 10);
  const wash = ease(f, at(scene, 1, 0.1), 12) * (1 - ease(f, slideBack - 14, 10));
  const brace = ease(f, at(scene, 0, 0.55), 14) * (1 - ease(f, at(scene, 2, 0.0), 10));
  const xs = range(5).map((i) => ease(f, at(scene, 3, 0.05 + i * 0.1), 8));
  const kOp = (i: number) => ease(f, at(scene, 2, 0.15 + i * 0.1), 8) * dashFade;
  return (
    <>
      <Stage>
        <Wash x1={70} x2={gx(3) - 4} color={G} op={wash} />
        <Wash x1={gx(3) + 4} x2={910} color={V} op={wash} />
        {range(5).map((i) => <Dash key={i} k={i + 1} op={Math.max(dashOp * dashFade, ease(f, slideBack, 10)) * (i === 2 && f > at(scene, 1, 0.1) && f < slideBack ? 0 : 1)} />)}
        <CardRow orders={orders} />
        <Cut k={3} p={cut3} />
        {range(5).map((i) => <XBadge key={i} x={gx(i + 1)} y={Y0 + CH / 2} p={xs[i]} />)}
        <g opacity={brace}>
          <path d={`M ${X0} ${Y0 + CH + 26} L ${X0} ${Y0 + CH + 44} L ${X0 + 3 * DX - 20} ${Y0 + CH + 44} L ${X0 + 3 * DX - 20} ${Y0 + CH + 26}`} stroke={G} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      <Label x={X0} y={Y0 + CH + 56} w={400} size={52} color={G} align="center" op={brace}>
        <Tex tex={'\\{1,2,3\\}'} size={56} color={G} />
      </Label>
      <Label x={gx(3) + 18} y={56} w={280} size={44} color={G} align="left" op={ease(f, at(scene, 1, 0.2), 10) * (1 - ease(f, at(scene, 2, 0.1), 8))}>clean break</Label>
      {range(5).map((i) => (
        <Label key={i} x={gx(i + 1) - 80} y={Y0 + CH + 34} w={160} size={48} color={i === 2 ? G : C.muted} op={kOp(i)}>
          <Tex tex={`k=${i + 1}`} size={40} color={i === 2 ? G : C.muted} />
        </Label>
      ))}
      <Label x={80} y={420} w={820} size={40} color={C.muted} align="left" op={ease(f, at(scene, 2, 0.45), 12) * dashFade}>
        A break needs cards on both sides, so no line at the ends.
      </Label>
      <Pill x={80} y={Y0 + CH + 74} color={G} style={{ opacity: ease(f, at(scene, 3, 0.7), 10), fontSize: 46 }}>unbreakable</Pill>
    </>
  );
};

const Try: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <CardRow orders={[[0, R1]]} />
      {range(5).map((i) => <XBadge key={i} x={gx(i + 1)} y={Y0 + CH / 2} p={1} />)}
    </Stage>
    <Prompt x={80} y={380} w={920} size={38} />
    <Countdown scene={scene} seconds={5} x={1440} y={540} tick={TICK} />
  </>
);

// ----- Solution 1: first break -----
const SolFirst: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = at(scene, 1, 0);
  const t3 = at(scene, 2, 0);
  const t4 = at(scene, 3, 0);
  const t5 = at(scene, 4, 0);
  const orders: Orders = [[0, R1], [t2 + 4, ID], [t3, R3]];
  // all five cuts light (L2), then only the first stays lit
  const all = range(5).map((i) => ease(f, at(scene, 1, 0.08 + i * 0.07), 12));
  const dim = ease(f, at(scene, 1, 0.55), 12);
  const toL3 = ease(f, t3 - 6, 10);
  const cutOp = (i: number) => (i === 0 ? 1 : 1 - dim * 0.85) * (1 - toL3);
  const cut3 = ease(f, t3 + 10, 14);
  const blankOp = (d: number) => (d >= 4 ? 1 - ease(f, t3 + 4, 14) : 1);
  const tintV = (d: number) => (d >= 4 ? `rgba(123,97,255,${0.16 * ease(f, t3 + 4, 14)})` : undefined);
  const fillFn = (d: number) => (d >= 4 && f >= t3 ? V + Math.round(255 * 0.16).toString(16).padStart(2, '0') : undefined);
  void tintV;
  return (
    <>
      <Stage>
        <Wash x1={70} x2={gx(3) - 4} color={G} op={cut3} />
        <Wash x1={gx(3) + 4} x2={910} color={V} op={cut3} />
        <CardRow orders={orders} digitOp={blankOp} fill={fillFn} />
        {range(5).map((i) => <Cut key={i} k={i + 1} p={all[i]} op={cutOp(i)} />)}
        <Cut k={3} p={cut3} />
        <XBadge x={gx(1)} y={Y0 + CH / 2} p={ease(f, at(scene, 3, 0.25), 8)} />
        <XBadge x={gx(2)} y={Y0 + CH / 2} p={ease(f, at(scene, 3, 0.45), 8)} />
      </Stage>
      <Label x={gx(1) - 90} y={Y0 + CH + 34} w={180} size={44} color={G} op={ease(f, at(scene, 1, 0.6), 10) * (1 - toL3)}>FIRST</Label>
      <Label x={gx(3) - 140} y={Y0 + CH + 86} w={280} size={40} color={G} op={ease(f, t3 + 14, 10)}>first break</Label>
      <Label x={X0 + 3 * DX + 20} y={Y0 + CH + 36} w={400} size={40} color={V} op={ease(f, at(scene, 2, 0.7), 12) * (1 - ease(f, t5, 10)) + ease(f, t5 + 10, 10)}>
        {f < t5 + 8 ? '4, 5, 6 any order' : 'any order'}
      </Label>
      <Label x={X0 - 10} y={Y0 + CH + 36} w={440} size={40} color={G} op={ease(f, t5 + 10, 10)}>unbreakable row of 3</Label>
      <Label x={80} y={Y0 + CH + 150} w={820} size={42} color={R} align="left" op={ease(f, at(scene, 3, 0.55), 12)}>
        No break here, or it would come first.
      </Label>
      <Eq x={980} y={140} tex={'\\text{answer} = 720 -'} start={at(scene, 0, 0.55)} size={54} />
      <Eq x={980} y={220} tex={'(\\text{orders with a break})'} start={at(scene, 0, 0.7)} size={54} />
      <Eq x={980} y={360} tex={'\\text{first break after } 3 \\text{ cards}'} start={t3 + 8} size={52} color={G} />
    </>
  );
};

// ----- Solution 1: the table -----
const TBL_VALS = ['1', '1', '3', '13', '71'];
const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [at(scene, 1, 0.6), at(scene, 2, 0.75), at(scene, 3, 0.9), at(scene, 7, 0.6), at(scene, 9, 0.8)];
  const hl = starts.reduce((a, s, i) => (f >= s ? i : a), -1);
  const L = (i: number) => at(scene, i, 0);
  const lists = (i: number) => ease(f, L(i), 10);
  const out4 = L(4);
  const out9 = L(9);
  const rowCol = (l: number, r: string) => `${col(G, l + '')}\\cdot${col(V, r)}`;
  return (
    <>
      <Table x={1000} y={130} vals={TBL_VALS} starts={starts} hdr={0} size={60} step={104} hl={hl >= 0 ? hl : undefined} />
      <Stage>
        {/* L2: one card */}
        <g opacity={lists(1) * (1 - ease(f, L(2), 8))}>
          <Mini x={X0} y={230} ds={[1]} />
        </g>
        {/* L3: two cards */}
        <g opacity={lists(2) * (1 - ease(f, L(3), 8))}>
          <Mini x={X0} y={200} ds={[1, 2]} />
          <XBadge x={X0 + 190} y={248} p={ease(f, at(scene, 2, 0.35), 8)} />
          <Mini x={X0} y={340} ds={[2, 1]} />
          <TickBadge x={X0 + 190} y={388} p={ease(f, at(scene, 2, 0.55), 8)} />
        </g>
        {/* L4: three cards */}
        <g opacity={lists(3) * (1 - ease(f, L(4), 8))}>
          {[[2, 3, 1], [3, 1, 2], [3, 2, 1]].map((r, i) => (
            <g key={i}>
              <Mini x={X0} y={200 + i * 130} ds={r} op={ease(f, at(scene, 3, 0.2 + i * 0.22), 8)} />
              <TickBadge x={X0 + 290} y={248 + i * 130} p={ease(f, at(scene, 3, 0.3 + i * 0.22), 8)} />
            </g>
          ))}
          {[[1, 2, 3], [1, 3, 2], [2, 1, 3]].map((r, i) => (
            <g key={i} opacity={0.4}>
              <Mini x={X0 + 460} y={200 + i * 130} ds={r} op={ease(f, at(scene, 3, 0.85 + i * 0.03), 8)} />
              <XBadge x={X0 + 460 + 290} y={248 + i * 130} p={ease(f, at(scene, 3, 0.88 + i * 0.03), 8)} />
            </g>
          ))}
        </g>
      </Stage>
      <Label x={X0 + 100} y={240} w={500} size={40} color={C.muted} align="left" op={lists(1) * (1 - ease(f, L(2), 8))}>nowhere to cut</Label>
      <Label x={X0 + 230} y={218} w={500} size={40} color={R} align="left" op={ease(f, at(scene, 2, 0.35), 8) * (1 - ease(f, L(3), 8))}>break after 1</Label>
      {/* L5-L9: four cards */}
      <FadeBox start={L(4)} out={out9}>
        <Eq x={80} y={150} tex={'4! = 24'} start={L(4) + 4} size={68} />
        <Label x={80} y={250} w={820} size={42} color={C.muted} align="left" op={ease(f, L(4) + 14, 10)}>minus each first-break group</Label>
        <Eq x={80} y={340} tex={rowCol(1, '3!') + ' = 6'} start={at(scene, 5, 0.55)} size={58} />
        <Eq x={80} y={430} tex={rowCol(1, '2!') + ' = 2'} start={at(scene, 6, 0.55)} size={58} />
        <Eq x={80} y={520} tex={rowCol(3, '1!') + ' = 3'} start={at(scene, 7, 0.4)} size={58} />
        <Label x={380} y={355} w={520} size={38} color={C.muted} align="left" op={ease(f, at(scene, 5, 0.55), 10)}>after 1 card</Label>
        <Label x={380} y={445} w={520} size={38} color={C.muted} align="left" op={ease(f, at(scene, 6, 0.55), 10)}>after 2 cards</Label>
        <Label x={380} y={535} w={520} size={38} color={C.muted} align="left" op={ease(f, at(scene, 7, 0.4), 10)}>after 3 cards</Label>
        <Eq x={80} y={650} tex={'24 - 6 - 2 - 3 = 13'} start={at(scene, 7, 0.7)} size={66} color={G} />
      </FadeBox>
      {/* L10: five cards */}
      <FadeBox start={L(9)}>
        <Label x={80} y={150} w={820} size={42} color={C.muted} align="left" op={ease(f, L(9) + 4, 10)}>five cards: 5! = 120</Label>
        <Eq x={80} y={230} tex={`120 - ${col(G, '1')}\\cdot24 - ${col('#f59f0a', '1\\cdot6')}`} start={L(9) + 12} size={60} />
        <Eq x={80} y={320} tex={`{-}\\,${col('#f59f0a', '3\\cdot2')} - ${col(G, '13')}\\cdot1`} start={at(scene, 9, 0.45)} size={60} />
        <Eq x={80} y={410} tex={'= 71'} start={at(scene, 9, 0.75)} size={72} color={G} />
      </FadeBox>
    </>
  );
};

// ----- Solution 1: six cards -----
const SolSix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stepsAt = [at(scene, 1, 0.1), at(scene, 1, 0.55), at(scene, 2, 0.15), at(scene, 2, 0.6), at(scene, 3, 0.05)];
  const cutK = stepsAt.reduce((a, s, i) => (f >= s ? i + 1 : a), 0);
  const settle = (k: number) => ease(f, stepsAt[k - 1], 8);
  // cut hops: show cut k with fade-in; previous ones fade out
  const cutOp = (k: number) => (cutK === k ? settle(k) : 0);
  const washL = (k: number) => cutOp(k);
  const y0 = 205;
  const stp = 76;
  const H = (s: string) => s;
  void H;
  const rows: [string, number][] = [
    [`${col(G, '1')}\\times${col(V, '120')} = 120`, at(scene, 1, 0.1)],
    [`${col(G, '1')}\\times${col(V, '24')} = 24`, at(scene, 1, 0.55)],
    [`${col(G, '3')}\\times${col(V, '6')} = 18`, at(scene, 2, 0.15)],
    [`${col(G, '13')}\\times${col(V, '2')} = 26`, at(scene, 2, 0.6)],
    [`${col(G, '71')}\\times${col(V, '1')} = 71`, at(scene, 3, 0.05)],
  ];
  const ansT = at(scene, 4, 0.55);
  return (
    <>
      <Stage>
        {range(5).map((i) => (
          <g key={i}>
            <Wash x1={70} x2={gx(i + 1) - 4} color={G} op={washL(i + 1)} />
            <Wash x1={gx(i + 1) + 4} x2={910} color={V} op={washL(i + 1)} />
          </g>
        ))}
        <CardRow orders={[[0, ID]]} />
        {range(5).map((i) => <Cut key={i} k={i + 1} p={cutOp(i + 1)} />)}
      </Stage>
      <Label x={X0} y={Y0 + CH + 40} w={820} size={44} color={C.muted} align="left" op={ease(f, 8, 10)}>
        <span style={{ color: G }}>left</span> orders × <span style={{ color: V }}>right</span> orders
      </Label>
      <Eq x={980} y={140} tex={'\\text{left count}\\times\\text{right orders}'} start={4} size={42} />
      {rows.map(([t, s], i) => <Eq key={i} x={980} y={y0 + i * stp} tex={t} start={s + 4} size={56} />)}
      <Eq x={980} y={y0 + 5 * stp + 14} tex={'120+24+18+26+71 = 259'} start={at(scene, 3, 0.55)} size={50} />
      <Eq x={980} y={y0 + 5 * stp + 114} tex={'720 - 259 = 461'} start={ansT} size={66} color={OK} />
      <Boxed x={960} y={y0 + 5 * stp + 98} w={660} h={110} start={ansT + 10} />
      <ChoiceChips x={80} y={470} start={() => at(scene, 4, 0.0)} checkC={ansT + 14} />
      <Chime start={at(scene, 4, 0.9)} />
    </>
  );
};

// ----- Solution 2: inclusion-exclusion -----
const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const digits = ease(f, L(1, 0.05), 12);
  // cut schedule: [frame, gaps lit]
  const sched: [number, number[]][] = [
    [0, []],
    [L(0, 0.35), [2, 3, 5]],
    [L(1, 0.05), [2, 4]],
    [L(2, 0.08), [1]],
    [L(2, 0.28), [2]],
    [L(2, 0.46), [3]],
    [L(2, 0.64), [4]],
    [L(2, 0.82), [5]],
    [L(3, 0.1), [1, 2]],
    [L(3, 0.45), [1, 3]],
    [L(4, 0.1), [2, 4]],
    [L(5, 0.1), [1, 2, 3]],
    [L(5, 0.5), [1, 2, 4]],
    [L(6, 0.1), [1, 2, 3, 4]],
    [L(6, 0.6), [1, 2, 3, 4, 5]],
    [L(7, 0), []],
  ];
  let cur: number[] = [];
  let curT = 0;
  for (const [s, g] of sched) if (f >= s) { cur = g; curT = s; }
  const pOf = (k: number) => (cur.includes(k) ? ease(f, curT, 10) : 0);
  const outP = (k: number) => 0;
  void outP;
  const bounds = [0, ...cur, 6];
  const pieces = range(bounds.length - 1).map((i) => [bounds[i], bounds[i + 1]] as const);
  const pieceOp = ease(f, curT + 4, 10);
  const pairs = ease(f, L(1, 0.3), 12) * (1 - ease(f, L(2, 0), 8));
  const chips: [string, number][] = [
    ['1 break: 372', L(2, 0.9)],
    ['2 breaks: 152', L(4, 0.95)],
    ['3 breaks: 48', L(5, 0.95)],
    ['4 breaks: 10', L(6, 0.5)],
    ['5 breaks: 1', L(6, 0.9)],
  ];
  const termsT = [L(7, 0.05), L(7, 0.4), L(7, 0.75), L(8, 0.1), L(8, 0.3), L(8, 0.5)];
  const eqT = L(8, 0.85);
  const T = (sign: string, n: string, c: string) => `${col(c, sign)}\\,${n}`;
  const terms = ['720', T('-', '372', R), T('+', '152', OK), T('-', '48', R), T('+', '10', OK), T('-', '1', R)];
  const rowsA: [string, number][] = [
    ['1!\\,5! = 120', L(2, 0.1)],
    ['2!\\,4! = 48', L(2, 0.3)],
    ['3!\\,3! = 36', L(2, 0.48)],
    ['4!\\,2! = 48', L(2, 0.66)],
    ['5!\\,1! = 120', L(2, 0.84)],
  ];
  return (
    <>
      <Stage>
        {pieces.map(([a, b], i) => (
          <Wash key={i} x1={a === 0 ? 70 : gx(a) + 4} x2={b === 6 ? 910 : gx(b) - 4} color={i % 2 === 0 ? G : V} op={pieceOp * (cur.length ? 1 : 0)} />
        ))}
        <CardRow orders={[[0, ID]]} blank={false} digitOp={() => digits} />
        {range(5).map((i) => <Cut key={i} k={i + 1} p={pOf(i + 1)} />)}
        <g opacity={pairs}>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <path d={`M ${X0 + i * 2 * DX} ${Y0 + CH + 30} L ${X0 + i * 2 * DX} ${Y0 + CH + 46} L ${X0 + i * 2 * DX + 2 * CW + 20} ${Y0 + CH + 46} L ${X0 + i * 2 * DX + 2 * CW + 20} ${Y0 + CH + 30}`} stroke={V} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ))}
        </g>
      </Stage>
      {/* blank cards before L2: cover digits with a white wash not needed: digits fade in at L2 */}
      {[0, 1, 2].map((i) => (
        <Label key={i} x={X0 + i * 2 * DX} y={Y0 + CH + 54} w={260} size={46} color={V} op={ease(f, L(1, 0.35 + i * 0.1), 10) * (1 - ease(f, L(2, 0), 8))}>⇄</Label>
      ))}
      <Label x={X0} y={Y0 + CH + 30} w={820} size={44} color={G} align="left" op={ease(f, L(0, 0.4), 10) * (1 - ease(f, L(1, 0.0), 8))}>demand a break at each</Label>
      <Label x={X0} y={Y0 + CH + 110} w={820} size={40} color={C.muted} align="left" op={ease(f, L(1, 0.4), 10) * (1 - ease(f, L(2, 0), 8))}>each pair shuffles inside</Label>
      <Eq x={980} y={140} tex={'2!\\cdot2!\\cdot2! = 8'} start={L(1, 0.55)} size={64} out={L(2, 0)} />
      {rowsA.map(([t, s], i) => <Eq key={i} x={980} y={140 + i * 82} tex={t} start={s} size={56} out={L(3, 0)} />)}
      <Eq x={980} y={140 + 5 * 82 + 10} tex={'\\text{sum} = 372'} start={L(2, 0.8)} size={62} color={G} out={L(3, 0)} />
      {/* L4-L5 */}
      <Eq x={980} y={140} tex={`\\{1,1,4\\}\\times3 \\quad 1!\\,1!\\,4! = 24`} start={L(3, 0.1)} size={54} out={L(5, 0)} />
      <Eq x={980} y={230} tex={`\\{1,2,3\\}\\times6 \\quad 1!\\,2!\\,3! = 12`} start={L(3, 0.45)} size={54} out={L(5, 0)} />
      <Eq x={980} y={320} tex={`\\{2,2,2\\}\\times1 \\quad 2!\\,2!\\,2! = 8`} start={L(4, 0.1)} size={54} out={L(5, 0)} />
      <Eq x={980} y={440} tex={'3\\cdot24 + 6\\cdot12 + 8 = 152'} start={L(4, 0.55)} size={58} color={G} out={L(5, 0)} />
      {/* L6 */}
      <Eq x={980} y={140} tex={`\\{1,1,1,3\\}\\times4 \\quad 3! = 6`} start={L(5, 0.1)} size={54} out={L(6, 0)} />
      <Eq x={980} y={230} tex={`\\{1,1,2,2\\}\\times6 \\quad 2!\\,2! = 4`} start={L(5, 0.45)} size={54} out={L(6, 0)} />
      <Eq x={980} y={350} tex={'4\\cdot6 + 6\\cdot4 = 48'} start={L(5, 0.8)} size={58} color={G} out={L(6, 0)} />
      {/* L7 */}
      <Eq x={980} y={140} tex={`\\{1,1,1,1,2\\}\\times5 \\quad 2! = 2`} start={L(6, 0.1)} size={54} out={L(7, 0)} />
      <Eq x={980} y={230} tex={'5\\cdot2 = 10'} start={L(6, 0.4)} size={58} color={G} out={L(7, 0)} />
      <Eq x={980} y={340} tex={`\\text{five breaks: one order} = 1`} start={L(6, 0.75)} size={54} out={L(7, 0)} />
      {/* tally on the left, below the row */}
      {chips.map(([t, s], i) => (
        <Label key={i} x={X0} y={Y0 + CH + 180 + i * 62} w={600} size={44} color={C.ink} align="left" op={ease(f, s, 10)}>{t}</Label>
      ))}
      {/* L8-L9: the signed sum, in two rows so it stays inside the panel */}
      <div style={{ position: 'absolute', left: 980, top: 150, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14 }}>
        {terms.slice(0, 3).map((t, i) => (
          <div key={i} style={fadeUp(f, termsT[i], 10)}><Tex tex={t} size={60} /></div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 980, top: 250, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14 }}>
        {terms.slice(3).map((t, i) => (
          <div key={i} style={fadeUp(f, termsT[i + 3], 10)}><Tex tex={t} size={60} /></div>
        ))}
        <div style={{ ...fadeUp(f, eqT, 10), border: `6px solid ${OK}`, borderColor: f >= L(8, 0.88) ? OK : 'transparent', borderRadius: 18, padding: '0 16px' }}><Tex tex={'=\\,461'} size={64} color={OK} /></div>
      </div>
      <Eq x={980} y={400} tex={'\\text{Signs flip: }-\\,+\\,-\\,+\\,-'} start={L(7, 0.3)} size={50} color={C.muted} />
      <Pill x={980} y={520} color={OK} style={{ opacity: ease(f, L(9, 0.1), 10), fontSize: 46 }}>a check on Solution 1</Pill>
      <Chime start={L(8, 0.92)} />
    </>
  );
};

// ----- Traps -----
const TrapCard: React.FC<{ y: number; h: number; start: number; letter: string; pulse?: number; children: React.ReactNode }> = ({ y, h, start, letter, pulse = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 940, top: y, width: 940, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 24, borderLeft: `14px solid ${R}`, padding: '10px 22px 10px 30px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 12), transform: `${fadeUp(f, start, 12).transform} scale(${1 + 0.04 * pulse})`, outline: pulse ? `4px solid ${R}` : 'none' }}>
      <div style={{ position: 'absolute', left: -30, top: -20, width: 56, height: 56, borderRadius: '50%', background: R, color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>{children}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ord: Orders = [[0, ID], [L(3, 0.0), [2, 1, 3, 4, 5, 6]]];
  const cnt = range(5).map((i) => ease(f, L(1, 0.12 + i * 0.16), 8));
  const nCount = cnt.filter((c) => c > 0.5).length;
  const rowA = ease(f, L(1, 0), 12) * (1 - ease(f, L(4, 0), 10));
  const cutsA = range(5).map((i) => cnt[i]);
  const cutsE = [0, ease(f, L(3, 0.15), 10), ease(f, L(3, 0.3), 10), ease(f, L(3, 0.45), 10), ease(f, L(3, 0.6), 10)];
  const eMode = f >= L(3, 0);
  const pB = pulseWin(f, L(6, 0.15), L(6, 0.5));
  const pD = pulseWin(f, L(6, 0.5), L(6, 0.85));
  return (
    <>
      <TrapCard y={110} h={120} start={L(0, 0.55)} letter="A"><Tex tex={'720 - 372 = 348'} size={56} /></TrapCard>
      <TrapCard y={250} h={120} start={L(2, 0.7)} letter="E"><Tex tex={'720 - 5! = 600'} size={56} /></TrapCard>
      <TrapCard y={380} h={190} start={L(4, 0.35)} letter="B" pulse={pB}>
        <Tex tex={'120 - 24 - 6 - 13 = 77'} size={52} />
        <div style={{ opacity: ease(f, L(4, 0.7), 12) }}><Tex tex={'720{-}120{-}24{-}18{-}26{-}77 = 455'} size={52} /></div>
      </TrapCard>
      <TrapCard y={590} h={190} start={L(5, 0.4)} letter="D" pulse={pD}>
        <Tex tex={`${col(R, '2')}\\times6 = 12`} size={52} />
        <div style={{ opacity: ease(f, L(5, 0.7), 12) }}><Tex tex={'720{-}120{-}24{-}12{-}26{-}71 = 467'} size={52} /></div>
      </TrapCard>
      <Pill x={1650} y={398} color={R} style={{ opacity: ease(f, L(6, 0.15), 10), fontSize: 36, padding: '4px 22px' }}>6 too low</Pill>
      <Pill x={1650} y={608} color={R} style={{ opacity: ease(f, L(6, 0.5), 10), fontSize: 36, padding: '4px 22px' }}>6 too high</Pill>
      {/* left figure: A then E */}
      <div style={{ opacity: rowA }}>
        <Stage>
          <CardRow orders={ord} />
          {range(5).map((i) => (eMode && i === 0 ? null : <Cut key={i} k={i + 1} p={eMode ? cutsE[i] : cutsA[i]} />))}
          {eMode && <Dash k={1} op={ease(f, L(3, 0.1), 10)} />}
        </Stage>
        <div style={{ position: 'absolute', left: gx(1) - 130, top: Y0 + CH + 28, width: 260, fontSize: 34, fontWeight: 800, color: C.muted, textAlign: 'center', lineHeight: 1.2, opacity: ease(f, L(3, 0.1), 10) * (eMode ? 1 : 0) }}>
          only this<br />spot checked
        </div>
        {eMode && (
          <Stage>
            <path d={`M ${gx(2)} ${Y0 + CH + 26} L ${gx(2)} ${Y0 + CH + 40} L ${gx(5)} ${Y0 + CH + 40} L ${gx(5)} ${Y0 + CH + 26}`} fill="none" stroke={G} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, L(3, 0.65), 10)} />
          </Stage>
        )}
        <Label x={(gx(2) + gx(5)) / 2 - 150} y={Y0 + CH + 44} w={300} size={42} color={R} op={ease(f, L(3, 0.65), 10) * (eMode ? 1 : 0)}>missed</Label>
        <Label x={X0} y={Y0 + CH + 40} w={700} size={52} color={R} align="left" op={eMode ? 0 : ease(f, L(1, 0.1), 10)}>
          subtracted ×{Math.max(1, nCount)}
        </Label>
        <Label x={X0} y={Y0 + CH + 130} w={820} size={44} color={R} align="left" op={eMode ? ease(f, L(3, 0.8), 10) : 0}>only a break after card 1 is removed</Label>
      </div>
      {/* B: strike one six */}
      <div style={{ opacity: ease(f, L(4, 0.0), 12) * (1 - ease(f, L(5, 0), 10)) }}>
        <Label x={X0} y={170} w={820} size={42} color={C.muted} align="left">the five-card step</Label>
        <div style={{ position: 'absolute', left: X0, top: 250, whiteSpace: 'nowrap' }}>
          <Tex tex={'120 - 1\\cdot24 - 1\\cdot6'} size={54} />
          <div style={{ position: 'absolute', left: 410, top: 26, width: 128 * ease(f, L(4, 0.2), 12), height: 7, background: R, borderRadius: 4 }} />
        </div>
        <div style={{ position: 'absolute', left: X0, top: 330, whiteSpace: 'nowrap', opacity: ease(f, L(4, 0.05), 12) }}><Tex tex={'{-}\\,3\\cdot2 - 13\\cdot1'} size={54} /></div>
        <Label x={X0} y={430} w={820} size={42} color={R} align="left" op={ease(f, L(4, 0.25), 10)}>drop one 6, and you get 77</Label>
      </div>
      {/* D: a slip in the six-card step only: 2 x 6 written for the after-three group */}
      <div style={{ opacity: ease(f, L(5, 0.0), 12) * (1 - ease(f, L(6, 0.7), 10)) }}>
        <Label x={X0} y={170} w={820} size={42} color={C.muted} align="left">six cards, after-three group</Label>
        <div style={{ position: 'absolute', left: X0, top: 250, whiteSpace: 'nowrap', opacity: ease(f, L(5, 0.3), 12) }}><Tex tex={`${col(R, '2')}\\times6 = 12`} size={60} /></div>
        <div style={{ position: 'absolute', left: X0, top: 350, whiteSpace: 'nowrap', opacity: ease(f, L(5, 0.5), 12) }}><Tex tex={`${col(G, '3')}\\times6 = 18`} size={60} /></div>
        <Stage>
          <XBadge x={X0 + 380} y={290} p={ease(f, L(5, 0.35), 10)} r={24} />
          <TickBadge x={X0 + 380} y={390} p={ease(f, L(5, 0.55), 10)} r={24} />
        </Stage>
        <Label x={X0} y={470} w={820} size={42} color={R} align="left" op={ease(f, L(5, 0.7), 10)}>group of 12, not 18</Label>
      </div>
    </>
  );
};

// ----- variant -----
const VariantRow: React.FC<{ extra?: React.ReactNode }> = ({ extra }) => (
  <Stage>
    <Wash x1={70} x2={gx(3) - 4} color={G} op={0} />
    <CardRow orders={[[0, ID]]} blank />
    {[1, 2, 4, 5].map((k) => <XBadge key={k} x={gx(k)} y={Y0 + CH / 2} p={1} />)}
    <Cut k={3} p={1} />
    {extra}
  </Stage>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantRow />
      <Label x={gx(3) - 220} y={Y0 + CH + 36} w={440} size={46} color={G} op={ease(f, at(scene, 0, 0.5), 10)}>exactly 1 break?</Label>
      <Text x={1000} y={200} w={820} size={78} weight={900} color={V} style={fadeUp(f, at(scene, 0, 0.2))}>Same six cards</Text>
      <Text x={1000} y={310} w={820} size={60} weight={800} color={C.ink} style={fadeUp(f, at(scene, 0, 0.5))}>exactly one clean break</Text>
      <Text x={1000} y={400} w={820} size={300} weight={900} color={G} align="center" style={{ opacity: ease(f, at(scene, 1, 0.1), 12), transform: `scale(${0.7 + 0.3 * ease(f, at(scene, 1, 0.1), 14)})`, lineHeight: 1 }}>?</Text>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantRow />
      <Label x={gx(3) - 220} y={Y0 + CH + 36} w={440} size={46} color={G}>exactly 1 break?</Label>
      <Text x={80} y={440} w={820} size={60} weight={800} color={C.ink} style={fadeUp(f, 0)}>
        How many of the 720 orders have <span style={{ color: G }}>exactly one</span> clean break?
      </Text>
      <Countdown scene={scene} seconds={5} x={1440} y={540} tick={TICK} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const left = ease(f, L(0, 0.2), 14);
  const right = ease(f, L(1, 0.05), 14);
  const flash = pulseWin(f, L(1, 0.3), L(1, 0.65));
  const stepsAt = [L(3, 0.05), L(3, 0.2), L(3, 0.35), L(3, 0.5), L(3, 0.65)];
  const rows: [string, string][] = [
    [`${col(G, '1')}\\times${col(V, '71')}`, '71'],
    [`${col(G, '1')}\\times${col(V, '13')}`, '13'],
    [`${col(G, '3')}\\times${col(V, '3')}`, '9'],
    [`${col(G, '13')}\\times${col(V, '1')}`, '13'],
    [`${col(G, '71')}\\times${col(V, '1')}`, '71'],
  ];
  const cutK = stepsAt.reduce((a, s, i) => (f >= s ? i + 1 : a), 0);
  const hopOn = f >= L(3, 0);
  return (
    <>
      <Stage>
        {hopOn ? (
          range(5).map((i) => (
            <g key={i}>
              <Wash x1={70} x2={gx(i + 1) - 4} color={G} op={cutK === i + 1 ? 1 : 0} />
              <Wash x1={gx(i + 1) + 4} x2={910} color={V} op={cutK === i + 1 ? 1 : 0} />
            </g>
          ))
        ) : (
          <>
            <Wash x1={70} x2={gx(3) - 4} color={G} op={left} />
            <Wash x1={gx(3) + 4} x2={910} color={V} op={right} />
          </>
        )}
        <CardRow orders={[[0, ID]]} blank />
        {hopOn ? range(5).map((i) => <Cut key={i} k={i + 1} p={cutK === i + 1 ? 1 : 0} />) : <Cut k={3} p={ease(f, 0, 12)} />}
        {!hopOn && <Cut k={4} p={flash} color={R} />}
      </Stage>
      <Label x={X0 - 10} y={Y0 + CH + 36} w={400} size={38} color={G} op={left * (1 - ease(f, L(2, 0), 8))}>unbreakable (k cards)</Label>
      <Label x={X0 + 3 * DX} y={Y0 + CH + 36} w={440} size={38} color={V} op={right * (1 - ease(f, L(2, 0), 8))}>unbreakable (6 − k cards)</Label>
      <Label x={gx(4) - 100} y={Y0 + CH + 84} w={200} size={44} color={R} op={flash}>2nd break</Label>
      <Table x={1000} y={130} vals={TBL_VALS} starts={[0, 0, 0, 0, 0]} hdr={L(2, 0.1)} size={56} step={90} />
      <Label x={1000} y={660} w={880} size={38} color={C.muted} align="left" op={ease(f, L(2, 0.5), 10)}>g = unbreakable count of that many cards</Label>
      <Eq x={80} y={Y0 + CH + 50} tex={'g_k \\times g_{6-k}'} start={L(2, 0.3)} size={64} out={L(3, 0)} />
      {rows.map(([t, v], i) => (
        <Eq key={i} x={80} y={Y0 + CH + 44 + i * 70} tex={`${t} = ${v}`} start={stepsAt[i]} size={52} />
      ))}
      <Eq x={104} y={Y0 + CH + 44 + 5 * 70 + 14} tex={'71+13+9+13+71 = 177'} start={L(3, 0.75)} size={52} color={OK} />
      <Boxed x={80} y={Y0 + CH + 44 + 5 * 70 + 2} w={870} h={96} start={L(3, 0.85)} />
      <Chime start={L(3, 0.92)} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cutsAt = [2, 3, 5];
  const row: Order = [2, 1, 3, 5, 4, 6];
  const glow = 0.5 + 0.5 * Math.sin(f / 5);
  const out = fadeTo(f, L(2, 0.1), 0, 14);
  const vals = [...TBL_VALS, '461'];
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <Wash x1={70} x2={gx(2) - 4} color={G} op={ease(f, L(1, 0.05), 12)} />
          <CardRow orders={[[0, row]]} />
          {cutsAt.map((k, i) => <Cut key={k} k={k} p={ease(f, L(0, 0.1 + i * 0.2), 14)} op={i === 0 ? 0.55 + 0.45 * glow : 1} />)}
        </Stage>
        <Label x={gx(2) - 90} y={Y0 + CH + 90} w={180} size={46} color={G} op={ease(f, L(0, 0.5), 10)}>FIRST</Label>
        <Label x={X0} y={Y0 + CH + 30} w={440} size={38} color={G} align="left" op={ease(f, L(1, 0.15), 10)}>smaller unbreakable row</Label>
        <Text x={80} y={460} w={820} size={52} weight={900} color={C.ink} style={fadeUp(f, L(0, 0.3))}>
          Sort by the <span style={{ color: G }}>first</span> break.
        </Text>
        <Text x={80} y={550} w={820} size={46} weight={800} color={C.muted} style={fadeUp(f, L(1, 0.4))}>
          The part before it is a smaller unbreakable row.
        </Text>
        <Table x={1000} y={110} vals={vals} starts={vals.map((_, i) => L(1, 0.1 + i * 0.12))} hdr={L(1, 0.05)} size={56} step={92} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try,
  'sol1-first': SolFirst,
  'sol1-table': SolTable,
  'sol1-six': SolSix,
  sol2: SolTwo,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// ---------- YouTube thumbnail (1280x720): the trap on top, an unbreakable row below, scissors that can't cut ----------
export const Thumb: React.FC = () => {
  const row = [2, 4, 1, 6, 3, 5];
  const cw = 150;
  const ch = 200;
  const gap = 30;
  const x0 = (1280 - (6 * cw + 5 * gap)) / 2;
  const y = 400;
  const gapX = (k: number) => x0 + k * (cw + gap) - gap / 2;
  const sx = gapX(3);
  return (
    <div style={{ width: 1280, height: 720, background: C.bg, fontFamily: NUNITO, color: C.ink, position: 'relative' }}>
      <div style={{ position: 'absolute', left: 60, top: 44, background: V, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 40, fontWeight: 800 }}>AMC 10 Practice</div>
      <div style={{ position: 'absolute', right: 60, top: 54 }}><BrandMark size={46} /></div>
      <div style={{ position: 'absolute', left: 60, top: 150, fontSize: 118, fontWeight: 900, lineHeight: 1.05, whiteSpace: 'nowrap' }}>
        Think It's <span style={{ color: R }}>348</span>?
      </div>
      <svg viewBox="0 0 1280 720" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {[1, 2, 3, 4, 5].map((k) => <line key={k} x1={gapX(k)} y1={y - 30} x2={gapX(k)} y2={y + ch + 30} stroke={C.muted} strokeWidth={5} strokeDasharray="12 10" />)}
        {row.map((d, i) => <SvgCard key={i} x={x0 + i * (cw + gap)} y={y} d={d} w={cw} h={ch} fs={104} sw={4} />)}
        <g transform={`translate(${sx} ${y - 62})`}>
          <line x1={-34} y1={-30} x2={30} y2={34} stroke="#555" strokeWidth={10} strokeLinecap="round" />
          <line x1={34} y1={-30} x2={-30} y2={34} stroke="#555" strokeWidth={10} strokeLinecap="round" />
          <circle cx={-34} cy={50} r={18} fill="none" stroke={V} strokeWidth={9} />
          <circle cx={34} cy={50} r={18} fill="none" stroke={V} strokeWidth={9} />
        </g>
        <g transform={`translate(${sx} ${y + ch / 2})`}>
          <circle r={34} fill="#fff" stroke={R} strokeWidth={8} />
          <path d="M -15 -15 L 15 15 M 15 -15 L -15 15" stroke={R} strokeWidth={10} strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
};

export type { Scene };
