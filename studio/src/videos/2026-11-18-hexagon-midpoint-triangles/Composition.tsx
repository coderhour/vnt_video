import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { DK, G0, Hex, RED, Ring, Seg, Tri, ext, pts, pulse, sideDots, type DS, type Geo } from './hex';
import { CHIME, Card, ChoiceChip, Eq, EqRev, MarkIcon, SLUG, Say, Tag, TICK, VIO } from './parts';

export { SLUG };

const GRN = C.primary;
const BLU = C.blue;
const AMB = C.amber;
const P = pts();
const PX = 1010;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Frame where `phrase` starts (w = 0) or ends (w = 1) in line i, from its share of the line's characters. */
const wt = (s: Scene, i: number, phrase: string, w = 0) => {
  const t = s.lines[i].text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const k = t.indexOf(phrase);
  if (k < 0) throw new Error(`wt: "${phrase}" not in line ${i} of ${s.id}`);
  return at(s, i, Math.min(0.97, ((k + w * phrase.length) / t.length) * 0.94 + 0.02));
};

const CHOICES = ['208', '212', '214', '216', '220'];

/** Choice row; `hl` = [index, frame] turns that choice green from the frame on. */
const CRow: React.FC<{ x: number; y: number; size?: number; gap?: number; pulseAt?: (i: number) => number; hl?: [number, number] }> = ({ x, y, size = 42, gap = 12, pulseAt, hl }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', ...fadeUp(f, -5, 10) }}>
      {CHOICES.map((c, i) => {
        const pu = pulseAt ? ease(f, pulseAt(i), 6) * (1 - ease(f, pulseAt(i) + 8, 14)) : 0;
        const on = hl && hl[0] === i ? ease(f, hl[1], 10) : 0;
        return (
          <div key={i} style={{ background: on > 0.05 ? `rgba(33,196,93,${0.18 + 0.2 * on})` : C.card, borderRadius: 18, padding: '10px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: on > 0.05 ? `4px solid ${C.green}` : pu > 0.02 ? `4px solid rgba(12,194,129,${pu})` : '4px solid transparent', transform: `scale(${1 + 0.08 * pu + 0.06 * on})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QText: React.FC<{ m?: number; text?: string }> = ({ m }) => {
  const a = 'The figure shows the 6 corners of a regular hexagon and the midpoints of its 6 sides. ';
  return (
    <>
      {a}
      {m === undefined ? 'How many triangles' : <Mark on={m}>How many triangles</Mark>} have all three vertices among these 12 points?
    </>
  );
};
const QCard: React.FC<{ y?: number; size?: number; m?: number; w?: number; x?: number }> = ({ y = 140, size = 42, m, w = 880, x = 1000 }) => (
  <Card x={x} y={y} w={w} start={-10} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '18px 32px' }}>
    <QText m={m} />
  </Card>
);

/** Verdict under the figure: icon + words. */
const Verdict: React.FC<{ ok: boolean; start: number; end?: number; children: string; y?: number }> = ({ ok, start, end, children, y = 760 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 300, width: 600, top: y, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, opacity: o, fontSize: 48, fontWeight: 800, color: ok ? C.green : RED }}>
      <MarkIcon ok={ok} size={56} start={start} />
      {children}
    </div>
  );
};

// ---- flat sides: red segments with red dots ----
const sideP = (f: number, s: number, off?: number) => ease(f, s, 14) * (off === undefined ? 1 : 1 - ease(f, off, 10));
const FlatSides: React.FC<{ g?: Geo; starts: number[]; off?: number; w?: number }> = ({ g = G0, starts, off, w = 12 }) => {
  const f = useCurrentFrame();
  const Q = pts(g);
  return (
    <>
      {range(6).map((i) => (
        <Seg key={i} a={Q[i]} b={Q[(i + 1) % 6]} p={sideP(f, starts[i], off)} o={1} w={w} />
      ))}
    </>
  );
};
const redDots = (f: number, starts: number[], off?: number, base?: (i: number) => DS | undefined) => (i: number): DS => {
  for (let s = 0; s < 6; s++) if (sideDots(s).includes(i) && sideP(f, starts[s], off) > 0.4) return { color: RED, ...(base?.(i) ?? {}) };
  return base?.(i) ?? {};
};
const NEVER = 1e9;
const ALL6 = (s: number, step = 6) => range(6).map((i) => s + i * step);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri = wt(scene, 0, 'make a triangle');
  const fl = wt(scene, 0, 'Not if they line up');
  return (
    <Bg>
      <Hex
        popAt={0}
        dots={(i) => (sideDots(0).includes(i) && f >= fl + 4 ? { color: RED } : {})}
        under={
          <>
            <Tri p={[P[1], P[8], P[5]]} progress={ease(f, tri, 20)} />
            <Seg a={P[0]} b={P[1]} p={ease(f, fl, 12)} w={14} />
          </>
        }
      />
      <Tag x={950} y={245} start={fl + 8} color={RED} size={52}>flat!</Tag>
      <Tag x={600} y={765} center start={wt(scene, 0, 'twelve dots')} color={DK} size={46}>12 dots</Tag>
      <Say x={PX} y={330} start={-10} size={92} weight={900}>Any 3 dots</Say>
      <Say x={PX} y={440} start={-10} size={92} weight={900}>make a triangle?</Say>
      <Say x={PX} y={580} start={fl} size={80} weight={900} color={RED}>Not if they line up!</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c0 = at(scene, 0, 0.55);
  const m0 = at(scene, 1, 0.2);
  return (
    <Bg>
      <Hex dots={(i) => (i < 6 ? { glow: pulse(f, c0 + i * 5) } : { glow: pulse(f, m0 + (i - 6) * 5) })} />
      <Tag x={600} y={765} center start={c0} end={at(scene, 1, 0.1)} color={DK} size={46}>6 corners</Tag>
      <Tag x={600} y={765} center start={at(scene, 1, 0.15)} end={wt(scene, 1, 'twelve dots')} color={DK} size={46}>6 midpoints</Tag>
      <Tag x={600} y={765} center start={wt(scene, 1, 'twelve dots')} color={DK} size={46}>12 dots</Tag>
      <QCard m={wt(scene, 2, 'How many triangles')} />
      <CRow x={990} y={440} pulseAt={(i) => at(scene, 3, 0.1 + 0.17 * i)} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wt(scene, 1, 'A triangle needs');
  const t2 = wt(scene, 1, 'NOT on one');
  const l2 = at(scene, 2, 0);
  const mini = (cx: number): Geo => ({ cx, cy: 545, R: 130 });
  const g1 = mini(1230), g2 = mini(1640);
  const Q1 = pts(g1), Q2 = pts(g2);
  return (
    <Bg>
      <Hex
        dots={(i) => (sideDots(0).includes(i) && f >= t2 + 6 && f < l2 ? { color: RED } : {})}
        under={
          <>
            <Tri p={[P[1], P[8], P[5]]} progress={ease(f, t1, 18)} o={1 - ease(f, t2, 8)} />
            <Seg a={P[0]} b={P[1]} p={ease(f, t2 + 4, 12) * (1 - ease(f, l2, 10))} w={14} />
          </>
        }
      />
      <Verdict ok start={t1 + 10} end={t2}>triangle</Verdict>
      <Verdict ok={false} start={t2 + 14} end={l2}>not a triangle</Verdict>
      <QCard size={34} />
      <Hex g={g1} n={12} popAt={l2} under={<Tri p={[Q1[0], Q1[2], Q1[4]]} progress={ease(f, l2 + 20, 16)} />} />
      <Hex g={g2} n={12} popAt={l2 + 6} under={<Tri p={[Q2[1], Q2[3], Q2[5]]} progress={ease(f, l2 + 40, 16)} color={VIO} />} />
      <Tag x={1435} y={715} center start={at(scene, 2, 0.35)} color={VIO} size={46}>different triangles</Tag>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Hex />
    <QCard size={36} y={125} />
    <CRow x={990} y={375} size={40} />
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.68)', transformOrigin: '1440px 480px' }}>
      <Countdown scene={scene} seconds={5} x={1440} y={760} tick={TICK} />
    </div>
  </Bg>
);

// ---------- sol1-pick ----------
const PICK = [2, 11, 4]; // corner C, midpoint of FA, corner E
const S1P: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pk = [at(scene, 1, 0.3), at(scene, 1, 0.58), at(scene, 1, 0.95)];
  const state = f < pk[0] ? 0 : f < pk[1] ? 1 : f < pk[2] ? 2 : 3;
  const l3 = at(scene, 3, 0);
  const COL = [AMB, BLU, '#ec4899'];
  const glowAll = ease(f, at(scene, 1, 0.02), 10);
  const dots = (i: number): DS => {
    const k = PICK.indexOf(i);
    if (f >= l3 + 10 && k >= 0) return { color: COL[k], ring: COL[k] };
    if (k >= 0 && k < state) return { ring: GRN };
    return state < 3 && f >= at(scene, 1, 0.02) && !PICK.slice(0, state).includes(i) ? { glow: glowAll } : {};
  };
  const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const planOff = at(scene, 1, 0);
  const chipsOff = at(scene, 2, 0.02);
  return (
    <Bg>
      <Hex
        dots={dots}
        over={
          <>
            {range(3).map((k) => (
              <g key={k} opacity={ease(f, pk[k], 8) * (1 - ease(f, l3 + 6, 8))}>
                <circle cx={P[PICK[k]][0] + 30} cy={P[PICK[k]][1] - 32} r={24} fill={GRN} />
                <text x={P[PICK[k]][0] + 30} y={P[PICK[k]][1] - 31} textAnchor="middle" dominantBaseline="middle" fontSize={32} fontWeight={900} fill="#fff" fontFamily="Nunito">{k + 1}</text>
              </g>
            ))}
          </>
        }
      />
      <Card x={1000} y={150} w={880} start={at(scene, 0, 0.1)} end={planOff} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.5 }}>
        <div>1. count all groups of 3 dots</div>
        <div>2. cross out the flat ones</div>
      </Card>
      <Say x={PX} y={170} start={wt(scene, 1, 'twelve choices')} end={chipsOff} size={54}>1st dot: <b style={{ fontWeight: 900 }}>12</b> choices</Say>
      <Say x={PX} y={255} start={wt(scene, 1, 'eleven')} end={chipsOff} size={54}>2nd dot: <b style={{ fontWeight: 900 }}>11</b> left</Say>
      <Say x={PX} y={340} start={wt(scene, 1, 'ten are left')} end={chipsOff} size={54}>3rd dot: <b style={{ fontWeight: 900 }}>10</b> left</Say>
      <EqRev x={PX} y={170} start={at(scene, 2, 0.05)} revAt={wt(scene, 2, 'one thousand')} pre="12 \times 11 \times 10 =" post="1{,}320" size={64} />
      {perms.map((p, i) => {
        const col = i % 2, row = Math.floor(i / 2);
        const s = at(scene, 3, 0.3 + 0.08 * i);
        const o = ease(f, s, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: PX + col * 270, top: 300 + row * 76, display: 'flex', gap: 14, padding: '10px 24px', background: C.card, borderRadius: 20, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
            {p.map((k) => (
              <div key={k} style={{ width: 40, height: 40, borderRadius: '50%', background: COL[k] }} />
            ))}
          </div>
        );
      })}
      <EqRev x={PX} y={545} start={wt(scene, 3, 'three times two')} revAt={wt(scene, 3, 'six orders')} pre="3 \times 2 \times 1 =" post="6" size={60} />
      <EqRev x={PX} y={650} start={at(scene, 4, 0.05)} revAt={wt(scene, 4, 'two hundred twenty groups')} pre="1320 \div 6 =" post="220" size={64} />
      <Say x={PX} y={745} start={wt(scene, 4, 'two hundred twenty groups')} size={42} color={C.muted}>groups of 3 dots</Say>
    </Bg>
  );
};

