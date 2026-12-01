import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark, Pill } from '../../lib/ui';
import { CHIME, Card, Chime, Eq, EqRev, MarkIcon, SLUG, Say, TICK, Tag, win } from './parts';

export { SLUG };

const GRN = C.primary;
const VIO = C.violet;
const RED = C.red;
const GREY = '#b3b9c7';
const PX = 1000;
const GC = ['#f59f0a', '#3c83f6', '#ec4899', '#14b8a6'];
const SPC = ['#f59f0a', '#3c83f6', '#ec4899', '#14b8a6', '#8b5cf6', '#64748b', '#84cc16', '#0ea5e9', '#f97316', '#a855f7'];
const EX = [0, 5, 12, 16];

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Frame where `phrase` starts (w = 0) or ends (w = 1) in line i. */
const wt = (s: Scene, i: number, phrase: string, w = 0) => {
  const t = s.lines[i].text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const k = t.indexOf(phrase);
  if (k < 0) throw new Error(`wt: "${phrase}" not in line ${i} of ${s.id}`);
  return at(s, i, Math.min(0.97, ((k + w * phrase.length) / t.length) * 0.94 + 0.02));
};

// ---------- the polygon of dots ----------
type Geo = { cx: number; cy: number; R: number };
const G: Geo = { cx: 480, cy: 490, R: 280 };
const pos = (k: number, n = 20, g: Geo = G, rr = g.R): [number, number] => {
  const a = (2 * Math.PI * k) / n;
  return [g.cx + rr * Math.sin(a), g.cy - rr * Math.cos(a)];
};

type VS = { fill?: string; r?: number; x?: boolean; ring?: string; glow?: number; label?: string | number; o?: number; lc?: string };

const XM: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 9, color = '#fff' }) => (
  <path d={`M ${x - s} ${y - s} L ${x + s} ${y + s} M ${x + s} ${y - s} L ${x - s} ${y + s}`} stroke={color} strokeWidth={5} strokeLinecap="round" />
);

const Fig: React.FC<{ n?: number; g?: Geo; vs?: (k: number) => VS; under?: React.ReactNode; over?: React.ReactNode; outline?: number }> = ({ n = 20, g = G, vs, under, over, outline = 1 }) => {
  const P = range(n).map((k) => pos(k, n, g));
  return (
    <Stage>
      <path d={`M ${P.map((p) => p.join(' ')).join(' L ')} Z`} fill="none" stroke={C.line} strokeWidth={6} strokeLinejoin="round" opacity={outline} />
      {under}
      {range(n).map((k) => {
        const s = vs?.(k) ?? {};
        const [x, y] = P[k];
        const fill = s.fill ?? GREY;
        const r = s.r ?? (s.fill ? 22 : 14);
        const o = s.o ?? 1;
        const lp = pos(k, n, g, g.R + 46);
        return (
          <g key={k} opacity={o}>
            {s.glow ? <circle cx={x} cy={y} r={r + 8 + 14 * s.glow} fill="none" stroke={GRN} strokeWidth={6} opacity={0.35 + 0.65 * s.glow} /> : null}
            {s.ring ? <circle cx={x} cy={y} r={r + 9} fill="none" stroke={s.ring} strokeWidth={6} /> : null}
            <circle cx={x} cy={y} r={s.x ? 18 : r} fill={s.x ? '#8d94a4' : fill} />
            {s.x ? <XM x={x} y={y} /> : null}
            {s.label !== undefined ? (
              <text x={lp[0]} y={lp[1]} fontSize={48} fontWeight={800} fill={s.lc ?? C.ink} textAnchor="middle" dominantBaseline="central">
                {s.label}
              </text>
            ) : null}
          </g>
        );
      })}
      {over}
    </Stage>
  );
};

