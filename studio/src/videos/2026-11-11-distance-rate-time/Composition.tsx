import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Bars, Bus, Car, DRTable, Runner, Track, Trip, type Cell } from './figs';
import {
  AMB, BLU, Chime, Chips, Eq, GRN, Lbl, Mk, PINK, Say, SLUG, Tag, TEAL, TICK, TokRow, VIO, cl, pulse, tD, tR, tT, tV, win,
  type ChipState, type Tok,
} from './parts';

export { SLUG };

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const FORM = `${tD('d')} = ${tR('r')} \\times ${tT('t')}`;
const AVG = `${tV('\\text{average speed}')} = \\dfrac{\\text{total } ${tD('d')}}{\\text{total } ${tT('t')}}`;
const KT = (s: string) => `{\\color{#0cc281}${s}}`; // d-coloured number
const KR = (s: string) => `{\\color{#7b61ff}${s}}`;
const KA = (s: string) => `{\\color{#f59f0a}${s}}`;
const KB = (s: string) => `{\\color{#3c83f6}${s}}`;
const RED = (s: string) => `{\\color{#ef4343}${s}}`;

/** Square bracket from x1 to x2 at y. dir = +1: ends point down (over something), -1: ends point up (under). */
const Bracket: React.FC<{ x1: number; x2: number; y: number; dir?: 1 | -1; color: string; p?: number; w?: number; dash?: string }> = ({ x1, x2, y, dir = 1, color, p = 1, w = 8, dash }) =>
  p <= 0 ? null : (
    <path d={`M ${x1} ${y + 18 * dir} L ${x1} ${y} L ${x1 + (x2 - x1) * p} ${y} ${p >= 1 ? `L ${x2} ${y + 18 * dir}` : ''}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />
  );

const Hatch: React.FC = () => (
  <defs>
    <pattern id="hatch" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width={16} height={16} fill="rgba(123,97,255,0.12)" />
      <line x1={0} y1={0} x2={0} y2={16} stroke={VIO} strokeWidth={6} opacity={0.55} />
    </pattern>
  </defs>
);

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; children: React.ReactNode }> = ({ x, y, w, size = 50, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '22px 38px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};
const T = (s: string, size = 50) => <Tex tex={s} size={size} />;

/** Chips whose tags are any node (so fractions work); tag i shows from tags[i].start until tags[i].out. */
type Chip2 = ChipState & { tag?: React.ReactNode; tagStart?: number; tagOut?: number; tagW?: number };
const Chips2: React.FC<{ x: number; y: number; items: Chip2[]; size?: number; out?: number }> = ({ x, y, items, size = 52, out }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: fo }}>
      {items.map((c, i) => {
        const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : dim > 0 ? '#9aa0ad' : C.ink;
        const to = c.tag && c.tagStart !== undefined ? ease(f, c.tagStart, 8) * (c.tagOut === undefined ? 1 : 1 - ease(f, c.tagOut, 8)) : 0;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c.label.startsWith('$') ? <Tex tex={c.label.slice(1)} size={size + 4} color={fg} /> : c.label}
            {c.tag && to > 0 && (
              <div style={{ position: 'absolute', left: '50%', top: '100%', marginTop: 16, width: c.tagW ?? 420, marginLeft: -(c.tagW ?? 420) / 2, textAlign: 'center', fontSize: 38, fontWeight: 800, color: C.muted, opacity: to }}>{c.tag}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// =====================================================================================
// Intro
// =====================================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = F(f, at(scene, 0, 0.0) + 2, at(scene, 0, 0.3) - 2);
  const back = F(f, at(scene, 0, 0.3), at(scene, 0, 0.52) - at(scene, 0, 0.3));
  const avg = F(f, at(scene, 0, 0.6), 10);
  const x = pop(f, at(scene, 0, 0.88));
  const t2 = at(scene, 1, 0.0);
  const gone = F(f, t2, 10);
  const title = F(f, t2 + 4, 14);
  return (
    <>
      <Stage>
        <g opacity={1 - 0.7 * gone}>
          <Trip carOut={out} carBack={back} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 610, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, opacity: avg * (1 - gone), transform: `translateY(${(1 - avg) * 24}px)` }}>
        <Tex tex={`${tV('\\text{average}')} =`} size={110} />
        <span style={{ position: 'relative', display: 'inline-block' }}>
          <Tex tex="45" size={130} />
          {x > 0 && (
            <svg width={190} height={170} viewBox="-95 -85 190 170" style={{ position: 'absolute', left: '50%', top: '50%', marginLeft: -95, marginTop: -85, opacity: Math.min(1, x * 1.6), transform: `scale(${0.4 + 0.6 * x})` }}>
              <g stroke={C.red} strokeWidth={18} strokeLinecap="round">
                <line x1={-70} y1={-62} x2={70} y2={62} />
                <line x1={70} y1={-62} x2={-70} y2={62} />
              </g>
            </svg>
          )}
        </span>
        <Tex tex="?" size={130} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 650, textAlign: 'center', fontSize: 104, fontWeight: 900, whiteSpace: 'nowrap', opacity: title, transform: `translateY(${(1 - title) * 30}px)` }}>
        <span style={{ color: GRN }}>Distance</span> = <span style={{ color: VIO }}>Rate</span> × <span style={{ color: AMB }}>Time</span>
      </div>
    </>
  );
};

// =====================================================================================
// Names + rules (Figure 2)
// =====================================================================================
const Names: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = [0.1, 0.22, 0.32, 0.44, 0.52].map((t) => F(f, at(scene, 0, t), 10));
  const gl = {
    d: pulse(f, at(scene, 0, 0.62), at(scene, 0, 0.72)) + pulse(f, at(scene, 2, 0.05), at(scene, 2, 1.0)),
    r: pulse(f, at(scene, 0, 0.72), at(scene, 0, 0.84)) + pulse(f, at(scene, 1, 0.05), at(scene, 1, 1.0)),
    t: pulse(f, at(scene, 0, 0.86), at(scene, 0, 1.0)) + pulse(f, at(scene, 2, 0.05), at(scene, 2, 1.0)),
  };
  const col = (letter: string, word: string, o: number, color: string, g: number) => (
    <div style={{ width: 300, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>
      <div style={{ background: `rgba(${color === GRN ? '12,194,129' : color === VIO ? '123,97,255' : '245,159,10'},${0.2 * Math.min(1, g)})`, borderRadius: 30, padding: '0 10px', transform: `scale(${1 + 0.08 * Math.min(1, g)})` }}>
        <Tex tex={letter} size={170} />
      </div>
      <div style={{ fontSize: 60, fontWeight: 900, color, marginTop: 6 }}>{word}</div>
    </div>
  );
  const op = (o: number, w: number, txt: string) => <div style={{ width: w, textAlign: 'center', opacity: o }}><Tex tex={txt} size={140} /></div>;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 250, display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
        {col(tD('d'), 'distance', s[0], GRN, gl.d)}
        {op(s[1], 140, '=')}
        {col(tR('r'), 'rate', s[2], VIO, gl.r)}
        {op(s[3], 140, '\\times')}
        {col(tT('t'), 'time', s[4], AMB, gl.t)}
      </div>
      <Say x={960} y={670} w={1500} align="center" start={at(scene, 1, 0.45)} out={at(scene, 2, 0.0)} size={56} color={VIO}>speed: how far in 1 hour (or 1 second)</Say>
      <Say x={960} y={670} w={1500} align="center" start={at(scene, 2, 0.1)} size={56} color={C.muted}>
        <span style={{ color: GRN }}>how far</span> you go · <span style={{ color: AMB }}>how long</span> it takes
      </Say>
    </>
  );
};

const Rules: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const roadO = win(f, at(scene, 2, 0.0), at(scene, 4, 0.0));
  const rowO = win(f, at(scene, 3, 0.1), at(scene, 4, 0.0));
  const car = F(f, at(scene, 2, 0.5), 50);
  const cardsIn = at(scene, 4, 0.12);
  return (
    <>
      <Mk x={230} y={162} ok start={at(scene, 0, 0.55)} />
      <Tag x={310} y={150} start={at(scene, 0, 0.35)} color={VIO} size={48}>steady speed</Tag>
      <Tag x={310} y={260} start={at(scene, 1, 0.3)} color={AMB} size={48}>units match: miles per HOUR ↔ time in HOURS</Tag>
      <Stage>
        <g opacity={roadO}>
          <line x1={400} y1={560} x2={1400} y2={560} stroke="#b3b8c6" strokeWidth={16} strokeLinecap="round" />
          <circle cx={400} cy={560} r={14} fill={C.ink} />
          <circle cx={1400} cy={560} r={14} fill={C.ink} />
          <Car x={460 + 880 * car} y={540} />
          <Lbl p={[900, 440]} text="30 mph" color={VIO} size={56} />
          <Bracket x1={400} x2={1400} y={615} dir={-1} color={AMB} p={F(f, at(scene, 2, 0.55), 18)} />
          <Lbl p={[900, 680]} text="2 hours" color={AMB} size={56} o={F(f, at(scene, 2, 0.7))} />
        </g>
      </Stage>
      <div style={{ opacity: rowO }}>
        <Eq x={420} y={730} start={at(scene, 3, 0.1)} tex={`${KR('30')} \\times ${KA('2')} = ${KT('60')}`} size={84} />
        <Tag x={1010} y={744} start={at(scene, 3, 0.7)} color={GRN} size={52}>60 miles</Tag>
      </div>
      <div style={{ position: 'absolute', left: 150, top: 380, display: 'flex', alignItems: 'center', gap: 70, opacity: win(f, cardsIn) }}>
        {[
          [`${tD('d')} = ${tR('r')} \\times ${tT('t')}`, 96, 0],
          [`${tR('r')} = \\dfrac{${tD('d')}}{${tT('t')}}`, 96, 1],
          [`${tT('t')} = \\dfrac{${tD('d')}}{${tR('r')}}`, 96, 2],
        ].map(([tex, size, i]) => (
          <div key={i as number} style={{ background: C.card, borderRadius: 30, padding: '16px 40px', boxShadow: '0 8px 28px rgba(30,40,80,0.09)', ...fadeUp(f, cardsIn + (i as number) * 10 + 2), ...(i === 0 && { outline: `6px solid ${GRN}` }) }}>
            <Tex tex={tex as string} size={size as number} />
          </div>
        ))}
      </div>
    </>
  );
};

// =====================================================================================
// Proof 1: the number line (Figure 3)
// =====================================================================================
const NX = (mi: number) => 260 + 18 * mi;
const NY = 560;
const Block: React.FC<{ a: number; b: number; p: number; label?: string; hatch?: boolean; o?: number; y?: number; w?: number; dash?: string }> = ({ a, b, p, label, hatch, o = 1, y = NY - 70, dash }) => {
  if (p <= 0) return null;
  const w = (NX(b) - NX(a)) * p;
  return (
    <g opacity={o}>
      <rect x={NX(a)} y={y} width={w} height={70} fill={hatch ? 'url(#hatch)' : C.violetSoft} stroke={VIO} strokeWidth={6} strokeLinejoin="round" strokeDasharray={dash} />
      {label && p > 0.9 && <Lbl p={[NX(a) + w / 2, y + 35]} text={label} color={VIO} size={52} />}
    </g>
  );
};

const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lineP = F(f, at(scene, 0, 0.25), 40);
  const car1 = F(f, at(scene, 1, 0.3), 45);
  const blk1 = car1;
  const t30 = F(f, at(scene, 1, 0.8), 10);
  const car2 = F(f, at(scene, 2, 0.4), 45);
  const t60 = F(f, at(scene, 2, 0.8), 10);
  const brk = F(f, at(scene, 2, 0.6), 18);
  const numO = (1 - F(f, at(scene, 3, 0.0), 10)) * 1 + F(f, at(scene, 5, 0.0), 12) * (F(f, at(scene, 3, 0.0), 10));
  const nOpacity = f < at(scene, 5, 0) ? 1 - F(f, at(scene, 3, 0.0), 10) : F(f, at(scene, 5, 0.0), 12);
  const oldDim = 1 - 0.7 * F(f, at(scene, 5, 0.1), 10);
  const carX = 260 + 18 * (30 * car1 + 30 * car2);
  // generic strip
  const gO = win(f, at(scene, 3, 0.12), at(scene, 5, 0.0));
  const gb = [400, 600, 800, 1120].map((_, i) => F(f, at(scene, 3, 0.32 + i * 0.1), 10));
  const gy = 420;
  // formula row
  const rowO = win(f, at(scene, 4, 0.0), at(scene, 5, 0.0));
  const fly = F(f, at(scene, 4, 0.78), 22);
  const toks: Tok[] = [
    { tex: `${tD('d')} =`, show: F(f, at(scene, 4, 0.0), 10) },
    { tex: `\\underbrace{${tR('r')} + ${tR('r')} + \\dots + ${tR('r')}}_{${tT('t')} \\text{ copies}}`, show: F(f, at(scene, 4, 0.12), 10) },
    { tex: '=', show: F(f, at(scene, 4, 0.55), 10) },
    { tex: `${tR('r')} \\times ${tT('t')}`, show: F(f, at(scene, 4, 0.62), 10) * (1 - fly), hl: F(f, at(scene, 4, 0.7), 8) * (1 - fly) },
  ];
  const half = F(f, at(scene, 5, 0.35), 18);
  void numO;
  return (
    <>
      <Stage>
        <Hatch />
        <g opacity={nOpacity}>
          <line x1={NX(0)} y1={NY} x2={NX(0) + (NX(75) - NX(0)) * lineP} y2={NY} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <Lbl p={[NX(75) + 90, NY]} text="miles" color={GRN} size={52} o={lineP} />
          <g opacity={oldDim}>
            <Block a={0} b={30} p={blk1} label={f < at(scene, 5, 0.0) ? '30' : undefined} dash={f >= at(scene, 5, 0.1) ? '14 10' : undefined} />
            <Block a={30} b={60} p={car2} label={f < at(scene, 5, 0.0) ? '30' : undefined} dash={f >= at(scene, 5, 0.1) ? '14 10' : undefined} />
            <Lbl p={[NX(15) + 0, NY + 100]} text="1 h" color={AMB} size={52} o={F(f, at(scene, 1, 0.8)) * (1 - F(f, at(scene, 5, 0.0), 8))} />
            <Lbl p={[NX(45), NY + 100]} text="1 h" color={AMB} size={52} o={F(f, at(scene, 2, 0.8)) * (1 - F(f, at(scene, 5, 0.0), 8))} />
            <Bracket x1={NX(0)} x2={NX(60)} y={NY - 100} color={GRN} p={brk * (1 - F(f, at(scene, 5, 0.0), 8))} />
            <Lbl p={[NX(30), NY - 150]} text="60" color={GRN} size={60} o={brk * (1 - F(f, at(scene, 5, 0.0), 8))} />
          </g>
          {[0, 30, 60].map((m, i) => (
            <g key={m} opacity={i === 0 ? lineP : i === 1 ? t30 : t60}>
              <line x1={NX(m)} y1={NY - 12} x2={NX(m)} y2={NY + 14} stroke={C.ink} strokeWidth={6} />
              <Lbl p={[NX(m), NY + 52]} text={String(m)} color={GRN} size={52} />
            </g>
          ))}
          <Block a={0} b={15} p={half} hatch label={undefined} y={NY - 70} />
          <g opacity={F(f, at(scene, 5, 0.4), 10)}>
            <line x1={NX(15)} y1={NY - 12} x2={NX(15)} y2={NY + 14} stroke={C.ink} strokeWidth={6} />
            <Lbl p={[NX(15), NY + 52]} text="15" color={GRN} size={52} />
          </g>
          <Lbl p={[NX(7.5), NY + 100]} text="½ h" color={AMB} size={52} o={F(f, at(scene, 5, 0.55), 10)} />
          <Car x={carX} y={NY - 78} o={1 - F(f, at(scene, 5, 0.0), 6)} />
        </g>
        {/* generic strip */}
        <g opacity={gO}>
          {[400, 600, 800, 1120].map((x, i) => (
            <g key={x} opacity={gb[i]}>
              <rect x={x} y={gy} width={200} height={72} fill={C.violetSoft} stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
              <foreignObject x={x} y={gy} width={200} height={72}><div style={{ display: 'flex', width: 200, height: 72, alignItems: 'center', justifyContent: 'center' }}><Tex tex={tR('r')} size={60} /></div></foreignObject>
            </g>
          ))}
          <Lbl p={[1060, gy + 36]} text="⋯" color={VIO} size={64} o={gb[2]} />
          <Bracket x1={400} x2={1320} y={gy + 96} dir={-1} color={AMB} p={F(f, at(scene, 3, 0.18), 18)} />
          <foreignObject x={400} y={gy + 120} width={920} height={90}><div style={{ display: 'flex', justifyContent: 'center', opacity: F(f, at(scene, 3, 0.25)) }}><Tex tex={`${tT('t')} \\text{ hours}`} size={60} /></div></foreignObject>
          <Bracket x1={400} x2={1320} y={gy - 24} dir={1} color={GRN} p={F(f, at(scene, 3, 0.88), 18)} />
          <Lbl p={[860, gy - 78]} text="d" color={GRN} size={64} o={F(f, at(scene, 3, 0.9))} />
        </g>
      </Stage>
      <div style={{ opacity: rowO }}>
        <TokRow x={330} y={620} toks={toks} size={62} />
      </div>
      <div style={{ opacity: fly, position: 'absolute', left: 1450, top: 130, background: C.card, borderRadius: 28, padding: '10px 36px', boxShadow: '0 6px 22px rgba(30,40,80,0.1)', outline: `5px solid ${GRN}` }}>
        <Tex tex={FORM} size={64} />
      </div>
      <Eq x={820} y={675} start={at(scene, 5, 0.72)} tex={`${KR('30')} \\times \\tfrac{1}{${KA('2')}} = ${KT('15')}`} size={84} />
    </>
  );
};

// =====================================================================================
// Proof 2: the trip as a table (Figure 4)
// =====================================================================================
const TBX = 300;
const TBY = 470;
const PX = 1260;
const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (tex: string, color: string, start: number, extra: Partial<Cell> = {}): Cell => ({ tex, color, show: F(f, start, 10), ...extra });
  const d1 = at(scene, 0, 0.45);
  const rowTotal = F(f, at(scene, 3, 0.1), 10);
  const fin = F(f, at(scene, 6, 0.55), 10);
  const hl = { d: 0, r: 0, t: 0 } as Record<string, number>;
  void hl;
  return (
    <>
      <Stage>
        <Trip
          x0={380}
          x1={1060}
          y={290}
          gap={72}
          fs={48}
          carOut={0}
          carBack={0}
          ends
          outLabels={[
            { text: '60 miles', color: GRN, dx: -150 },
            { text: '30 mph', color: VIO, dx: 170 },
          ].map((l, i) => ({ ...l, text: l.text }))}
          backLabels={[
            { text: '60 miles', color: GRN, dx: -150 },
            { text: '60 mph', color: VIO, dx: 170 },
          ]}
          o={F(f, 0, 6)}
        />
      </Stage>
      <div style={{ opacity: F(f, at(scene, 0, 0.25), 10) }}>
        <DRTable
          x={TBX}
          y={TBY}
          head="trip"
          cw={[200, 170, 170, 220]}
          rh={80}
          rows={[
            { label: 'there', cells: [c('60', GRN, d1), c('30', VIO, d1 + 8), { show: F(f, at(scene, 1, 0.85), 10), tex: '2\\text{ h}', color: AMB }] },
            { label: 'back', cells: [c('60', GRN, d1 + 14), c('60', VIO, d1 + 22), { show: F(f, at(scene, 2, 0.8), 10), tex: '1\\text{ h}', color: AMB }] },
            {
              label: 'total',
              show: rowTotal,
              hl: pulse(f, at(scene, 3, 0.4), at(scene, 3, 1.0)),
              cells: [
                c('120', GRN, at(scene, 4, 0.75)),
                { show: fin, tex: '40', color: BLU, size: 72, bg: 'rgba(60,131,246,0.16)' },
                { show: F(f, at(scene, 5, 0.75), 10), tex: '3\\text{ h}', color: AMB },
              ],
            },
          ]}
        />
      </div>
      {/* right panel */}
      <div style={{ position: 'absolute', left: 1500, top: 120, background: C.card, borderRadius: 26, padding: '8px 30px', boxShadow: '0 6px 22px rgba(30,40,80,0.1)', outline: `5px solid ${GRN}` }}>
        <Tex tex={FORM} size={56} />
      </div>
      <div style={{ opacity: win(f, at(scene, 1, 0.1), at(scene, 3, 0.0)) }}>
        <div style={{ position: 'absolute', left: PX, top: 240, background: C.card, borderRadius: 26, padding: '6px 30px', boxShadow: `0 0 0 ${6 * pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.5))}px ${AMB}, 0 6px 22px rgba(30,40,80,0.1)` }}>
          <Tex tex={`${tT('t')} = \\dfrac{${tD('d')}}{${tR('r')}}`} size={64} />
        </div>
        <Eq x={PX} y={430} start={at(scene, 1, 0.5)} tex={`\\dfrac{${KT('60')}}{${KR('30')}} = ${KA('2')} \\text{ h}`} size={60} />
        <Eq x={PX} y={580} start={at(scene, 2, 0.45)} tex={`\\dfrac{${KT('60')}}{${KR('60')}} = ${KA('1')} \\text{ h}`} size={60} />
      </div>
      <div style={{ position: 'absolute', left: PX, top: 235, whiteSpace: 'nowrap', background: C.card, borderRadius: 26, padding: '10px 22px', outline: `5px solid ${BLU}`, boxShadow: '0 6px 22px rgba(30,40,80,0.1)', ...fadeUp(f, at(scene, 3, 0.25)), opacity: F(f, at(scene, 3, 0.25)) }}>
        <Tex tex={AVG} size={46} />
      </div>
      <Eq x={PX} y={430} start={at(scene, 4, 0.2)} tex={`${KT('60')} + ${KT('60')} = ${KT('120')}`} size={60} />
      <Eq x={PX} y={520} start={at(scene, 5, 0.2)} tex={`${KA('2')} + ${KA('1')} = ${KA('3')}`} size={60} />
      <Eq x={PX} y={610} start={at(scene, 6, 0.1)} tex={`\\dfrac{${KT('120')}}{${KA('3')}} = ${KB('40')}`} size={80} />
      <div style={{ position: 'absolute', left: PX + 470, top: 650, opacity: F(f, at(scene, 6, 0.7), 10) }}>
        <span style={{ position: 'relative', fontSize: 72, fontWeight: 900, color: C.red }}>
          45
          <span style={{ position: 'absolute', left: -8, right: -8, top: '52%', height: 9, background: C.red, borderRadius: 4, transform: 'rotate(-8deg)' }} />
        </span>
      </div>
      <Chime at={at(scene, 6, 0.95)} />
      {fin > 0 && <Confetti x={1560} y={700} start={at(scene, 6, 0.55)} seed={7} />}
    </>
  );
};

// =====================================================================================
// Proof 3: the hour bars (Figure 5)
// =====================================================================================
const BX = 360;
const BY = 740;
const BK = 7;
const Proof3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const axes = F(f, at(scene, 0, 0.2), 16);
  const g = [0, 1, 2].map((i) => F(f, at(scene, 1, [0.0, 0.34, 0.68][i]), 22)) as [number, number, number];
  const labs = [0, 1, 2].map((i) => (g[i] >= 0.98 ? 1 : 0)) as [number, number, number];
  const braceP = F(f, at(scene, 2, 0.35), 16);
  const pulseB = pulse(f, at(scene, 2, 0.3), at(scene, 2, 0.6));
  const t0 = at(scene, 3, 0.3);
  const cut = F(f, at(scene, 3, 0.1), 10);
  const tint = F(f, t0 - 8, 8);
  const sA = F(f, t0, 30);
  const dA = F(f, t0 + 34, 15);
  const sB = F(f, t0 + 54, 30);
  const dB = F(f, t0 + 88, 15);
  const l5 = at(scene, 4, 0.0);
  const recolor = F(f, l5 + 4, 14);
  const line40 = F(f, l5 + 6, 20);
  const labsFade = labs.map((v) => v * (1 - F(f, at(scene, 3, 0.05), 6))) as [number, number, number];
  const l6 = at(scene, 5, 0.0);
  const line45 = F(f, l6 + 6, 20);
  const k = BK;
  const xc = (i: number) => BX + 40 + i * 260;
  const Y = (m: number) => BY - m * k;
  return (
    <>
      <Stage>
        <Bars ox={BX} oy={BY} k={k} axes={axes} grow={g} tags={1} labs={labsFade} cut={cut} ca={[sA, dA]} cb={[sB, dB]} tint={tint} recolor={recolor} line40={line40} line45={line45} hourLabels={F(f, at(scene, 0, 0.5), 10)}>
          {/* braces (L3) */}
          <g opacity={1 - F(f, at(scene, 3, 0.0), 8)}>
            <Bracket x1={xc(0)} x2={xc(1) + 220} y={Y(30) - 100} dir={1} color={AMB} p={braceP} />
            <Bracket x1={xc(2)} x2={xc(2) + 220} y={Y(60) - 90} dir={1} color={AMB} p={braceP} />
            <foreignObject x={xc(0) - 60} y={Y(30) - 175} width={640} height={70}>
              <div style={{ display: 'flex', justifyContent: 'center', opacity: braceP, whiteSpace: 'nowrap', fontSize: 50, fontWeight: 900 }}><span style={{ color: AMB }}>2 h</span>&nbsp;at&nbsp;<span style={{ color: VIO }}>30 mph</span></div>
            </foreignObject>
            <foreignObject x={xc(2) - 130} y={Y(60) - 165} width={480} height={70}>
              <div style={{ display: 'flex', justifyContent: 'center', opacity: braceP, whiteSpace: 'nowrap', fontSize: 50, fontWeight: 900 }}><span style={{ color: AMB }}>1 h</span>&nbsp;at&nbsp;<span style={{ color: VIO }}>60 mph</span></div>
            </foreignObject>
            {pulseB > 0 && [0, 1].map((i) => <rect key={i} x={xc(i) - 6} y={Y(30) - 6} width={232} height={30 * k + 12} fill="none" stroke={AMB} strokeWidth={8} opacity={pulseB} rx={6} />)}
          </g>
          {[0, 1, 2].map((i) => (
            <Lbl key={i} p={[xc(i) + 110, Y(40) - 46]} text="40" color={GRN} size={60} o={F(f, l5 + 14, 10) * (1 - F(f, l6, 8))} />
          ))}
          {line45 > 0 && <Lbl p={[BX + 880, Y(45) - 30]} text="45 = average of speeds ✗" color={C.red} size={46} anchor="start" o={line45} />}
        </Bars>
      </Stage>
      <Say x={1260} y={250} w={620} start={at(scene, 2, 0.5)} out={at(scene, 3, 0.0)} size={58} weight={900}>
        <span style={{ color: AMB }}>TWICE</span> as long<br />at the <span style={{ color: VIO }}>slow</span> speed
      </Say>
      <Say x={1260} y={215} start={l5 + 20} out={l6 + 4} size={40} w={600} color={C.muted}>bars 1 and 2</Say>
      <Eq x={1260} y={265} start={l5 + 20} tex={`${KT('30')} + 10 = ${KB('40')}`} size={68} out={l6 + 4} />
      <Say x={1260} y={375} start={l5 + 34} out={l6 + 4} size={40} w={600} color={C.muted}>bar 3</Say>
      <Eq x={1220} y={425} start={l5 + 34} tex={`${KT('60')} - 10 - 10 = ${KB('40')}`} size={64} out={l6 + 4} />
      <div style={{ position: 'absolute', left: 1260, top: 560, whiteSpace: 'nowrap', background: C.card, borderRadius: 26, padding: '12px 22px', outline: `5px solid ${BLU}`, boxShadow: '0 6px 22px rgba(30,40,80,0.1)', ...fadeUp(f, l6 + 30) }}>
        <Tex tex={AVG} size={46} />
      </div>
      <Chime at={at(scene, 4, 0.9)} />
    </>
  );
};

// =====================================================================================
// Example 1: the bus (Figure 6)
// =====================================================================================
const BUSX0 = 420;
const BUSX1 = 1500;
const BUSY = 630;
const BusRoad: React.FC<{ block?: number; cut?: number; pieces?: number; glow?: number; bracket?: number; qmark?: number }> = ({ block = 0, cut = 0, pieces = 0, glow = 0, bracket = 0, qmark = 0 }) => {
  const w = BUSX1 - BUSX0;
  return (
    <>
      <line x1={BUSX0} y1={BUSY} x2={BUSX1} y2={BUSY} stroke="#b3b8c6" strokeWidth={16} strokeLinecap="round" opacity={1 - 0.9 * block} />
      {block > 0 && <rect x={BUSX0} y={BUSY - 40} width={w * block} height={80} fill={C.violetSoft} stroke={VIO} strokeWidth={6} strokeLinejoin="round" />}
      {glow > 0 && <rect x={BUSX0} y={BUSY - 40} width={(w * 2) / 3} height={80} fill={C.primarySoft} stroke={GRN} strokeWidth={8} opacity={glow} />}
      {cut > 0 && [1, 2].map((i) => <line key={i} x1={BUSX0 + (w * i) / 3} y1={BUSY - 52} x2={BUSX0 + (w * i) / 3} y2={BUSY - 52 + 104 * cut} stroke={C.ink} strokeWidth={6} strokeDasharray="12 8" />)}
      <Bracket x1={BUSX0} x2={BUSX0 + (w * 2) / 3} y={BUSY - 85} dir={1} color={GRN} p={bracket} />
      <Lbl p={[BUSX0 + w / 3, BUSY - 140]} text="?" color={GRN} size={64} o={qmark} />
      <Bus x={BUSX0 - 100} y={BUSY + 16} />
      {pieces > 0 && [0, 1, 2].map((i) => <Lbl key={i} p={[BUSX0 + (w * (i + 0.5)) / 3, BUSY + 85]} text="20 min" color={AMB} size={50} o={pieces} />)}
    </>
  );
};

const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <BusRoad bracket={F(f, at(scene, 1, 0.45), 18)} qmark={F(f, at(scene, 1, 0.6))} />
        <Lbl p={[BUSX0 - 100, BUSY - 100]} text="45 mph" color={VIO} size={56} o={F(f, at(scene, 0, 0.5))} />
        <Lbl p={[BUSX0 + 360, BUSY + 85]} text="40 min" color={AMB} size={56} o={F(f, at(scene, 1, 0.5))} />
      </Stage>
      <QCard x={420} y={120} w={1300}>
        A bus travels <Mark on={at(scene, 0, 0.45)}>{T('45')} miles every hour</Mark>. How many miles does it travel in <Mark on={at(scene, 1, 0.4)}>{T('40')} minutes</Mark>?
      </QCard>
    </>
  );
};

const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l5 = at(scene, 4, 0.0);
  const done = F(f, at(scene, 5, 0.8), 8);
  const g2 = F(f, at(scene, 4, 0.68), 12);
  const w = BUSX1 - BUSX0;
  return (
    <>
      <Stage>
        <BusRoad block={F(f, at(scene, 3, 0.35), 20)} cut={F(f, at(scene, 3, 0.55), 14)} pieces={F(f, at(scene, 3, 0.75), 10)} glow={g2 * 0.7} bracket={g2} qmark={0} />
        <Lbl p={[BUSX0 + w * 0.83, BUSY - 118]} text="45 miles" color={GRN} size={56} o={F(f, at(scene, 3, 0.35), 20)} />
        <g opacity={F(f, at(scene, 3, 0.3), 10)}>
          <foreignObject x={560} y={BUSY + 125} width={800} height={90}><div style={{ display: 'flex', justifyContent: 'center' }}><Tex tex={`1 \\text{ hour} = 60 \\text{ min}`} size={52} color={AMB} /></div></foreignObject>
        </g>
        {[0, 1, 2].map((i) => <Lbl key={i} p={[BUSX0 + (w * (i + 0.5)) / 3, BUSY + 3]} text="15" color={GRN} size={64} o={F(f, at(scene, 4, 0.4), 10)} />)}
        <Lbl p={[BUSX0 + 360, BUSY - 118]} text="40 min" color={AMB} size={50} o={g2} />
      </Stage>
      <Eq x={420} y={90} start={at(scene, 0, 0.5)} tex={FORM} size={76} bg />
      <Say x={420} y={245} start={at(scene, 1, 0.1)} out={at(scene, 2, 0.1)} size={52} w={900}>
        rate: 45 miles per <span style={{ borderBottom: `7px solid ${C.red}`, color: VIO }}>HOUR</span>
      </Say>
      <Say x={420} y={320} start={at(scene, 1, 0.45)} out={at(scene, 2, 0.1)} size={52} w={900}>
        time: 40 <span style={{ borderBottom: `7px solid ${C.red}`, color: AMB }}>minutes</span>
      </Say>
      <Tag x={1000} y={290} start={at(scene, 1, 0.75)} out={at(scene, 2, 0.1)} color={C.red} size={46}>units don't match</Tag>
      <Eq x={420} y={250} start={at(scene, 2, 0.1)} out={at(scene, 5, 0.2)} tex={`${KA('40')} \\text{ min} = \\dfrac{${KA('40')}}{60} \\text{ h} = \\dfrac{2}{3} \\text{ h}`} size={64} />
      <Eq x={420} y={400} start={l5 + 20} out={at(scene, 4, 0.55)} tex={`${KT('45')} \\div 3 = ${KT('15')}`} size={64} />
      <Eq x={420} y={400} start={at(scene, 4, 0.7)} out={at(scene, 5, 0.2)} tex={`15 + 15 = ${KT('30')}`} size={64} />
      <Eq x={420} y={235} start={at(scene, 5, 0.3)} tex={`${KT('d')} = ${KR('45')} \\times \\dfrac{2}{3} = ${KT('30')}`} size={76} />
      {done > 0 && (
        <div style={{ position: 'absolute', left: 1160, top: 270, background: C.green, color: '#fff', borderRadius: 36, padding: '12px 40px', fontSize: 74, fontWeight: 900, transform: `scale(${pop(f, at(scene, 5, 0.8))})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>30 miles</div>
      )}
      <Chime at={at(scene, 5, 0.94)} />
      {done > 0 && <Confetti x={1400} y={330} start={at(scene, 5, 0.8)} seed={5} />}
    </>
  );
};