// ---------- sol1-flat ----------
const S1F: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0.55), l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0), l4 = at(scene, 4, 0), l5 = at(scene, 5, 0), l6 = at(scene, 6, 0);
  // red sides: side 0 from line 0; the rest one by one in line 2; off in 3..4; all back in 5.
  const starts = [l0, ...range(5).map((i) => at(scene, 2, 0.25 + 0.11 * i))];
  const redA = (i: number) => sideP(f, starts[i], l3);
  const redB = (i: number) => sideP(f, l5 + 4 + i * 5, undefined);
  const visP = (i: number) => (f < l3 ? redA(i) : f < l5 ? 0 : redB(i));
  const edgeG = ease(f, l3 + 4, 14) * (1 - ease(f, l4, 10));
  const nFlat = range(6).filter((i) => f >= starts[i] + 2 && f < l3).length;
  const [c1a, c1b] = ext(P[2], P[11], 0.1, 0.1);
  const [c2a, c2b] = ext(P[7], P[9], 0.1, 0.1);
  const e1 = wt(scene, 4, 'A straight line');
  const e2 = wt(scene, 4, 'cross the edge only twice');
  const e3 = wt(scene, 4, 'unless it runs');
  const along = ext(P[0], P[1], 0.1, 0.1);
  const lineO = 1 - ease(f, e3, 10);
  const dots = (i: number): DS => {
    for (let s = 0; s < 6; s++) if (sideDots(s).includes(i) && visP(s) > 0.4) return { color: RED };
    if (f >= l1 && f < l2 && (i === 0 || i === 1 || i === 6)) return { ring: AMB };
    if (f >= e3 + 6 && f < l5 && sideDots(0).includes(i)) return { color: RED, ring: AMB };
    return {};
  };
  const cross = [P[2], P[11], P[7], P[9]];
  return (
    <Bg>
      <Hex
        dots={dots}
        under={
          <>
            <path d={`M ${range(6).map((i) => P[i].join(' ')).join(' L ')} Z`} fill="none" stroke={GRN} strokeWidth={18} strokeLinejoin="round" opacity={0.5 * edgeG} />
            {range(6).map((i) => (
              <Seg key={i} a={P[i]} b={P[(i + 1) % 6]} p={visP(i)} w={12} />
            ))}
            <Seg a={c1a} b={c1b} color={BLU} w={7} p={ease(f, e1, 16) * lineO} />
            <Seg a={c2a} b={c2b} color={BLU} w={7} p={ease(f, e2, 16) * lineO} />
            <Seg a={along[0]} b={along[1]} color={RED} w={14} p={ease(f, e3 + 2, 14)} o={1 - ease(f, l5, 8)} />
          </>
        }
        over={
          <>
            {cross.map((q, k) => (
              <Ring key={k} at={q} r={30} p={ease(f, k < 2 ? e1 + 14 : e2 + 14, 10) * lineO} />
            ))}
          </>
        }
      />
      <Say x={PX} y={150} start={-10} size={84} weight={900}>220</Say>
      <Say x={PX + 230} y={178} start={-10} size={42} color={C.muted}>groups of 3 dots</Say>
      <Say x={790} y={92} start={l1 + 6} end={l2} size={40} color={C.muted}>corner</Say>
      <Say x={955} y={430} start={l1 + 14} end={l2} size={40} color={C.muted}>corner</Say>
      <Say x={860} y={296} start={l1 + 22} end={l2} size={40} color={C.muted}>midpoint</Say>
      <Tag x={1090} y={330} start={l0} end={l1} color={RED} size={46}>flat</Tag>
      <Tag x={1090} y={330} start={at(scene, 1, 0.55)} end={l2} color={RED} size={46}>flat, not a triangle</Tag>
      <Tag x={PX} y={330} start={starts[1]} end={l3} color={RED} size={50}>{`${nFlat} flat`}</Tag>
      <Tag x={PX} y={330} start={l3 + 6} end={l4} color={GRN} size={46}>12 dots on the edge</Tag>
      <Tag x={PX} y={330} start={e2} end={l5} color={AMB} size={46}>only 2 crossings</Tag>
      <Tag x={PX} y={410} start={e3} end={l5} color={RED} size={46}>unless along a side</Tag>
      <Tag x={PX} y={330} start={wt(scene, 5, 'three dots in a row')} end={l6} color={RED} size={46}>3 in a row: one side</Tag>
      <Tag x={PX} y={410} start={wt(scene, 5, 'Just the six')} end={l6} color={RED} size={46}>6 flat</Tag>
      <EqRev x={PX} y={300} start={l6} revAt={wt(scene, 6, 'two hundred fourteen')} pre="220 - 6 =" post="214" size={72} />
      <Confetti x={1560} y={560} start={wt(scene, 6, 'two hundred fourteen')} seed={7} />
      <Answer x={1560} y={560} value="214" start={wt(scene, 6, 'two hundred fourteen')} chime={CHIME} />
      <div style={{ position: 'absolute', left: 0, top: 0 }}>
        <CRow x={990} y={730} hl={[2, wt(scene, 6, 'Choice C')]} />
      </div>
    </Bg>
  );
};