/** A chord between vertices a and b that draws on as p goes 0 to 1. */
const Chord: React.FC<{ a: number; b: number; n?: number; g?: Geo; color: string; w?: number; dash?: boolean; p?: number; o?: number }> = ({ a, b, n = 20, g = G, color, w = 8, dash, p = 1, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const [x1, y1] = pos(a, n, g);
  const [x2, y2] = pos(b, n, g);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '4 18' : undefined} opacity={o} />;
};
/** Dashed variant that stays dashed while drawing. */
const DChord: React.FC<{ a: number; b: number; n?: number; g?: Geo; color: string; o?: number; p?: number }> = ({ a, b, n = 20, g = G, color, o = 1, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const [x1, y1] = pos(a, n, g);
  const [x2, y2] = pos(b, n, g);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={9} strokeLinecap="round" strokeDasharray="22 16" opacity={o} />;
};

const Txt: React.FC<{ x: number; y: number; size?: number; color?: string; o?: number; children: React.ReactNode }> = ({ x, y, size = 64, color = C.ink, o = 1, children }) =>
  o < 0.01 ? null : (
    <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor="middle" dominantBaseline="central" opacity={o}>
      {children}
    </text>
  );

const CHOICES = ['1485', '1520', '1555', '2275', '2300'];

const Chip: React.FC<{ x: number; y: number; i: number; start: number; hl?: number; size?: number; pulseAt?: number; w?: number }> = ({ x, y, i, start, hl, size = 52, pulseAt, w }) => {
  const f = useCurrentFrame();
  const on = hl === undefined ? 0 : ease(f, hl, 10);
  const pu = pulseAt === undefined ? 0 : ease(f, pulseAt, 6) * (1 - ease(f, pulseAt + 8, 16));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', whiteSpace: 'nowrap', ...fadeUp(f, start, 10), background: on > 0.05 ? `rgba(33,196,93,${0.18 + 0.2 * on})` : C.card, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: on > 0.05 ? `4px solid ${C.green}` : pu > 0.02 ? `4px solid rgba(12,194,129,${pu})` : '4px solid transparent' }}>
      <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
      {CHOICES[i]}
    </div>
  );
};