// =====================================================================================
// Example 2: Rosa (Figure 7)
// =====================================================================================
const RX = 300;
const RY = 450;
const Strip: React.FC<{ x: number; y: number; seg: number; draw?: number; speeds?: number; runner?: number; o?: number; fs?: number }> = ({ x, y, seg, draw = 1, speeds = 0, runner = 0, o = 1, fs = 48 }) => {
  const sp = ['6', '10', '15'];
  return (
    <g opacity={o}>
      {[0, 1, 2].map((i) => (
        <g key={i} opacity={draw}>
          <rect x={x + i * seg} y={y} width={seg} height={90} fill={C.primarySoft} stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
        </g>
      ))}
      {[0, 1, 2, 3].map((i) => <Lbl key={i} p={[x + i * seg, y - 36]} text={i === 3 ? '3 km' : String(i)} color={GRN} size={fs} o={draw} />)}
      {[0, 1, 2].map((i) => (
        <foreignObject key={i} x={x + i * seg} y={y} width={seg} height={90}>
          <div style={{ display: 'flex', width: seg, height: 90, alignItems: 'center', justifyContent: 'center', opacity: speeds > 0 ? F(0, 0, 1) + speeds : 0, fontSize: fs, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>{sp[i]} km/h</div>
        </foreignObject>
      ))}
      <Runner x={x - 50} y={y + 92} o={runner} />
    </g>
  );
};

const CHR = ['$\\dfrac{3}{20}', '9', '10', '$10\\dfrac{1}{3}', '20'];
const chipsR = (start: (i: number) => number, extra: Partial<Chip2>[] = []): Chip2[] => CHR.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));