// ---------- sol2 ----------
const ROW = { r1: 160, r2: 300, r3: 385, r4: 600 };
const COLX = { lab: 1000, work: 1300, res: 1790 };
const Res: React.FC<{ y: number; start: number; v: string; color?: string }> = ({ y, start, v, color = C.ink }) => (
  <Say x={COLX.res} y={y} start={start} size={64} weight={900} color={color}>{v}</Say>
);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const type = t(0, 0.35);
  const mix = ease(f, type, 14);
  const dots = (i: number): DS => ({ color: i < 6 ? (mix > 0.5 ? GRN : DK) : mix > 0.5 ? VIO : DK });
  const flatAt = wt(scene, 4, 'But six are flat');
  const ln = ext(P[7], P[9], 0.12, 0.12);
  const l7 = t(7, 0.1);
  const redSide = ease(f, flatAt, 12) * (1 - ease(f, t(6), 10));
  const hide = t(9, 0.5);
  const allRed = ALL6(hide, 6);
  const rd = redDots(f, allRed);
  const trio = (a: number, b: number, c: number, s: number, e: number, col: string) => (
    <Tri p={[P[a], P[b], P[c]]} progress={ease(f, s, 16)} o={1 - ease(f, e, 10)} color={col} />
  );
  const Lab: React.FC<{ y: number; a: string; b?: string; ca: string; cb?: string }> = ({ y, a, b, ca, cb }) => (
    <div style={{ position: 'absolute', left: COLX.lab, top: y, fontSize: 40, fontWeight: 800, lineHeight: 1.2, opacity: ease(f, t(0, 0.7), 12), whiteSpace: 'nowrap' }}>
      <div style={{ color: ca }}>{a}</div>
      {b && <div style={{ color: cb }}>{b}</div>}
    </div>
  );
  const sep = (y: number) => <div style={{ position: 'absolute', left: COLX.lab, width: 880, top: y, height: 3, background: C.line, opacity: ease(f, t(0, 0.7), 12) }} />;
  return (
    <Bg>
      <Hex
        dots={(i) => {
          const r = rd(i);
          if (f >= hide && r.color) return r;
          if (f >= flatAt && f < t(6) && sideDots(0).includes(i) && redSide > 0.4) return { color: RED };
          return dots(i);
        }}
        under={
          <>
            {trio(0, 2, 4, t(1, 0.05), t(2, 0.05), GRN)}
            {trio(6, 8, 10, t(2, 0.1), t(3, 0.05), VIO)}
            {trio(0, 2, 10, t(3, 0.1), t(4), GRN)}
            {trio(0, 7, 9, t(6, 0.05), t(8), GRN)}
            <Seg a={P[0]} b={P[1]} p={redSide} w={14} />
            <Seg a={ln[0]} b={ln[1]} color={BLU} w={7} p={ease(f, l7, 16) * (1 - ease(f, t(8), 10))} />
            {range(6).map((i) => (
              <Seg key={i} a={P[i]} b={P[(i + 1) % 6]} p={sideP(f, allRed[i])} w={12} />
            ))}
          </>
        }
        over={
          <>
            <Ring at={P[7]} p={ease(f, l7 + 14, 10) * (1 - ease(f, t(8), 10))} r={30} />
            <Ring at={P[9]} p={ease(f, l7 + 14, 10) * (1 - ease(f, t(8), 10))} r={30} />
          </>
        }
      />
      {/* legend */}
      <div style={{ position: 'absolute', left: 330, top: 758, display: 'flex', gap: 50, fontSize: 42, fontWeight: 800, opacity: ease(f, t(0, 0.2), 12) }}>
        <span><span style={{ color: GRN }}>●</span> corner</span>
        <span><span style={{ color: VIO }}>●</span> midpoint</span>
      </div>
      {/* table */}
      <Say x={1760} y={112} start={t(0, 0.7)} size={34} weight={700} color={C.muted}>triangles</Say>
      <Lab y={ROW.r1} a="3 corners" ca={GRN} />
      {sep(ROW.r2 - 14)}
      <Lab y={ROW.r2} a="3 midpoints" ca={VIO} />
      {sep(ROW.r3 - 14)}
      <Lab y={ROW.r3} a="2 corners" b="+ 1 midpoint" ca={GRN} cb={VIO} />
      {sep(ROW.r4 - 14)}
      <Lab y={ROW.r4} a="1 corner" b="+ 2 midpoints" ca={GRN} cb={VIO} />
      {/* row 1 */}
      <EqRev x={COLX.work} y={ROW.r1} start={t(1, 0.1)} revAt={wt(scene, 1, 'one hundred twenty')} pre="6 \times 5 \times 4 =" post="120" size={48} />
      <EqRev x={COLX.work} y={ROW.r1 + 62} start={wt(scene, 1, 'Over six orders')} revAt={wt(scene, 1, "that's twenty")} pre="120 \div 6 =" post="20" size={48} />
      <Res y={ROW.r1 + 20} start={wt(scene, 1, "that's twenty")} v="20" />
      {/* row 2 */}
      <Say x={COLX.work} y={ROW.r2 + 4} start={wt(scene, 2, 'six of them')} size={42} color={C.muted}>6 midpoints too</Say>
      <Res y={ROW.r2 - 6} start={wt(scene, 2, 'twenty more')} v="20" />
      {/* row 3 */}
      <EqRev x={COLX.work} y={ROW.r3} start={wt(scene, 3, 'six times five')} revAt={wt(scene, 3, 'fifteen pairs')} pre="6 \times 5 \div 2 =" post="15" size={48} />
      <Say x={1708} y={ROW.r3 + 10} start={wt(scene, 3, 'fifteen pairs')} size={36} color={C.muted}>pairs</Say>
      <EqRev x={COLX.work} y={ROW.r3 + 62} start={wt(scene, 4, 'Fifteen pairs')} revAt={wt(scene, 4, 'is ninety')} pre="15 \times 6 =" post="90" size={48} />
      <Say x={1655} y={ROW.r3 + 72} start={flatAt} size={36} weight={800} color={RED}>6 flat</Say>
      <EqRev x={COLX.work} y={ROW.r3 + 124} start={t(5, 0.05)} revAt={wt(scene, 5, 'eighty-four')} pre="90 - 6 =" post="84" size={48} />
      <Res y={ROW.r3 + 60} start={wt(scene, 5, 'eighty-four')} v="84" />
      {/* row 4 */}
      <EqRev x={COLX.work} y={ROW.r4} start={wt(scene, 6, 'Six corners')} revAt={wt(scene, 6, 'is ninety')} pre="6 \times 15 =" post="90" size={48} />
      <Say x={COLX.work} y={ROW.r4 + 66} start={wt(scene, 7, 'none of these')} size={40} weight={800} color={C.green}>0 flat</Say>
      <Res y={ROW.r4 - 6} start={wt(scene, 6, 'is ninety')} v="90" />
      {/* total */}
      <EqRev x={PX} y={715} start={t(8, 0.02)} revAt={wt(scene, 8, 'fourteen again')} pre="20 + 20 + 84 + 90 =" post="214" size={56} />
      <Check8 start={wt(scene, 8, 'fourteen again')} />
      <Tag x={600} y={450} center start={hide} color={RED} size={42}>where flat groups hide</Tag>
    </Bg>
  );
};
const Check8: React.FC<{ start: number }> = ({ start }) => <MarkIcon ok size={64} x={1800} y={722} start={start} />;