const RulePill: React.FC<{ x: number; y: number; n: 1 | 2; start: number; dim?: number; end?: number }> = ({ x, y, n, start, dim = 0, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - 0.7 * dim) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <Pill x={x} y={y} color={VIO} style={{ opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      Rule {n}: {n === 1 ? 'no neighbors' : 'no opposites'}
    </Pill>
  );
};

const QText: React.FC<{ m1?: number; m2?: number; size?: number }> = ({ m1, m2, size = 40 }) => (
  <>
    How many ways can we choose 4 of the 20 vertices so that no two are{' '}
    {m1 === undefined ? 'next to each other' : <Mark on={m1}>next to each other</Mark>} and no two are {m2 === undefined ? 'opposite' : <Mark on={m2}>opposite</Mark>}?
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = at(scene, 1, 0.2);
  const p1 = ease(f, st, 8);
  const p2 = ease(f, st + 8, 8);
  return (
    <Bg>
      <Fig vs={(k) => (EX.includes(k) ? { fill: GRN } : {})} />
      <Card x={PX} y={250} w={880} start={-10} color={RED} style={{ textAlign: 'center', padding: '10px 30px' }}>
        <div style={{ fontSize: 170, fontWeight: 900, color: C.ink, lineHeight: 1.3 }}>1485?</div>
      </Card>
      <Stage>
        {p1 > 0 && <line x1={1070} y1={270} x2={1070 + 740 * p1} y2={270 + 250 * p1} stroke={RED} strokeWidth={26} strokeLinecap="round" />}
        {p2 > 0 && <line x1={1810} y1={270} x2={1810 - 740 * p2} y2={270 + 250 * p2} stroke={RED} strokeWidth={26} strokeLinecap="round" />}
      </Stage>
      <Say x={PX + 440} y={570} center start={st + 14} size={104} weight={900} color={RED}>Wrong!</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nb0 = at(scene, 1, 0.5);
  const nb1 = at(scene, 2, 0.0);
  const nbO = ease(f, nb0, 8) * (1 - ease(f, nb1 + 4, 14));
  const dq = at(scene, 2, 0.45);
  const dO = ease(f, dq, 12);
  const red = (k: number) => (k === 3 || k === 4 ? nbO : k === 7 || k === 17 ? dO : 0);
  return (
    <Bg>
      <Fig
        vs={(k) => {
          const r = red(k);
          if (r > 0.05) return { fill: RED, r: 14 + 8 * r };
          return {};
        }}
        under={<><Chord a={3} b={4} color={RED} w={14} o={nbO} /><DChord a={7} b={17} color={RED} o={dO} p={dO} /></>}
      />
      <Card x={PX} y={125} w={880} start={at(scene, 0, 0.05)} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px' }}>
        <QText m1={wt(scene, 1, 'next to each other')} m2={wt(scene, 2, 'opposite')} />
      </Card>
      {[0, 1].map((i) => <Chip key={i} x={PX + i * 450} y={430} i={i} start={at(scene, 3, i * 0.5)} pulseAt={at(scene, 3, 0.1 + i * 0.5)} />)}
      {[2, 3].map((i) => <Chip key={i} x={PX + (i - 2) * 450} y={530} i={i} start={at(scene, 4, (i - 2) * 0.5)} pulseAt={at(scene, 4, 0.1 + (i - 2) * 0.5)} />)}
      <Chip x={PX} y={630} i={4} start={at(scene, 5, 0)} pulseAt={at(scene, 5, 0.1)} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = at(scene, 0, 0.45);
  const a1 = at(scene, 1, 0.0);
  const nbO = ease(f, a0, 8) * (1 - ease(f, a1, 10));
  const dO = ease(f, at(scene, 1, 0.35), 12);
  return (
    <Bg>
      <Fig
        vs={(k) => {
          if (k === 3 || k === 4) return nbO > 0.05 ? { fill: RED, r: 14 + 8 * nbO } : {};
          if (k === 7 || k === 17) return dO > 0.05 ? { fill: RED, r: 14 + 8 * dO } : {};
          return EX.includes(k) ? { fill: GRN } : {};
        }}
        under={<><Chord a={3} b={4} color={RED} w={14} o={nbO} /><DChord a={7} b={17} color={RED} o={dO} p={dO} /></>}
      />
      <RulePill x={PX} y={170} n={1} start={at(scene, 0, 0.3)} />
      <MarkIcon ok={false} start={a0} size={64} x={PX + 560} y={166} />
      <Say x={PX} y={260} start={at(scene, 0, 0.3)} size={46} color={C.muted}>no two dots side by side</Say>
      <RulePill x={PX} y={420} n={2} start={at(scene, 1, 0.1)} />
      <MarkIcon ok={false} start={at(scene, 1, 0.35)} size={64} x={PX + 580} y={416} />
      <Say x={PX} y={510} start={at(scene, 1, 0.1)} size={46} color={C.muted}>no two dots straight across</Say>
      <Say x={PX} y={640} start={at(scene, 0, 0.1)} size={46} color={GRN}>a group of 4 dots, order doesn't matter</Say>
    </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Fig vs={(k) => (EX.includes(k) ? { fill: GRN } : {})} />
    <Card x={PX} y={125} w={880} start={-10} style={{ fontSize: 36, fontWeight: 600, lineHeight: 1.3, padding: '14px 28px' }}>
      <QText size={36} />
    </Card>
    <Countdown scene={scene} seconds={5} x={1440} y={600} tick={TICK} />
  </Bg>
);

// ---------- solution 1: gaps ----------
const GAPS = [
  { from: 1, to: 4, mid: 45 },
  { from: 6, to: 11, mid: 153 },
  { from: 13, to: 15, mid: 252 },
  { from: 17, to: 19, mid: 324 },
];
const gapOf = (k: number) => GAPS.findIndex((g) => k >= g.from && k <= g.to);

const Sol1Gaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const gs = (g: number) => t(2, 0.3 + g * 0.17);
  const hop = (j: number) => {
    const s = t(6, 0.1 + j * 0.2);
    return ease(f, s, 6) * (1 - ease(f, s + 24, 12));
  };
  const rowX = (j: number) => PX + 14 + j * 52;
  const rowY = 640;
  const rowGap = (j: number) => (j < 4 ? 0 : j < 10 ? 1 : j < 13 ? 2 : 3);
  const rowO = win(f, t(4, 0), t(6, 0));
  const divAt = [3, 9, 12];
  return (
    <Bg>
      <Fig
        vs={(k) => {
          if (EX.includes(k)) {
            const h = EX.indexOf(k) === 0 ? Math.max(ease(f, t(1, 0.3), 10), 0) : 0;
            return { fill: GRN, glow: Math.max(h * (f < t(6, 0) ? 1 : 0), hop(EX.indexOf(k))) };
          }
          const g = gapOf(k);
          if (g >= 0 && f >= gs(g)) return { fill: GC[g], r: 16 };
          return {};
        }}
        over={
          <>
            {GAPS.map((g, i) => {
              const [x, y] = [G.cx + 150 * Math.sin((g.mid * Math.PI) / 180), G.cy - 150 * Math.cos((g.mid * Math.PI) / 180)];
              return <Txt key={i} x={x} y={y} color={GC[i]} o={ease(f, gs(i) + 8, 10)}>{g.to - g.from + 1}</Txt>;
            })}
          </>
        }
      />
      <RulePill x={PX} y={135} n={1} start={-5} />
      <RulePill x={PX} y={210} n={2} start={-5} dim={ease(f, t(0, 0.3), 10)} />
      <Tag x={PX} y={300} start={t(1, 0.45)} color={GRN} size={48}>20 choices</Tag>
      <Eq x={PX} y={375} start={t(2, 0.75)} end={t(5, 0)} tex="4 + 6 + 3 + 3 = 16" size={56} />
      <Say x={PX} y={470} start={t(3, 0.05)} end={t(5, 0)} size={46} color={RED}>every gap needs 1+ empty dot</Say>
      {/* row of 16 empty dots */}
      <Stage>
        {rowO > 0.01 && (
          <g opacity={rowO}>
            {range(15).map((j) => <line key={j} x1={rowX(j) + 26} y1={rowY - 20} x2={rowX(j) + 26} y2={rowY + 20} stroke={C.muted} strokeWidth={3} opacity={ease(f, wt(scene, 4, 'Drop three'), 8)} />)}
            {range(16).map((j) => <circle key={j} cx={rowX(j)} cy={rowY} r={16} fill={GC[rowGap(j)]} />)}
            {divAt.map((j, i) => {
              const s = wt(scene, 4, 'fifteen spaces') + i * 14;
              const p = ease(f, s, 10);
              return <rect key={j} x={rowX(j) + 26 - 6} y={rowY - 40 - 90 * (1 - p)} width={12} height={80} rx={6} fill={VIO} opacity={p} />;
            })}
          </g>
        )}
      </Stage>
      <Say x={PX} y={710} start={wt(scene, 4, 'fifteen spaces')} end={t(6, 0)} size={44} color={C.muted}>16 dots, 15 spaces, 3 dividers</Say>
      <Eq x={PX} y={395} start={t(5, 0.05)} tex="\dbinom{15}{3} = 455" size={56} />
      <Tag x={PX} y={565} start={wt(scene, 6, 'counted four times')} color={VIO} size={46}>each group counted 4 times</Tag>
      <Card x={PX} y={660} w={640} start={t(7, 0.02)} color={C.green} style={{ height: 180, padding: 0 }}>
        <EqRev x={30} y={24} start={-2} revAt={wt(scene, 7, 'gives')} pre="\dfrac{20 \times 455}{4} =" post="2275" size={56} postColor={C.green} />
      </Card>
    </Bg>
  );
};

// ---------- solution 1: one diameter ----------
const Sol1Diam: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const blk = t(1, 0.4);
  const arcR = t(2, 0.35);
  const arcL = t(2, 0.6);
  const allD = ease(f, t(5, 0.6), 14);
  const ex1 = f >= t(3, 0.25) && f < t(4, 0);
  const ex2 = f >= t(4, 0.35);
  return (
    <Bg>
      <Fig
        vs={(k) => {
          if (k === 0 || k === 10) return { fill: GRN };
          if ([1, 19, 9, 11].includes(k) && f >= blk) return { x: true };
          if (ex1 && (k === 3 || k === 6)) return { fill: GRN };
          if (ex2 && (k === 4 || k === 15)) return { fill: GRN };
          if (k >= 2 && k <= 8 && f >= arcR) return { fill: '#3c83f6', r: 16 };
          if (k >= 12 && k <= 18 && f >= arcL) return { fill: '#f59f0a', r: 16 };
          return {};
        }}
        under={
          <>
            {range(10).map((k) => <Chord key={k} a={k} b={k + 10} color={C.muted} w={5} o={0.3 * allD} />)}
            <Chord a={0} b={10} color={GRN} w={10} p={ease(f, 2, 14)} />
          </>
        }
        over={
          <>
            <Txt x={G.cx + 150} y={G.cy} size={80} color="#3c83f6" o={ease(f, arcR + 8, 10)}>7</Txt>
            <Txt x={G.cx - 150} y={G.cy} size={80} color="#f59f0a" o={ease(f, arcL + 8, 10)}>7</Txt>
          </>
        }
      />
      <RulePill x={PX} y={135} n={2} start={t(0, 0.05)} />
      <Tag x={PX} y={225} start={blk} end={wt(scene, 3, 'six neighbor pairs')} color={RED} size={44}>4 neighbors off limits</Tag>
      <Tag x={PX} y={225} start={wt(scene, 3, 'six neighbor pairs')} color={RED} size={44}>6 neighbor pairs in an arc</Tag>
      <EqRev x={PX} y={325} start={wt(scene, 3, 'Both in one arc')} revAt={wt(scene, 3, 'is fifteen')} pre="\dbinom{7}{2} - 6 = 21 - 6 =" post="15" size={56} />
      <EqRev x={PX} y={485} start={wt(scene, 3, 'Two arcs')} revAt={wt(scene, 3, 'thirty')} pre="15 \times 2 =" post="30" size={56} />
      <EqRev x={PX} y={565} start={wt(scene, 4, 'One in each')} revAt={wt(scene, 4, 'which is')} pre="7 \times 7 =" post="49" size={56} />
      <EqRev x={PX} y={645} start={wt(scene, 5, "That's seventy-nine")} revAt={wt(scene, 5, "That's seventy-nine", 1)} pre="30 + 49 =" post="79" size={56} />
      <EqRev x={PX} y={725} start={wt(scene, 5, 'Ten diameters')} revAt={wt(scene, 5, 'seven hundred ninety')} pre="79 \times 10 =" post="790" size={64} />
    </Bg>
  );
};

// ---------- solution 1: counted twice ----------
const Sol1Double: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const modeB = f >= t(2, 0);
  const bO = ease(f, t(2, 0.35), 10);
  const hl = t(4, 0.93);
  return (
    <Bg>
      <Fig
        vs={(k) => {
          if (!modeB) return [0, 10, 3, 13].includes(k) ? { fill: GRN } : {};
          if ([0, 1, 10, 11].includes(k)) return bO > 0.05 ? { fill: RED, r: 14 + 8 * bO } : { fill: GRN };
          return {};
        }}
        under={
          modeB ? (
            <><Chord a={0} b={10} color={bO > 0.05 ? RED : GRN} w={9} /><Chord a={1} b={11} color={bO > 0.05 ? RED : GRN} w={9} p={ease(f, t(2, 0.1), 12)} /></>
          ) : (
            <><Chord a={0} b={10} color={GRN} w={9} p={ease(f, 2, 12)} /><Chord a={3} b={13} color={GRN} w={9} p={ease(f, 14, 12)} /></>
          )
        }
      />
            <Tag x={PX} y={215} start={t(0, 0.35)} end={t(2, 0)} color={RED} size={48}>counted twice</Tag>
      <EqRev x={PX} y={300} start={wt(scene, 1, 'Pick two')} revAt={wt(scene, 1, 'forty-five')} pre="\tbinom{10}{2} =" post="45" size={60} />
      <EqRev x={PX} y={450} start={wt(scene, 2, 'drop those')} revAt={wt(scene, 2, 'Thirty-five')} pre="45 - 10 =" post="35" size={60} />
      <Say x={PX} y={540} start={wt(scene, 2, 'Diameters side')} size={40} color={C.muted}>10 side-by-side pairs</Say>
      <EqRev x={PX} y={600} start={wt(scene, 3, 'seven hundred ninety')} revAt={wt(scene, 3, 'seven hundred fifty-five')} pre="790 - 35 =" post="755" size={60} />
      <Say x={PX} y={690} start={wt(scene, 3, 'broken groups')} size={40} color={C.muted}>broken groups</Say>
      <EqRev x={PX} y={750} start={wt(scene, 4, 'Take those')} revAt={wt(scene, 4, 'one thousand five hundred twenty')} pre="2275 - 755 =" post="1520" size={72} postColor={C.green} />
      <Pill x={PX + 470} y={285} color={GRN} style={{ opacity: ease(f, hl - 6, 10), fontSize: 52, whiteSpace: 'nowrap' }}>Choice B</Pill>
      <Chime at={t(4, 0.97)} />
      {f >= hl - 4 && f < hl + 80 && <Confetti x={1780} y={470} start={hl} seed={5} />}
    </Bg>
  );
};

// ---------- solution 2: spokes ----------
const Sol2Spokes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const drawn = (k: number) => ease(f, t(0, 0.3 + k * 0.045), 10);
  const l1 = f >= t(1, 0) && f < t(2, 0);
  const l2 = f >= t(2, 0) && f < t(3, 0);
  const l3 = f >= t(3, 0);
  const dimSp = (k: number) => {
    if (f < t(1, 0)) return 1;
    const keep = f < t(2, 0) ? [0, 1, 2, 4] : f < t(3, 0) ? [0, 1] : [0, 1, 2];
    return keep.includes(k) ? (f >= t(3, 0) ? 0.4 : 1) : 0.1;
  };
  const sel = wt(scene, 1, 'one end');
  const xs = [t(3, 0.2), t(3, 0.45), t(3, 0.55), t(3, 0.7)];
  const link = ease(f, wt(scene, 2, 'each end'), 10);
  const zz = (i: number) => ease(f, t(3, 0.72 + i * 0.1), 12);
  const flip = ease(f, wt(scene, 4, 'two choices'), 14);
  return (
    <Bg>
      <Fig
        vs={(k) => {
          if (l1) return f >= sel && [0, 11, 2, 14].includes(k) ? { fill: GRN } : {};
          if (l2) return [0, 1, 10, 11].includes(k) ? { r: 20, fill: C.card, ring: GREY, label: k } : {};
          if (l3) {
            const pick = f >= t(3, 0) && f < t(4, 0);
            if (k === 0) return { fill: GRN, label: 0, lc: GRN };
            if (k === 1) return f >= xs[0] ? { x: true, label: 1, lc: C.muted } : {};
            if (k === 11) return f >= xs[1] ? { fill: GRN, label: 11, lc: GRN } : {};
            if (k === 10 || k === 12) return f >= xs[2] ? { x: true, label: k, lc: C.muted } : {};
            if (k === 2) return f >= xs[3] ? { fill: GRN, label: 2, lc: GRN } : {};
            if (!pick && [10, 1, 12].includes(k)) return {};
          }
          return {};
        }}
        under={
          <>
            {range(10).map((k) => <Chord key={k} a={k} b={k + 10} color={SPC[k]} w={l3 || l2 ? 7 : 8} p={drawn(k)} o={dimSp(k)} />)}
            {l2 && <><Chord a={0} b={1} color={RED} w={14} o={link} /><Chord a={10} b={11} color={RED} w={14} o={link} /></>}
            {l3 && <><Chord a={0} b={11} color={VIO} w={12} p={zz(0)} /><Chord a={11} b={2} color={VIO} w={12} p={zz(1)} /></>}
            {f >= t(4, 0) && <><Chord a={10} b={1} color={C.amber} w={10} p={flip} /><Chord a={1} b={12} color={C.amber} w={10} p={flip} /></>}
          </>
        }
      />
      <Tag x={PX} y={150} start={t(0, 0.45)} color={GRN} size={52}>10 spokes</Tag>
      <Say x={PX} y={245} start={wt(scene, 1, 'pick four')} size={46}>4 spokes, one end of each</Say>
      <Say x={PX} y={335} start={wt(scene, 2, 'each end')} size={50} color={RED}>0 touches 1</Say>
      <Say x={PX} y={405} start={wt(scene, 2, 'exactly one')} size={50} color={RED}>10 touches 11</Say>
      <Eq x={PX} y={495} start={t(3, 0.55)} tex="0 \to 11 \to 2" size={64} color={VIO} />
      <Tag x={PX} y={605} start={wt(scene, 4, 'two choices')} color={GRN} size={52}>2 choices</Tag>
      <Eq x={PX} y={690} start={wt(scene, 4, 'two choices', 1)} tex="10 \to 1 \to 12" size={64} color={C.amber} />
    </Bg>
  );
};