const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Strip x={RX} y={RY} seg={400} draw={F(f, 6, 18)} speeds={0} runner={1} />
        <Bracket x1={RX} x2={RX + 1200} y={RY + 118} dir={-1} color={GRN} p={F(f, at(scene, 0, 0.5), 18)} />
        <Lbl p={[RX + 600, RY + 170]} text="3 km" color={GRN} size={56} o={F(f, at(scene, 0, 0.6))} />
        {[0, 1, 2].map((i) => (
          <foreignObject key={i} x={RX + i * 400} y={RY} width={400} height={90}>
            <div style={{ display: 'flex', width: 400, height: 90, alignItems: 'center', justifyContent: 'center', opacity: F(f, at(scene, 1, [0.25, 0.55, 0.85][i]), 8), fontSize: 50, fontWeight: 900, color: VIO }}>{['6', '10', '15'][i]} km/h</div>
          </foreignObject>
        ))}
      </Stage>
      <QCard x={RX} y={115} w={1300} size={46}>
        Rosa runs <Mark on={at(scene, 0, 0.35)}>{T('3', 46)} kilometers</Mark>: the first at {T('6', 46)} km/h, the second at {T('10', 46)}, the third at {T('15', 46)}. What is her <Mark on={at(scene, 2, 0.4)}>average speed</Mark> for all {T('3', 46)} km, in km/h?
      </QCard>
      <Eq x={1060} y={575} start={at(scene, 2, 0.5)} tex={`${tV('\\text{average speed}')} = ?`} size={60} />
      <Chips2 x={RX} y={675} items={chipsR((i) => at(scene, 3, 0.2 + i * 0.12))} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Strip x={300} y={420} seg={280} speeds={1} runner={1} fs={44} />
    </Stage>
    <Say x={300} y={130} start={0} size={58} weight={900}>Average speed for all 3 km?</Say>
    <Chips2 x={300} y={620} items={chipsR(() => 0)} size={48} />
    <Countdown scene={scene} seconds={5} x={1560} y={620} tick={TICK} />
  </>
);