// ---------- traps ----------
/** Short red marks sprouting from each corner along its two sides. */
const Sprouts: React.FC<{ starts: number[]; keep?: number; keepAt?: number; len?: number }> = ({ starts, keep, keepAt, len = 0.3 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(6).map((k) => {
        const p = ease(f, starts[k], 10);
        const o = keep === undefined || keepAt === undefined ? 1 : k === keep || k === (keep + 1) % 6 ? 1 : 1 - 0.8 * ease(f, keepAt, 12);
        const a = P[k], n = P[(k + 1) % 6], pr = P[(k + 5) % 6];
        const l = (q: Pt, e: number): Pt => [a[0] + (q[0] - a[0]) * e, a[1] + (q[1] - a[1]) * e];
        const e = k === keep || (keep !== undefined && k === (keep + 1) % 6) ? 0.5 : len;
        const ee = keepAt !== undefined && f >= keepAt ? e : len;
        return (
          <g key={k} opacity={o}>
            {(keep === undefined || keepAt === undefined || f < keepAt || k === keep) && <Seg a={a} b={l(n, ee)} w={14} p={p} />}
            {(keep === undefined || keepAt === undefined || f < keepAt || k === (keep + 1) % 6) && <Seg a={a} b={l(pr, ee)} w={14} p={p} />}
          </g>
        );
      })}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const l1 = t(1), l2 = t(2), l3 = t(3), l4 = t(4), l5 = t(5), l6 = t(6);
  const sprout = range(6).map((k) => wt(scene, 1, 'each corner') + 14 + k * 8);
  const slant = [0, 2, 3, 5];
  const rs = range(6).map((i) => (slant.includes(i) ? l3 + 6 + slant.indexOf(i) * 7 : NEVER));
  const rs4 = ALL6(wt(scene, 5, 'Only six') - 20, 6);
  const sl = (i: number) => (f >= l3 && f < l4 ? sideP(f, rs[i], l4) : 0);
  const sl4 = (i: number) => (f >= l5 ? sideP(f, rs4[i]) : 0);
  const dots = (i: number): DS => {
    for (let s = 0; s < 6; s++) if (sideDots(s).includes(i) && (sl(s) > 0.4 || sl4(s) > 0.4)) return { color: RED };
    return {};
  };
  const habit = f >= l6;
  const cardOn = ease(f, -10, 10) * (1 - ease(f, l6, 10));
  return (
    <Bg>
      <Hex
        dots={dots}
        under={
          <>
            <g opacity={1 - ease(f, l2 + 90, 10) * 0}>
              <Sprouts starts={sprout} keep={0} keepAt={wt(scene, 2, 'every side got crossed out twice') - 12} />
            </g>
            {range(6).map((i) => (
              <Seg key={i} a={P[i]} b={P[(i + 1) % 6]} p={sl(i) + sl4(i)} w={12} />
            ))}
            {[[0, 3], [7, 10]].map(([a, b], k) => (
              <Seg key={`h${k}`} a={P[a]} b={P[b]} color={BLU} w={7} p={ease(f, wt(scene, 5, 'These long lines') + k * 10, 14)} o={1 - ease(f, l6, 8)} />
            ))}
          </>
        }
        over={
          <>
            <text x={600} y={265} textAnchor="middle" fontSize={72} fontWeight={900} fill={C.muted} fontFamily="Nunito" opacity={ease(f, l3 + 20, 10) * (1 - ease(f, l4, 10))}>?</text>
            <text x={600} y={665} textAnchor="middle" fontSize={72} fontWeight={900} fill={C.muted} fontFamily="Nunito" opacity={ease(f, l3 + 20, 10) * (1 - ease(f, l4, 10))}>?</text>
          </>
        }
      />
      {/* trap card */}
      <Card x={1000} y={130} w={880} start={-10} end={l6} color={RED} style={{ height: 690, opacity: cardOn }}>
        {null}
      </Card>
      <ChoiceChip x={1040} y={160} letter="E" value="220" start={-5} end={l1} size={72} />
      <ChoiceChip x={1040} y={160} letter="A" value="208" start={l1} end={l3} size={72} />
      <ChoiceChip x={1040} y={160} letter="D" value="216" start={l3} end={l4} size={72} />
      <ChoiceChip x={1040} y={160} letter="B" value="212" start={l4} end={l6} size={72} />
      <div style={{ opacity: 1 - ease(f, l6, 10) }}><MarkIcon ok={false} size={72} x={1760} y={160} start={0} /></div>
      {/* line 0 */}
      <Say x={1040} y={330} start={wt(scene, 0, 'forget the flat groups')} end={l1} size={52} color={RED}>forgot the flat groups</Say>
      {/* line 1-2 */}
      <EqRev x={1040} y={330} start={wt(scene, 1, 'six times two')} end={l3} revAt={wt(scene, 1, 'is twelve')} pre="6 \times 2 =" post="12" size={64} />
      <Eq x={1040} y={440} start={wt(scene, 1, 'Two hundred twenty minus')} end={l3} tex="220 - 12 = 208" size={64} />
      <Tag x={P[0][0] - 150} y={P[0][1] - 60} start={wt(scene, 2, 'every side')} end={l3} color={RED} size={40}>×2</Tag>
      <Tag x={1040} y={570} start={wt(scene, 2, 'every side')} end={l3} color={RED} size={46}>counted twice</Tag>
      <Tag x={1040} y={660} start={wt(scene, 2, 'Only six')} end={l3} color={C.green} size={46}>only 6 flat</Tag>
      {/* line 3 */}
      <Eq x={1040} y={330} start={wt(scene, 3, 'only the four')} end={l4} tex="220 - 4 = 216" size={64} />
      <Say x={1040} y={440} start={wt(scene, 3, 'missing the top')} end={l4} size={46} color={C.muted}>top and bottom missed</Say>
      {/* line 4 */}
      <Eq x={1040} y={330} start={wt(scene, 4, 'needs eight')} end={l6} tex="220 - 212 = 8" size={64} />
      <Say x={1040} y={440} start={wt(scene, 4, 'Hunting')} end={l6} size={50} color={RED}>2 more flat groups?</Say>
      <Tag x={330} y={462} start={wt(scene, 5, 'each holds')} end={l6} color={BLU} size={40}>2 dots</Tag>
      <Tag x={625} y={235} start={wt(scene, 5, 'each holds')} end={l6} color={BLU} size={40}>2 dots</Tag>
      <Tag x={1040} y={560} start={wt(scene, 5, 'Only six')} end={l6} color={C.green} size={44}>only 6 lines hold 3 dots</Tag>
      {/* habit */}
      <Card x={1000} y={250} w={880} start={l6 + 4} color={GRN} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.4, padding: '30px 40px' }}>
        <div>Check every line for 3 dots.</div>
        <div style={{ color: GRN, marginTop: 14, whiteSpace: 'nowrap' }}>Cross out each flat group once.</div>
      </Card>
      {habit && null}
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = wt(scene, 0, 'one more dot');
  const cs = ease(f, c, 14);
  return (
    <Bg>
      <Hex n={13} dots={(i) => (i === 12 ? { s: cs * (1 + 0.5 * pulse(f, c + 6, 30)), ring: VIO, color: DK, o: 1 } : {})} />
      <Tag x={600} y={765} center start={wt(scene, 0, 'same twelve dots')} color={DK} size={46}>12 dots + 1</Tag>
      <Card x={1000} y={300} w={880} start={at(scene, 1, 0.05)} style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.3, padding: '24px 36px' }}>
        <b style={{ fontWeight: 900, color: VIO }}>13 dots.</b> How many triangles have all three corners on these dots?
      </Card>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Hex n={13} dots={(i) => (i === 12 ? { ring: VIO } : {})} />
    <Card x={1000} y={130} w={880} start={-10} style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.3, padding: '20px 34px' }}>
      <b style={{ fontWeight: 900, color: VIO }}>13 dots.</b> How many triangles have all three corners on these dots?
    </Card>
    <Countdown scene={scene} seconds={5} x={1440} y={610} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const l2 = t(2), l3 = t(3), l4 = t(4), l5 = t(5), l6 = t(6);
  const sides = ALL6(l2 + 4, 4);
  const O = P[12];
  const ang = (15 * Math.PI) / 180;
  const Pp: Pt = [O[0] + 259.8, O[1] - 69.6], Pq: Pt = [O[0] - 259.8, O[1] + 69.6];
  const slantA = ext(Pq, Pp, 0.0, 0.0);
  void ang;
  // 6 lines through the center, one by one: 3 diagonals, 3 midpoint lines
  const lines: [number, number][] = [[0, 3], [1, 4], [2, 5], [6, 9], [7, 10], [8, 11]];
  const ls = lines.map((_, k) => wt(scene, 4, 'Twelve dots') - 10 + k * 14);
  const nPairs = ls.filter((s) => f >= s + 4).length;
  const slOff = l4;
  const dots = (i: number): DS => {
    if (i === 12) return { ring: VIO, glow: pulse(f, l2 + 30, 40) };
    for (let s = 0; s < 6; s++) if (sideDots(s).includes(i) && sideP(f, sides[s]) > 0.4 && f < l4) return { color: RED };
    for (let k = 0; k < 6; k++) if (lines[k].includes(i) && f >= ls[k] + 6) return { color: RED };
    return {};
  };
  return (
    <Bg>
      <Hex
        n={13}
        dots={dots}
        under={
          <>
            {range(6).map((i) => (
              <Seg key={i} a={P[i]} b={P[(i + 1) % 6]} p={sideP(f, sides[i], f > l4 ? undefined : undefined) * (1 - 0 * ease(f, l4, 10))} w={12} o={f >= l4 ? 0.9 : 1} />
            ))}
            <Seg a={slantA[0]} b={slantA[1]} color={BLU} w={7} p={ease(f, l3 + 4, 16) * (1 - ease(f, slOff, 8))} />
            {lines.map(([a, b], k) => (
              <Seg key={k} a={P[a]} b={P[b]} w={9} p={ease(f, ls[k], 12)} />
            ))}
          </>
        }
        over={
          <>
            <Ring at={Pp} r={30} p={ease(f, l3 + 18, 10) * (1 - ease(f, slOff, 8))} />
            <Ring at={Pq} r={30} p={ease(f, l3 + 18, 10) * (1 - ease(f, slOff, 8))} />
          </>
        }
      />
      <EqRev x={PX} y={150} start={wt(scene, 0, 'Thirteen times')} revAt={wt(scene, 0, 'one thousand')} pre="13 \times 12 \times 11 =" post="1{,}716" size={60} />
      <EqRev x={PX} y={245} start={t(1, 0.05)} revAt={wt(scene, 1, 'two hundred eighty-six')} pre="1716 \div 6 =" post="286" size={60} />
      <Say x={PX + 560} y={262} start={wt(scene, 1, 'two hundred eighty-six')} size={40} color={C.muted}>groups</Say>
      <Tag x={1000} y={345} start={wt(scene, 2, 'The six sides')} end={l3} color={RED} size={46}>6 flat sides</Tag>
      <Tag x={600} y={560} center start={wt(scene, 2, 'new straight lines')} end={l3} color={VIO} size={46}>new lines?</Tag>
      <Tag x={1000} y={345} start={wt(scene, 3, 'two points')} end={l4} color={AMB} size={46}>2 points, opposite</Tag>
      <Tag x={1000} y={345} start={ls[0]} end={l5} color={RED} size={46}>{`${Math.max(1, nPairs)} ${Math.max(1, nPairs) === 1 ? 'pair' : 'pairs'}`}</Tag>
      <div style={{ position: 'absolute', left: PX, top: 440, display: 'flex', alignItems: 'flex-start', gap: 26, opacity: ease(f, l5 + 4, 10), transform: `translateY(${(1 - ease(f, l5 + 4, 10)) * 14}px)` }}>
        {[
          { v: '6', l: 'sides', c: C.ink },
          { v: '+', l: '', c: C.ink },
          { v: '6', l: 'through the center', c: C.ink },
          { v: '=', l: '', c: C.ink },
          { v: '12', l: 'flat groups', c: RED },
        ].map((q, i) => (
          <div key={i} style={{ textAlign: 'center', maxWidth: q.l.length > 8 ? 230 : undefined }}>
            <Tex tex={q.v} size={64} color={q.c} />
            {q.l && <div style={{ fontSize: 34, fontWeight: 700, color: C.muted, lineHeight: 1.1 }}>{q.l}</div>}
          </div>
        ))}
      </div>
      <EqRev x={PX} y={650} start={l6} revAt={wt(scene, 6, 'two hundred seventy-four')} pre="286 - 12 =" post="274" size={64} />
      <Confetti x={1720} y={725} start={wt(scene, 6, 'two hundred seventy-four')} seed={11} />
      <Answer x={1720} y={725} value="274" start={wt(scene, 6, 'two hundred seventy-four')} chime={CHIME} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const rs = ALL6(t(0, 0.3), 5);
  return (
    <Bg>
      <Hex dots={redDots(f, rs)} under={range(6).map((i) => <Seg key={i} a={P[i]} b={P[(i + 1) % 6]} p={sideP(f, rs[i])} w={12} />)} />
      <Card x={1000} y={150} w={880} start={t(0, 0.1)} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '24px 36px' }}>
        triangles = all groups of 3 dots <span style={{ color: RED }}>minus</span> groups on one line
      </Card>
      <Eq x={1440} y={430} center start={t(0, 0.6)} tex="220 - 6 = 214" size={60} color={C.muted} />
      <Card x={1000} y={560} w={880} start={t(1, 0.1)} color={GRN} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '22px 36px' }}>
        Find every line with 3 dots. Cross out each flat group once.
      </Card>
      <SignOff start={t(2, 0.1)} text="Spot the straight lines!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pick': S1P,
  'sol1-flat': S1F,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the 12-dot hexagon, one real triangle, one flat trio in red ----------