// ---------- solution 2: runs table ----------
const RING = (spokes: number[]) => (
  <svg width={52} height={52} viewBox="-55 -55 110 110">
    <circle r={40} fill="none" stroke={C.line} strokeWidth={5} />
    {range(10).map((k) => {
      const a = (2 * Math.PI * k) / 10;
      const on = spokes.includes(k);
      return <circle key={k} cx={40 * Math.sin(a)} cy={-40 * Math.cos(a)} r={on ? 11 : 7} fill={on ? VIO : GREY} />;
    })}
  </svg>
);
const ROWS = [
  { label: '4 separate', spokes: [0, 2, 4, 6], ends: [0, 2, 4, 6], pre: '10 \\cdot \\tbinom{5}{3}/4 = 25', post: '\\times 16 = 400' },
  { label: '1 pair + 2 singles', spokes: [0, 1, 4, 7], ends: [0, 11, 4, 7], pre: '10 \\times (15 - 5) = 100', post: '\\times 8 = 800' },
  { label: '2 runs (3+1 or 2+2)', spokes: [0, 1, 3, 4], ends: [0, 11, 3, 14], pre: '10\\times5 + \\tfrac{10\\times5}{2} = 75', post: '\\times 4 = 300' },
  { label: '4 in a row', spokes: [0, 1, 2, 3], ends: [0, 11, 2, 13], pre: '10', post: '\\times 2 = 20' },
];