const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const seg = 400;
  const tsegs = [400, 240, 160];
  const tx = [RX, RX + 400, RX + 640];
  const l7 = at(scene, 6, 0.0);
  const fig = 1 - F(f, l7 - 6, 8);
  const done = F(f, at(scene, 5, 0.75), 8);
  const g = [F(f, at(scene, 1, 0.5), 20), F(f, at(scene, 2, 0.2), 20), F(f, at(scene, 2, 0.6), 20)];
  const cx = [RX, RX + 400, RX + 800, RX + 1200];
  const tEnd = [RX, RX + 400, RX + 640, RX + 800];
  const ty = 650;
  const dy = 475;
  return (
    <>
      <div style={{ opacity: fig }}>
        <Stage>
          <Strip x={RX} y={dy} seg={seg} speeds={1} runner={0} />
          {[0, 1, 2].map((i) => (
            <g key={i} opacity={g[i]}>
              <line x1={cx[i]} y1={dy + 90} x2={tEnd[i]} y2={ty} stroke={AMB} strokeWidth={4} strokeDasharray="8 8" />
              <line x1={cx[i + 1]} y1={dy + 90} x2={tEnd[i + 1]} y2={ty} stroke={AMB} strokeWidth={4} strokeDasharray="8 8" />
              <rect x={tx[i]} y={ty} width={tsegs[i] * g[i]} height={80} fill="rgba(245,159,10,0.2)" stroke={AMB} strokeWidth={6} strokeLinejoin="round" />
              <Lbl p={[tx[i] + tsegs[i] / 2, ty + 40]} text={`${[10, 6, 4][i]} min`} color={AMB} size={48} o={g[i] > 0.95 ? 1 : 0} />
            </g>
          ))}
          <Bracket x1={RX} x2={RX + 800} y={ty + 108} dir={-1} color={AMB} p={F(f, at(scene, 3, 0.55), 18)} />
          <Lbl p={[RX + 400, ty + 165]} text="20 min" color={AMB} size={52} o={F(f, at(scene, 3, 0.65))} />
        </Stage>
        <div style={{ position: 'absolute', left: 300, top: 112, whiteSpace: 'nowrap', background: C.card, borderRadius: 26, padding: '10px 28px', outline: `5px solid ${BLU}`, boxShadow: '0 6px 22px rgba(30,40,80,0.1)', ...fadeUp(f, 4), opacity: F(f, 4) }}>
          <Tex tex={`${tV('\\text{average speed}')} = \\dfrac{\\text{total } ${tD('d')}}{\\text{total } ${tT('t')}} = \\dfrac{${KT('3')}}{?}`} size={50} />
        </div>
        <Eq x={250} y={275} start={at(scene, 1, 0.15)} out={at(scene, 3, 0.0)} tex={`${tT('t')} = \\dfrac{${tD('d')}}{${tR('r')}}`} size={52} />
        <Eq x={500} y={275} start={at(scene, 1, 0.55)} out={at(scene, 3, 0.0)} tex={`\\dfrac{1}{${KR('6')}} \\text{ h} = ${KA('10')} \\text{ min}`} size={52} />
        <Eq x={960} y={275} start={at(scene, 2, 0.15)} out={at(scene, 3, 0.0)} tex={`\\dfrac{1}{${KR('10')}} \\text{ h} = ${KA('6')} \\text{ min}`} size={48} />
        <Eq x={1420} y={275} start={at(scene, 2, 0.55)} out={at(scene, 3, 0.0)} tex={`\\dfrac{1}{${KR('15')}} \\text{ h} = ${KA('4')} \\text{ min}`} size={48} />
        <Eq x={300} y={270} start={at(scene, 3, 0.1)} out={at(scene, 4, 0.0)} tex={`${KA('10')} + ${KA('6')} + ${KA('4')} = ${KA('20')} \\text{ min} = \\dfrac{1}{3} \\text{ h}`} size={60} />
        <Eq x={300} y={270} start={at(scene, 4, 0.1)} out={at(scene, 5, 0.0)} tex={`${KT('3')} \\text{ km in } \\dfrac{1}{3} \\text{ h}`} size={64} />
        <Eq x={900} y={270} start={at(scene, 4, 0.55)} out={at(scene, 5, 0.0)} tex={`\\times\\, 3 \\;\\Rightarrow\\; 1 \\text{ h}`} size={64} />
        <Eq x={300} y={275} start={at(scene, 5, 0.25)} tex={`${KT('3')} \\times ${KA('3')} = ${KB('9')} \\text{ km/h}`} size={80} />
      </div>
      {done > 0 && fig > 0.2 && (
        <div style={{ position: 'absolute', left: 1330, top: 290, background: C.green, color: '#fff', borderRadius: 22, padding: '10px 30px', fontSize: 66, fontWeight: 900, transform: `scale(${pop(f, at(scene, 5, 0.75))})`, opacity: fig }}>
          <span style={{ opacity: 0.7, fontSize: 40, marginRight: 10 }}>B</span>9
        </div>
      )}
      <Chips2
        x={300}
        y={330}
        size={60}
        items={chipsR((i) => l7 + i * 3, [
          {
            dim: at(scene, 9, 0.3),
            tag: <span><Tex tex={'\\dfrac{3}{20}'} size={50} /> km per <b>minute</b></span>,
            tagStart: at(scene, 9, 0.3),
            tagW: 700,
          },
          { right: l7 },
          {
            dim: at(scene, 7, 0.3),
            tag: <span>middle speed</span>,
            tagStart: at(scene, 7, 0.3),
            tagOut: at(scene, 8, 0.0),
            tagW: 420,
          },
          {
            wrong: at(scene, 6, 0.4),
            tag: <span><Tex tex={'\\dfrac{6+10+15}{3} = \\dfrac{31}{3}'} size={52} /><br />average of speeds ✗</span>,
            tagStart: at(scene, 6, 0.4),
            tagOut: at(scene, 7, 0.0),
            tagW: 640,
          },
          {
            dim: at(scene, 8, 0.3),
            tag: <span>20 minutes: a time</span>,
            tagStart: at(scene, 8, 0.3),
            tagOut: at(scene, 9, 0.0),
            tagW: 520,
          },
        ])}
      />
      <Chime at={at(scene, 5, 0.95)} />
      {done > 0 && <Confetti x={1450} y={330} start={at(scene, 5, 0.75)} seed={9} />}
    </>
  );
};