export const Thumb: React.FC = () => {
  const g: Geo = { cx: 330, cy: 300, R: 280 };
  const Q = pts(g);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ fontSize: 82, whiteSpace: 'nowrap' }}>Any 3 dots</span>, <span key="b" style={{ fontSize: 82, whiteSpace: 'nowrap' }}>= a triangle<span style={{ color: RED }}>?</span></span>]}>
      <svg viewBox="0 0 660 600" style={{ width: '100%', height: '100%' }}>
        <path d={`M ${range(6).map((i) => Q[i].join(' ')).join(' L ')} Z`} fill="none" stroke={DK} strokeWidth={9} strokeLinejoin="round" />
        <path d={`M ${[Q[1], Q[8], Q[5]].map((q) => q.join(' ')).join(' L ')} Z`} fill={GRN} fillOpacity={0.2} stroke={GRN} strokeWidth={9} strokeLinejoin="round" />
        <line x1={Q[0][0]} y1={Q[0][1]} x2={Q[1][0]} y2={Q[1][1]} stroke={RED} strokeWidth={18} strokeLinecap="round" />
        {range(12).map((i) => (
          <circle key={i} cx={Q[i][0]} cy={Q[i][1]} r={24} fill={sideDots(0).includes(i) ? RED : DK} />
        ))}
      </svg>
    </ThumbFrame>
  );
};