const Sol2Runs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const cur = f < t(1, 0) ? 0 : f < t(3, 0) ? 1 : f < t(5, 0) ? 2 : f < t(6, 0) ? 3 : -1;
  const fade = 1 - ease(f, t(8, 0), 12);
  const rowLine = [0, 1, 3, 5];
  const eqLine = [0, 2, 3, 5];
  const timesLine = [0, 2, 4, 5];
  const word = ['picks by the', 'hundred picks', 'seventy-five', 'ten picks'];
  const timesW = ['Times sixteen', 'Times eight', 'Times four', 'Times two'];
  return (
    <Bg>
      <Fig
        vs={(k) => (cur >= 0 && ROWS[cur].ends.includes(k) ? { fill: GRN } : {})}
        under={range(10).map((k) => <Chord key={k} a={k} b={k + 10} color={SPC[k]} w={cur >= 0 && ROWS[cur].spokes.includes(k) ? 9 : 4} o={cur >= 0 ? (ROWS[cur].spokes.includes(k) ? 1 : 0.12) : 0.2} />)}
      />
      <div style={{ opacity: fade }}>
        {ROWS.map((r, i) => {
          const y = [100, 245, 390, 535][i];
          const s = t(rowLine[i], 0.02);
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: PX, top: y, opacity: ease(f, s, 12) }}>{RING(r.spokes)}</div>
              <Say x={PX + 70} y={y + 4} start={s} size={40} color={C.muted}>{r.label}</Say>
              <EqRev x={PX} y={y + 58} start={t(eqLine[i], 0.02)} revAt={wt(scene, timesLine[i], timesW[i])} pre={r.pre} post={r.post} size={52} postColor={C.ink} />
            </div>
          );
        })}
      </div>
      <Eq x={PX} y={695} start={t(6, 0.05)} end={t(7, 0.1)} tex="25 + 100 + 75 + 10 = 210 = \dbinom{10}{4}" size={48} />
      <MarkIcon ok start={t(6, 0.7)} size={50} x={PX - 66} y={745} />
      <Eq x={PX} y={720} start={t(7, 0.1)} tex="400 + 800 + 300 + 20 = 1520" size={52} color={C.green} />
      <Card x={PX} y={290} w={880} start={t(8, 0.15)} color={GRN} style={{ textAlign: 'center', fontSize: 58, fontWeight: 900, lineHeight: 1.3 }}>
        pick the pairs, then the ends
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TrapLetter: React.FC<{ y: number; l: string; start: number }> = ({ y, l, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: 24, top: y, width: 64, height: 64, borderRadius: 18, background: RED, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>{l}</div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const dbl = ease(f, t(1, 0.2), 14);
  return (
    <Bg>
      <Fig
        vs={(k) => ([0, 10, 3, 13].includes(k) ? { fill: dbl > 0.05 ? RED : GRN } : {})}
        under={<><Chord a={0} b={10} color={dbl > 0.05 ? RED : GRN} w={9} /><Chord a={3} b={13} color={dbl > 0.05 ? RED : GRN} w={9} /></>}
      />
      <Card x={PX} y={120} w={880} start={t(0, 0)} color={RED} style={{ height: 155, padding: 0 }}>
        <TrapLetter y={40} l="A" start={t(0, 0)} />
        <EqRev x={110} y={20} start={t(0, 0.05)} revAt={wt(scene, 1, 'one thousand four hundred')} pre="2275 - 790 =" post="1485" size={56} />
        <Say x={110} y={98} start={wt(scene, 1, 'removes each')} size={38} color={RED}>doubles removed twice</Say>
      </Card>
      <Card x={PX} y={292} w={880} start={t(2, 0)} color={RED} style={{ height: 215, padding: 0 }}>
        <TrapLetter y={20} l="C" start={t(2, 0)} />
        <Eq x={110} y={4} start={t(2, 0.1)} end={t(3, 0.02)} tex="1555" size={56} />
        <Eq x={110} y={4} start={t(3, 0.05)} tex="2275 - 720 = 1555" size={56} />
        <Eq x={24} y={84} start={wt(scene, 3, 'seven hundred ninety minus')} tex="720 = 790 - 2 \times 35 = 790 - 70" size={48} />
        <Say x={110} y={158} start={wt(scene, 3, 'Those double')} size={38} color={RED}>doubles stay in</Say>
      </Card>
      <Card x={PX} y={524} w={880} start={t(4, 0)} color={RED} style={{ height: 105, padding: 0 }}>
        <TrapLetter y={22} l="D" start={t(4, 0)} />
        <Eq x={110} y={14} start={t(4, 0.1)} tex="2275" size={56} />
        <Say x={330} y={32} start={wt(scene, 4, 'forgets')} size={40} color={RED}>rule 2 forgotten</Say>
      </Card>
      <Card x={PX} y={646} w={880} start={t(5, 0)} color={RED} style={{ height: 150, padding: 0 }}>
        <TrapLetter y={20} l="E" start={t(5, 0)} />
        <Eq x={110} y={4} start={t(5, 0.1)} tex="2300 > 2275" size={56} />
        <Say x={110} y={88} start={wt(scene, 5, 'Adding a rule')} size={38} color={RED}>a rule can't add groups</Say>
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const G12: Geo = G;
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Fig n={12} g={G12} />
    <Tag x={PX} y={200} start={at(scene, 0, 0.1)} color={VIO} size={56}>12-gon</Tag>
    <Card x={PX} y={330} w={880} start={at(scene, 0, 0.45)} color={GRN} style={{ textAlign: 'center', fontSize: 54, fontWeight: 900, lineHeight: 1.3 }}>
      Choose 4 dots: no neighbors, no opposites
    </Card>
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Fig n={12} g={G12} />
    <Card x={PX} y={125} w={880} start={-10} style={{ fontSize: 40, fontWeight: 700, lineHeight: 1.3, padding: '16px 30px', textAlign: 'center' }}>
      12 dots. Choose 4: no neighbors, no opposites.
    </Card>
    <Countdown scene={scene} seconds={5} x={1440} y={600} tick={TICK} />
  </Bg>
);

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const blk = t(1, 0.3);
  const arcs = t(1, 0.5);
  const dbl = f >= t(3, 0);
  const g12 = (k: number): VS => {
    if (dbl) return [0, 6, 2, 8].includes(k) ? { fill: GRN } : {};
    if (f < t(1, 0)) return {};
    if (k === 0 || k === 6) return { fill: GRN };
    if ([1, 11, 5, 7].includes(k) && f >= blk) return { x: true };
    if ([2, 3, 4].includes(k) && f >= arcs) return { fill: '#3c83f6', r: 16 };
    if ([8, 9, 10].includes(k) && f >= arcs) return { fill: '#f59f0a', r: 16 };
    return {};
  };
  const ans = wt(scene, 4, 'forty-eight');
  return (
    <Bg>
      <Fig
        n={12}
        g={G12}
        vs={g12}
        under={
          dbl ? (
            <><Chord a={0} b={6} n={12} color={GRN} w={9} /><Chord a={2} b={8} n={12} color={GRN} w={9} p={ease(f, t(3, 0.2), 12)} /></>
          ) : f >= t(1, 0) ? (
            <Chord a={0} b={6} n={12} color={GRN} w={10} p={ease(f, t(1, 0.05), 12)} />
          ) : null
        }
        over={
          !dbl && f >= arcs ? (
            <>
              <Txt x={G.cx + 150} y={G.cy} size={80} color="#3c83f6" o={ease(f, arcs + 6, 10)}>3</Txt>
              <Txt x={G.cx - 150} y={G.cy} size={80} color="#f59f0a" o={ease(f, arcs + 6, 10)}>3</Txt>
            </>
          ) : null
        }
      />
      <Eq x={PX} y={110} start={t(0, 0.05)} tex="\dfrac{12 \times \dbinom{7}{3}}{4} = \dfrac{12 \times 35}{4} = 105" size={46} />
      <Say x={PX} y={320} start={wt(scene, 1, 'Same arc')} end={t(5, 0)} size={40} color={C.muted}>same arc: 2 ways in all</Say>
      <Eq x={PX} y={370} start={wt(scene, 1, 'One in each')} end={t(5, 0)} tex="3 \times 3 = 9" size={56} />
      <Say x={PX + 330} y={388} start={wt(scene, 1, 'One in each')} end={t(5, 0)} size={38} color={C.muted}>one in each arc</Say>
      <Eq x={PX} y={450} start={t(2, 0.05)} end={t(5, 0)} tex="2 + 9 = 11,\; 11 \times 6 = 66" size={56} />
      <Eq x={PX} y={525} start={t(3, 0.1)} end={t(5, 0)} tex="\tbinom{6}{2} - 6 = 15 - 6 = 9" size={56} />
      <EqRev x={PX} y={675} start={t(4, 0.05)} revAt={ans} pre="105 - 66 + 9 =" post="48" size={64} postColor={C.green} />
      <Chime at={t(4, 0.97)} />
      {f >= ans && f < ans + 80 && <Confetti x={1700} y={715} start={ans} seed={8} />}
      <Card x={PX} y={400} w={620} start={wt(scene, 5, 'thirty-nine')} color={RED} style={{ height: 100, padding: 0 }}>
        <Eq x={28} y={10} start={-2} tex="105 - 66 = 39" size={56} color={RED} />
      </Card>
      <Say x={PX} y={520} start={wt(scene, 5, 'thirty-nine')} size={40} color={RED}>the doubles came out twice</Say>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <Bg>
      <Fig vs={(k) => (EX.includes(k) ? { fill: GRN } : {})} />
      <Card x={PX} y={190} w={880} start={t(0, 0.1)} color={GRN} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '24px 36px' }}>
        Count with one rule first, then remove the groups that break the second.
      </Card>
      <Card x={PX} y={500} w={880} start={t(1, 0.1)} color={RED} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '24px 36px' }}>
        Breaks it twice? Remove it once.
      </Card>
      <SignOff start={t(2, 0.1)} text="Keep exploring!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-gaps': Sol1Gaps,
  'sol1-diameter': Sol1Diam,
  'sol1-double': Sol1Double,
  'sol2-spokes': Sol2Spokes,
  'sol2-runs': Sol2Runs,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => {
  const g: Geo = { cx: 330, cy: 320, R: 255 };
  const P = (k: number) => pos(k, 20, g);
  const [ax, ay] = P(7);
  const [bx, by] = P(17);
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  return (
    <ThumbFrame
      chip="AMC 10 Practice"
      lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Think It&apos;s</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>1485<span style={{ color: C.ink }}>?</span></span>]}
    >
      <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
        <path d={`M ${range(20).map((k) => P(k).join(' ')).join(' L ')} Z`} fill="none" stroke="#c4cad6" strokeWidth={8} strokeLinejoin="round" />
        <line x1={ax} y1={ay} x2={bx} y2={by} stroke={RED} strokeWidth={10} strokeLinecap="round" strokeDasharray="26 18" />
        {range(20).map((k) => {
          const [x, y] = P(k);
          const on = EX.includes(k);
          const bad = k === 7 || k === 17;
          return <circle key={k} cx={x} cy={y} r={on ? 30 : bad ? 24 : 17} fill={on ? GRN : bad ? RED : GREY} />;
        })}
        <circle cx={mx} cy={my} r={44} fill={RED} />
        <path d={`M ${mx - 18} ${my - 18} L ${mx + 18} ${my + 18} M ${mx + 18} ${my - 18} L ${mx - 18} ${my + 18}`} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
      </svg>
    </ThumbFrame>
  );
};