// =====================================================================================
// Example 3: Pia (Figure 8)
// =====================================================================================
const CH3 = ['5', '6', '8', '10', '12'];
const chips3 = (start: (i: number) => number, extra: Partial<Chip2>[] = []): Chip2[] => CH3.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));

const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r1 = F(f, at(scene, 1, 0.35), 10);
  const r2 = F(f, at(scene, 1, 0.8), 10);
  const q = F(f, at(scene, 2, 0.5), 10);
  const six = F(f, at(scene, 2, 0.8), 10);
  return (
    <>
      <QCard x={140} y={115} w={800} size={46}>
        Pia runs <Mark on={at(scene, 0, 0.3)}>{T('3', 46)} laps</Mark> of a track. Lap 1 at <Mark on={at(scene, 1, 0.2)}>{T('4', 46)} m/s</Mark>, lap 2 at <Mark on={at(scene, 1, 0.7)}>{T('6', 46)} m/s</Mark>. How fast must she run lap 3, so her <Mark on={at(scene, 2, 0.4)}>average speed for all {T('3', 46)} laps is {T('6', 46)}</Mark> m/s?
      </QCard>
      <Stage>
        <Track x={1470} y={760} s={1.05} o={F(f, at(scene, 0, 0.5), 12)} />
      </Stage>
      <DRTable
        x={1000}
        y={125}
        head="lap"
        cw={[170, 150, 190, 180]}
        rh={78}
        rows={[
          { label: '1', cells: [{}, { tex: '4', color: VIO, show: r1 }, {}] },
          { label: '2', cells: [{}, { tex: '6', color: VIO, show: r2 }, {}] },
          { label: '3', cells: [{}, { tex: '?', color: BLU, show: q }, {}] },
          { label: 'all 3', cells: [{}, { tex: '6', color: BLU, show: six, bg: 'rgba(60,131,246,0.16)' }, {}] },
        ]}
      />
      <Chips2 x={140} y={640} items={chips3((i) => at(scene, 3, 0.2 + i * 0.12))} />
    </>
  );
};

const PiaTable: React.FC<{ x: number; y: number; cells: { d: number[]; t: number[]; tv?: string[] }; q?: number; lap3r?: string; allD?: number; allT?: number; rh?: number; cw?: [number, number, number, number]; size?: number; lap3t?: number; lap3tv?: string; lap3rShow?: number; lap3rColor?: string }> = ({ x, y, cells, q = 1, lap3r = '?', allD = 0, allT = 0, rh = 84, cw = [170, 150, 190, 180], size = 56, lap3t = 0, lap3tv = '2', lap3rShow, lap3rColor }) => {
  const d = (i: number): Cell => ({ tex: '24', color: GRN, show: cells.d[i] });
  const t = (i: number): Cell => ({ tex: i === 0 ? '6\\text{ s}' : '4\\text{ s}', color: AMB, show: cells.t[i] });
  return (
    <DRTable
      x={x}
      y={y}
      head="lap"
      cw={cw}
      rh={rh}
      size={size}
      rows={[
        { label: '1', cells: [d(0), { tex: '4', color: VIO, show: 1 }, t(0)] },
        { label: '2', cells: [d(1), { tex: '6', color: VIO, show: 1 }, t(1)] },
        { label: '3', cells: [d(2), { tex: lap3r, color: lap3rColor ?? BLU, show: lap3rShow ?? q }, { tex: `${lap3tv}\\text{ s}`, color: AMB, show: lap3t }] },
        { label: 'all 3', cells: [{ tex: '72', color: GRN, show: allD }, { tex: '6', color: BLU, show: 1, bg: 'rgba(60,131,246,0.16)' }, { tex: '12\\text{ s}', color: AMB, show: allT }] },
      ]}
    />
  );
};

const Try3: SceneComponent = ({ scene }) => (
  <>
    <Say x={140} y={130} start={0} size={56} weight={900} w={1100}>Lap 3 speed for an average of 6?</Say>
    <Chips2 x={140} y={290} items={chips3(() => 0)} />
    <PiaTable x={140} y={450} rh={72} size={50} cells={{ d: [0, 0, 0], t: [0, 0, 0] }} />
    <Countdown scene={scene} seconds={5} x={1450} y={600} tick={TICK} />
  </>
);

const Budget: React.FC<{ f: number; fill: number[]; left?: number; over?: number[]; label: number; extra?: React.ReactNode }> = ({ f, fill, left = 0, over, label, extra }) => {
  const bx = 400;
  const by = 620;
  const px = 60;
  const segs = [6, 4];
  return (
    <>
      <rect x={bx} y={by} width={12 * px} height={64} rx={10} fill="none" stroke={AMB} strokeWidth={7} opacity={label} />
      <Lbl p={[bx + 6 * px, by - 40]} text="12 s" color={AMB} size={56} o={label} />
      {segs.map((s, i) => {
        const st = i === 0 ? 0 : 6;
        return <rect key={i} x={bx + st * px} y={by} width={s * px * fill[i]} height={64} fill={i === 0 ? 'rgba(123,97,255,0.35)' : 'rgba(12,194,129,0.35)'} stroke={i === 0 ? VIO : GRN} strokeWidth={5} />;
      })}
      {fill[0] > 0.9 && <Lbl p={[bx + 3 * px, by + 32]} text="6 s" color={VIO} size={44} />}
      {fill[1] > 0.9 && <Lbl p={[bx + 8 * px, by + 32]} text="4 s" color={GRN} size={44} />}
      {left > 0 && <rect x={bx + 10 * px} y={by} width={2 * px * left} height={64} fill="rgba(60,131,246,0.4)" stroke={BLU} strokeWidth={6} />}
      {left > 0.9 && <Lbl p={[bx + 11 * px, by + 32]} text="2 s" color={BLU} size={44} />}
      {over && over[0] > 0 && <rect x={bx + 12 * px} y={by - 6} width={over[1] * px * over[0]} height={76} fill="rgba(239,67,67,0.35)" stroke={C.red} strokeWidth={6} />}
      {extra}
    </>
  );
};

const Ex3Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (a: number) => F(f, a, 10);
  return (
    <>
      <PiaTable
        x={140}
        y={125}
        rh={78}
        cells={{ d: [c(at(scene, 1, 0.5)), c(at(scene, 1, 0.65)), c(at(scene, 1, 0.8))], t: [c(at(scene, 2, 0.35)), c(at(scene, 2, 0.8)), 0] }}
        allD={c(at(scene, 3, 0.7))}
        allT={c(at(scene, 4, 0.8))}
        q={1}
        lap3r="?"
      />
      <Tag x={960} y={130} start={at(scene, 0, 0.55)} color={VIO} size={46}>pick a friendly length</Tag>
      <Say x={960} y={230} start={at(scene, 1, 0.1)} out={at(scene, 2, 0.0)} size={50} w={900} color={C.muted}>4 and 6 both go into <span style={{ color: GRN, fontWeight: 900 }}>24</span></Say>
      <Eq x={960} y={230} start={at(scene, 2, 0.1)} out={at(scene, 3, 0.0)} tex={`\\dfrac{${KT('24')}}{${KR('4')}} = ${KA('6')}`} size={64} />
      <Eq x={1400} y={230} start={at(scene, 2, 0.55)} out={at(scene, 3, 0.0)} tex={`\\dfrac{${KT('24')}}{${KR('6')}} = ${KA('4')}`} size={64} />
      <Eq x={960} y={230} start={at(scene, 3, 0.5)} out={at(scene, 4, 0.0)} tex={`3 \\times ${KT('24')} = ${KT('72')}`} size={68} />
      <Eq x={960} y={230} start={at(scene, 4, 0.3)} tex={`\\dfrac{${KT('72')}}{${KB('6')}} = ${KA('12')}`} size={72} />
      <Stage>
        <g opacity={F(f, at(scene, 4, 0.75), 12)}>
          <Budget f={f} fill={[0, 0]} label={1} />
        </g>
      </Stage>
    </>
  );
};

const Ex3Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fill0 = F(f, at(scene, 0, 0.15), 18);
  const fill1 = F(f, at(scene, 0, 0.3), 18);
  const left = F(f, at(scene, 0, 0.55), 14);
  const done = F(f, at(scene, 1, 0.8), 8);
  const o8 = F(f, at(scene, 3, 0.3), 14);
  const o6 = F(f, at(scene, 4, 0.3), 14);
  const lapT = F(f, at(scene, 0, 0.8), 10);
  const l3 = at(scene, 2, 0.0);
  const budgetO = 1;
  return (
    <>
      <PiaTable
        x={140}
        y={125}
        rh={78}
        cells={{ d: [1, 1, 1], t: [1, 1, 0] }}
        allD={1}
        allT={1}
        q={f < at(scene, 1, 0.3) ? 1 : 0}
        lap3r={done > 0.5 ? '12' : '?'}
        lap3t={lapT}
        lap3tv="2"
        lap3rShow={1}
        lap3rColor={done > 0.5 ? GRN : BLU}
      />
      <Stage>
        <g opacity={budgetO}>
          <Budget
            f={f}
            fill={[fill0, fill1]}
            left={left}
            label={1}
            over={f >= at(scene, 3, 0.3) && f < at(scene, 4, 0.0) ? [o8, 1] : f >= at(scene, 4, 0.3) ? [o6, 2] : undefined}
          />
        </g>
        {f >= at(scene, 3, 0.4) && f < at(scene, 4, 0.0) && <Lbl p={[400 + 12 * 60 + 30 + 28, 580]} text="13 s" color={C.red} size={52} o={o8} anchor="start" />}
        {f >= at(scene, 4, 0.4) && <Lbl p={[400 + 12 * 60 + 60 + 28, 580]} text="14 s" color={C.red} size={52} o={o6} anchor="start" />}
      </Stage>
      <Eq x={960} y={125} start={at(scene, 0, 0.5)} out={at(scene, 1, 0.0)} tex={`12 - 10 = ${KA('2')}`} size={68} />
      <Eq x={960} y={250} start={at(scene, 1, 0.1)} out={at(scene, 2, 0.0)} tex={`\\dfrac{${KT('24')}}{${KA('2')}} = ${KT('12')}`} size={84} />
      {/* wrong choices with notes */}
      <Eq x={960} y={150} start={l3 + 20} out={at(scene, 3, 0.0)} tex={`\\dfrac{4 + 6 + 8}{3} = 6`} size={64} />
      <Tag x={1480} y={170} start={l3 + 30} out={at(scene, 3, 0.0)} color={C.red} size={44}>trap!</Tag>
      <Eq x={960} y={150} start={at(scene, 3, 0.2)} out={at(scene, 4, 0.0)} tex={`\\dfrac{${KT('24')}}{8} = ${KA('3')}\\text{ s}`} size={64} />
      <Eq x={1380} y={166} start={at(scene, 3, 0.5)} out={at(scene, 4, 0.0)} tex={RED(`6 + 4 + 3 = 13`)} size={52} />
      <Eq x={960} y={150} start={at(scene, 4, 0.2)} out={at(scene, 5, 0.0)} tex={`\\dfrac{${KT('24')}}{6} = ${KA('4')}\\text{ s}`} size={64} />
      <Eq x={1380} y={166} start={at(scene, 4, 0.5)} out={at(scene, 5, 0.0)} tex={RED(`6 + 4 + 4 = 14`)} size={52} />
      <Eq x={960} y={150} start={at(scene, 5, 0.2)} tex={`4 + 6 = 10 \\qquad \\dfrac{4 + 6}{2} = 5`} size={60} />
      <Tag x={420} y={740} start={at(scene, 6, 0.3)} color={BLU} size={46}>goal average → time budget → work backwards</Tag>
      <Chips2
        x={140}
        y={735}
        out={at(scene, 6, 0.2)}
        items={chips3(() => 0, [
          { dim: at(scene, 5, 0.3) },
          { wrong: at(scene, 4, 0.3) },
          { wrong: at(scene, 2, 0.5) },
          { dim: at(scene, 5, 0.3) },
          { right: at(scene, 1, 0.8) },
        ])}
      />
      <Chime at={at(scene, 1, 0.94)} />
      {done > 0 && <Confetti x={1300} y={400} start={at(scene, 1, 0.8)} seed={13} />}
    </>
  );
};

// =====================================================================================
// Traps
// =====================================================================================
const Traps2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // lines: 0 "Now the traps. Trap one", 1 "Equal distances...", 2 "Trap two", 3 "If you did that on the bus", 4 "Trap three"
  const a = win(f, 0, at(scene, 2, 0.0) - 2);
  const b = win(f, at(scene, 2, 0.0), at(scene, 4, 0.0) - 2);
  const c = win(f, at(scene, 4, 0.0));
  const sec = (m: number) => 30 * m * 0.75;
  const tseg = [300, 180, 120];
  const sx = 360;
  return (
    <>
      <div style={{ opacity: a }}>
        <Stage>
          <g opacity={F(f, at(scene, 0, 0.0) + 2, 10) * (1 - F(f, at(scene, 1, 0.0), 8))}>
            <Trip x0={380} x1={1060} y={430} gap={72} fs={46} />
          </g>
          {/* L2: same distance, different times */}
          <g opacity={F(f, at(scene, 1, 0.0), 10)}>
            {[0, 1, 2].map((i) => <rect key={i} x={sx + i * 300} y={330} width={300} height={80} fill={C.primarySoft} stroke={GRN} strokeWidth={6} />)}
            <Lbl p={[sx + 450, 285]} text="1 km each" color={GRN} size={48} />
            {[0, 1, 2].map((i) => <Lbl key={i} p={[sx + i * 300 + 150, 370]} text={`${['6', '10', '15'][i]} km/h`} color={VIO} size={44} />)}
            {[0, 1, 2].map((i) => {
              const x0 = sx + [0, 300, 480][i];
              return (
                <g key={i}>
                  <rect x={x0} y={560} width={tseg[i]} height={80} fill="rgba(245,159,10,0.2)" stroke={AMB} strokeWidth={i === 0 ? 12 : 6} />
                  <Lbl p={[x0 + tseg[i] / 2, 600]} text={`${[10, 6, 4][i]} min`} color={AMB} size={44} />
                  <line x1={sx + i * 300} y1={410} x2={x0} y2={560} stroke={AMB} strokeWidth={3} strokeDasharray="8 8" />
                  <line x1={sx + (i + 1) * 300} y1={410} x2={x0 + tseg[i]} y2={560} stroke={AMB} strokeWidth={3} strokeDasharray="8 8" />
                </g>
              );
            })}
          </g>
        </Stage>
        <div style={{ opacity: 1 - F(f, at(scene, 1, 0.0), 8) }}>
          <Say x={1260} y={150} start={0} size={58} weight={900} w={620}>Trap 1: averaging the speeds</Say>
          <Eq x={1260} y={330} start={at(scene, 0, 0.55)} tex={RED(`\\dfrac{30 + 60}{2} = 45`)} size={68} />
          <Mk x={1760} y={430} ok={false} start={at(scene, 0, 0.7)} />
          <Eq x={1260} y={520} start={at(scene, 0, 0.8)} tex={`${KB('40')}`} size={110} />
          <Mk x={1450} y={560} ok start={at(scene, 0, 0.9)} />
        </div>
        <Say x={sx} y={700} w={1300} start={at(scene, 1, 0.45)} size={52} weight={900}><span style={{ color: AMB }}>the slow part counts more</span></Say>
        <Say x={sx} y={140} w={1300} start={at(scene, 1, 0.05)} size={50} color={C.muted}>same distance, different times</Say>
      </div>
      <div style={{ opacity: b }}>
        <Say x={300} y={130} start={at(scene, 2, 0.05)} size={58} weight={900} w={1300}>Trap 2: minutes as decimals</Say>
        <Eq x={300} y={250} start={at(scene, 2, 0.45)} tex={RED(`40 \\text{ min} \\neq 0.4 \\text{ h}`)} size={68} />
        <Mk x={920} y={268} ok={false} start={at(scene, 2, 0.6)} />
        <Eq x={300} y={380} start={at(scene, 2, 0.8)} tex={`40 \\text{ min} = \\dfrac{2}{3} \\text{ h}`} size={68} color={C.green} />
        <Mk x={920} y={400} ok start={at(scene, 2, 0.9)} />
        <Eq x={300} y={580} start={at(scene, 3, 0.3)} tex={RED(`45 \\times 0.4 = 18`)} size={64} />
        <Mk x={800} y={596} ok={false} start={at(scene, 3, 0.5)} />
        <Eq x={1000} y={580} start={at(scene, 3, 0.65)} tex={`45 \\times \\dfrac{2}{3} = 30`} size={64} color={C.green} />
        <Mk x={1500} y={596} ok start={at(scene, 3, 0.85)} />
        <Stage>
          <Bus x={1760} y={640} o={F(f, at(scene, 3, 0.3))} />
        </Stage>
      </div>
      <div style={{ opacity: c }}>
        <Say x={300} y={130} start={at(scene, 4, 0.05)} size={58} weight={900} w={1300}>Trap 3: mixed units</Say>
        <Tag x={300} y={290} start={at(scene, 4, 0.3)} color={VIO} size={56}>mph ↔ hours</Tag>
        <Tag x={300} y={410} start={at(scene, 4, 0.5)} color={VIO} size={56}>km/h ↔ hours</Tag>
        <Tag x={300} y={530} start={at(scene, 4, 0.7)} color={VIO} size={56}>m/s ↔ seconds</Tag>
      </div>
      {sec(1) < 0 && null}
    </>
  );
};

// =====================================================================================
// Pro tips
// =====================================================================================
const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sec1 = win(f, 0, at(scene, 2, 0.0) - 2);
  const sec2 = win(f, at(scene, 2, 0.0), at(scene, 4, 0.0) - 2);
  const sec3 = win(f, at(scene, 4, 0.0));
  const hb = (x: number, p: number, lbl?: string) => (
    <g opacity={p}>
      <rect x={x} y={250} width={420} height={110} fill="rgba(245,159,10,0.2)" stroke={AMB} strokeWidth={7} rx={6} />
      <Lbl p={[x + 210, 305]} text={lbl ?? '1 hour'} color={AMB} size={54} />
    </g>
  );
  return (
    <>
      <div style={{ opacity: sec1 }}>
        <Say x={300} y={130} start={2} size={58} weight={900} w={1500}>Tip 1: equal <span style={{ color: AMB }}>times</span></Say>
        <Stage>
          {hb(420, F(f, at(scene, 0, 0.5)))}
          {hb(880, F(f, at(scene, 0, 0.7)))}
          <Lbl p={[630, 410]} text="30" color={VIO} size={60} o={F(f, at(scene, 1, 0.15))} />
          <Lbl p={[1090, 410]} text="60" color={VIO} size={60} o={F(f, at(scene, 1, 0.3))} />
        </Stage>
        <Eq x={420} y={480} start={at(scene, 1, 0.45)} tex={`${KT('30')} + ${KT('60')} = ${KT('90')} \\text{ miles}`} size={64} />
        <Eq x={420} y={590} start={at(scene, 1, 0.75)} tex={`\\dfrac{${KT('90')}}{${KA('2')}} = 45`} size={64} />
        <Mk x={850} y={625} ok start={at(scene, 1, 0.9)} />
        <Tag x={960} y={620} start={at(scene, 1, 0.8)} color={AMB} size={44}>equal TIMES</Tag>
      </div>
      <div style={{ opacity: sec2 }}>
        <Say x={300} y={130} start={at(scene, 2, 0.05)} size={58} weight={900} w={1500}>Tip 2: round trip</Say>
        <Eq x={300} y={250} start={at(scene, 2, 0.15)} tex={`\\text{round trip} = \\dfrac{2${KR('a')}${KR('b')}}{${KR('a')} + ${KR('b')}}`} size={84} />
        <Tag x={1250} y={300} start={at(scene, 2, 0.6)} color={GRN} size={44}>equal DISTANCES</Tag>
        <Eq x={300} y={520} start={at(scene, 3, 0.2)} tex={`\\dfrac{2 \\times ${KR('30')} \\times ${KR('60')}}{${KR('30')} + ${KR('60')}} = \\dfrac{3600}{90} = ${KB('40')}`} size={72} />
        <Mk x={1450} y={560} ok start={at(scene, 3, 0.85)} />
      </div>
      <div style={{ opacity: sec3 }}>
        <Say x={300} y={130} start={at(scene, 4, 0.05)} size={58} weight={900} w={1500}>Tip 3: no distance?</Say>
        <Tag x={300} y={290} start={at(scene, 4, 0.3)} color={VIO} size={56}>no distance? pick one</Tag>
        <Tag x={300} y={420} start={at(scene, 4, 0.55)} color={BLU} size={56}>any lap length → 12</Tag>
        <Stage>
          <Track x={1400} y={430} s={1.2} o={F(f, at(scene, 4, 0.5))} />
        </Stage>
      </div>
    </>
  );
};

// =====================================================================================
// Summary
// =====================================================================================
const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ob = (a: number) => F(f, a, 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 110, display: 'flex', justifyContent: 'center', ...fadeUp(f, at(scene, 1, 0.1)) }}>
        <Tex tex={FORM} size={140} />
      </div>
      <Mk x={560} y={307} ok start={at(scene, 1, 0.6)} />
      <Tag x={640} y={295} start={at(scene, 1, 0.6)} color={VIO} size={46}>steady speed</Tag>
      <Tag x={1010} y={295} start={at(scene, 1, 0.75)} color={AMB} size={46}>units match</Tag>
      <Stage>
        {[0, 1, 2].map((i) => (
          <g key={i} opacity={ob(at(scene, 2, 0.35 + i * 0.12))}>
            <rect x={600 + i * 250} y={400} width={230} height={72} fill={C.violetSoft} stroke={VIO} strokeWidth={6} />
            <foreignObject x={600 + i * 250} y={400} width={230} height={72}><div style={{ display: 'flex', width: 230, height: 72, alignItems: 'center', justifyContent: 'center' }}><Tex tex={tR('r')} size={56} /></div></foreignObject>
          </g>
        ))}
      </Stage>
      <Say x={1370} y={406} w={500} start={at(scene, 2, 0.7)} size={44} weight={800} color={C.muted}>every hour adds one block of <span style={{ color: VIO }}>r</span></Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 510, display: 'flex', justifyContent: 'center', opacity: ob(at(scene, 3, 0.3)) }}>
        <div style={{ background: C.card, borderRadius: 30, padding: '16px 44px', outline: `5px solid ${BLU}`, boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>
          <Tex tex={AVG} size={64} />
        </div>
      </div>
      {['Bus: minutes → hours', 'Run: add the times', 'Last lap: time budget'].map((t, i) => (
        <Tag key={t} x={[300, 820, 1270][i]} y={750} start={at(scene, 4, 0.2 + i * 0.22)} color={[VIO, AMB, BLU][i]} size={42}>
          {t}
        </Tag>
      ))}
      <SignOff start={at(scene, 5, 0.6)} text="Keep moving forward!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  names: Names,
  rules: Rules,
  proof1: Proof1,
  proof2: Proof2,
  proof3: Proof3,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve1': Ex3Solve1,
  'ex3-solve2': Ex3Solve2,
  traps: Traps2,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 Core Formula" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap + the hour bars 30 / 30 / 60 with the two 10-mile chunks outlined. No 40.
export const Thumb: React.FC = () => {
  return (
    <ThumbFrame
      chip="AMC 8 Formula"
      lines={[
        <span key="a" style={{ fontSize: 60, color: C.muted }}>Average speed:</span>,
        '30 + 60',
        <span key="c" style={{ color: C.red }}>→ 45?</span>,
        <span key="f" style={{ fontSize: 60 }}><span style={{ color: GRN }}>d</span> = <span style={{ color: VIO }}>r</span> × <span style={{ color: AMB }}>t</span></span>,
      ]}
    >
      <svg viewBox="0 0 640 660" style={{ width: '100%', height: '100%' }}>
        <Bars ox={130} oy={600} k={7.4} w={125} gap={22} grow={[1, 1, 1]} tags={0} cut={1} tint={1} labs={[1, 1, 1]} hourLabels={0} fs={36} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void [pop, Chips, tV, cl, PINK, TEAL, Car];
