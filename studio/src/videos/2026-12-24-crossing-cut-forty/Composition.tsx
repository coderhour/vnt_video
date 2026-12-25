import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';

export const SLUG = '2026-12-24-crossing-cut-forty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const NEVER = 1e9;
const GREEN = '#0cc281', RED = '#ef4343', VIO = '#7b61ff', AMB = '#f59f0a', INK = '#333333';
const L = at;

const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ---------------------------------------------------------------- small pieces
const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 860, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: 800, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 860 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.35, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 56 }) => {
  const f = useCurrentFrame();
  const s = win(f, start, end);
  if (s <= 0.01) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={ok ? GREEN : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

// ---------------------------------------------------------------- the figure (px, y down)
type Pt = [number, number];
type Pts = { A: Pt; B: Pt; C: Pt; D: Pt; P: Pt };
const OFF: Pts = { A: [180, 470], B: [900, 470], C: [420, 155], D: [660, 605], P: [588, 470] }; // drawn 7:3 on purpose
const TRUE: Pts = { A: [180, 470], B: [900, 470], C: [420, 200], D: [660, 650], P: [564, 470] }; // heights 270 : 180 = 3 : 2
const VAR: Pts = { A: [180, 510], B: [900, 510], C: [420, 210], D: [660, 690], P: [570, 510] }; // heights 300 : 180 = 5 : 3
const mixP = (a: Pts, b: Pts, m: number): Pts => {
  const o = {} as Pts;
  (['A', 'B', 'C', 'D', 'P'] as const).forEach((k) => { o[k] = [a[k][0] + (b[k][0] - a[k][0]) * m, a[k][1] + (b[k][1] - a[k][1]) * m]; });
  return o;
};
// 'c' / 'd' = feet of the heights from C and D on line AB, 'M' = middle of CD
const pt = (p: Pts, k: string): Pt => (k === 'c' ? [p.C[0], p.A[1]] : k === 'd' ? [p.D[0], p.A[1]] : k === 'M' ? [(p.C[0] + p.D[0]) / 2, (p.C[1] + p.D[1]) / 2] : p[k as 'A']);

type Fill = { k: string; c: string; a: number; b?: number; op?: number };
type Stroke = { k: string; c: string; a: number; b?: number; w?: number };
type FigProps = {
  pts: Pts; pAt?: number; fills?: Fill[]; strokes?: Stroke[]; ratio?: { a: number; l3?: string; l2?: string; b?: number };
  q?: { a: number; b?: number }; hts?: number; hr?: { a: number; l1: string; l2: string; b?: number }; arcs?: number; mid?: [number, number];
  pulse?: { k: string; a: number; b: number }[];
};

const Pill: React.FC<{ x: number; y: number; o: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, o, color, size = 48, children }) => (
  <div style={{ position: 'absolute', left: x - 45, top: y - 36, width: 90, textAlign: 'center', opacity: o, boxSizing: 'border-box', background: '#fff', color, border: `4px solid ${color}`, borderRadius: 999, fontSize: size, fontWeight: 900, lineHeight: 1.2, padding: '2px 0' }}>{children}</div>
);

const Fig: React.FC<FigProps> = ({ pts, pAt = 0, fills = [], strokes = [], ratio, q, hts, hr, arcs, mid, pulse = [] }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, P } = pts;
  const poly = (k: string) => k.split('').map((c) => pt(pts, c).join(',')).join(' ');
  const line = (k: string) => { const a = pt(pts, k[0]), b = pt(pts, k[1]); return { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }; };
  const h = hts === undefined ? 0 : win(f, hts);
  const pa = win(f, pAt);
  const ar = arcs === undefined ? 0 : win(f, arcs);
  const arc = (to: Pt, tip: Pt) => {
    const r = 52, a1 = Math.atan2(tip[1] - P[1], tip[0] - P[0]), a2 = Math.atan2(to[1] - P[1], to[0] - P[0]);
    return `M ${P[0] + r * Math.cos(a1)} ${P[1] + r * Math.sin(a1)} A ${r} ${r} 0 0 0 ${P[0] + r * Math.cos(a2)} ${P[1] + r * Math.sin(a2)}`;
  };
  const cmid = pt(pts, 'M');
  const cen: Pt = [(A[0] + Cc[0] + B[0]) / 3, (A[1] + Cc[1] + B[1]) / 3];
  const mm = (k: string): Pt => { const a = pt(pts, k[0]), b = pt(pts, k[1]); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  const sq = 26;
  return (
    <>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
        {fills.map((s, i) => { const o = win(f, s.a, s.b) * (s.op ?? 0.3); return o > 0 ? <polygon key={i} points={poly(s.k)} fill={s.c} opacity={o} /> : null; })}
        <polygon points={poly('ACBD')} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <line {...line('AB')} stroke={INK} strokeWidth={6} />
        <line {...line('CD')} stroke={INK} strokeWidth={6} strokeDasharray="16 10" />
        {strokes.map((s, i) => { const o = win(f, s.a, s.b); return o > 0 ? <line key={i} {...line(s.k)} stroke={s.c} strokeWidth={s.w ?? 14} strokeLinecap="round" opacity={o} /> : null; })}
        {h > 0 && (
          <g opacity={h}>
            <line {...line('Cc')} stroke={INK} strokeWidth={6} strokeDasharray="10 8" />
            <line {...line('Dd')} stroke={INK} strokeWidth={6} strokeDasharray="10 8" />
            <path d={`M ${pt(pts, 'c')[0]} ${A[1] - sq} l ${sq} 0 l 0 ${sq}`} fill="none" stroke={INK} strokeWidth={4} />
            <path d={`M ${pt(pts, 'd')[0]} ${A[1] + sq} l ${-sq} 0 l 0 ${-sq}`} fill="none" stroke={INK} strokeWidth={4} />
          </g>
        )}
        {ar > 0 && (
          <g opacity={ar} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round">
            <path d={arc(pt(pts, 'c'), Cc)} />
            <path d={arc(pt(pts, 'd'), D)} />
          </g>
        )}
        {mid && win(f, mid[0], mid[1]) > 0 && <circle cx={cmid[0]} cy={cmid[1]} r={13} fill={RED} opacity={win(f, mid[0], mid[1])} />}
        {pulse.map((p, i) => {
          const o = win(f, p.a, p.b);
          if (o <= 0) return null;
          const c = pt(pts, p.k), k = 1 + 0.25 * Math.sin((f - p.a) / 4);
          return <circle key={i} cx={c[0]} cy={c[1]} r={34 * k} fill="none" stroke={AMB} strokeWidth={8} opacity={o} />;
        })}
        {[A, B, Cc, D].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={9} fill={INK} />)}
        <circle cx={P[0]} cy={P[1]} r={11 * pa} fill={INK} />
        <g fontSize={56} fontWeight={900} fill={INK} style={{ fontFamily: 'inherit' }}>
          <text x={A[0] - 56} y={A[1] + 20}>A</text>
          <text x={B[0] + 18} y={B[1] + 20}>B</text>
          <text x={Cc[0] - 18} y={Cc[1] - 22}>C</text>
          <text x={D[0] - 18} y={D[1] + 62}>D</text>
          {pa > 0.05 && <text x={P[0] + 16} y={P[1] - 18} opacity={pa}>P</text>}
        </g>
      </svg>
      {ratio && win(f, ratio.a, ratio.b) > 0 && (
        <>
          <Pill x={mm('CP')[0] + 62} y={mm('CP')[1]} o={win(f, ratio.a, ratio.b)} color={GREEN}>{ratio.l3 ?? '3'}</Pill>
          <Pill x={mm('PD')[0] - 62} y={mm('PD')[1]} o={win(f, ratio.a + 8, ratio.b)} color={VIO}>{ratio.l2 ?? '2'}</Pill>
        </>
      )}
      {hr && win(f, hr.a, hr.b) > 0 && (
        <>
          <Pill x={pt(pts, 'c')[0] - 52} y={mm('Cc')[1]} o={win(f, hr.a, hr.b)} color={GREEN}>{hr.l1}</Pill>
          <Pill x={pt(pts, 'd')[0] + 54} y={mm('Dd')[1]} o={win(f, hr.a + 8, hr.b)} color={VIO}>{hr.l2}</Pill>
        </>
      )}
      {q && win(f, q.a, q.b) > 0 && (
        <div style={{ position: 'absolute', left: cen[0] - 225, top: cen[1] - 90, width: 120, textAlign: 'center', fontSize: 120, fontWeight: 900, color: GREEN, opacity: win(f, q.a, q.b) }}>?</div>
      )}
    </>
  );
};

// ---------------------------------------------------------------- question text and choices
const QText: React.FC<{ x: number; y: number; w: number; size?: number; tight?: boolean; marks?: number[]; start?: number }> = ({ x, y, w, size = 44, tight, marks = [NEVER, NEVER, NEVER], start = 0 }) => {
  const f = useCurrentFrame();
  const M = (i: number, t: React.ReactNode) => {
    const a = ease(f, marks[i], 8);
    return <span style={{ background: `rgba(123,97,255,${0.18 * a})`, boxShadow: `0 0 0 ${6 * a}px rgba(123,97,255,${0.18 * a})`, borderRadius: 8, color: a > 0 ? '#5b3fe0' : undefined }}>{t}</span>;
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: tight ? '12px 36px' : '16px 36px', fontSize: size, fontWeight: 700, lineHeight: tight ? 1.25 : 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) }}>
      In quadrilateral ACBD, {M(0, 'segment CD crosses diagonal AB at P')}, with {M(1, <span style={{ whiteSpace: 'nowrap' }}>CP : PD = 3 : 2</span>)}. The area of ACBD is 40. What is {M(2, 'the area of triangle ABC')}?
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; per?: number; size?: number }> = ({ x, y, start, per = 3, size = 52 }) => {
  const f = useCurrentFrame();
  const vals = ['12', '16', '20', '24', '30'];
  return (
    <>
      {vals.map((v, i) => {
        const a = ease(f, start(i), 10), col = i % per, row = Math.floor(i / per);
        return (
          <div key={i} style={{ position: 'absolute', left: x + col * (per === 5 ? 168 : 220), top: y + row * 92, opacity: a, transform: `translateY(${(1 - a) * 14}px)`, background: '#fff', border: `5px solid ${C.line}`, borderRadius: 20, padding: '6px 22px', fontSize: size, fontWeight: 900, display: 'flex', gap: 12, alignItems: 'baseline', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </>
  );
};

/** A bar of equal cells: the first `top` green, the rest purple. */
const Bar: React.FC<{ x: number; y: number; top: number; bot: number; cw: number; start: number; num?: { text: string; at: number } }> = ({ x, y, top, bot, cw, start, num }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(top + bot).map((i) => {
        const a = ease(f, start + 5 * i, 10), n = num ? ease(f, num.at, 8) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (cw + 6), top: y, width: cw, height: 100, boxSizing: 'border-box', borderRadius: 14, background: i < top ? GREEN : VIO, opacity: a, transform: `scaleY(${a})`, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ opacity: n }}>{num?.text}</span>
          </div>
        );
      })}
    </>
  );
};

const RX = 1450; // centre of the right panel

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Fig pts={OFF} pAt={NEVER} q={{ a: L(scene, 0, 0.35) }} strokes={[{ k: 'AB', c: GREEN, a: L(scene, 0, 0.62) }]} />
    <Chip x={1080} y={400} color={GREEN} solid size={56} start={L(scene, 0, 0.62)}>above line AB</Chip>
  </>
);

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Fig
        pts={OFF}
        pAt={l(1, 0.85)}
        strokes={[{ k: 'AB', c: AMB, a: l(1, 0.45), b: l(1, 0.7) }, { k: 'CD', c: AMB, a: l(1, 0.7), b: l(2, 0) }]}
        ratio={{ a: l(2, 0.1) }}
        fills={[{ k: 'ACB', c: GREEN, a: l(3, 0.2) }]}
        q={{ a: l(3, 0.3) }}
      />
      <QText x={1010} y={95} w={870} start={l(1, 0)} marks={[l(1, 0.5), l(2, 0.15), l(3, 0.4)]} />
      <ChoiceRow x={1030} y={540} start={(i) => l(4, 0.1 + 0.16 * i)} />
      <Chip x={1030} y={740} color={VIO} size={52} start={l(2, 0.55)}>area ACBD = 40</Chip>
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Fig pts={OFF} ratio={{ a: 0 }} fills={[{ k: 'ACB', c: GREEN, a: l(0, 0.3) }, { k: 'ABD', c: VIO, a: l(0, 0.6) }]} />
      <Chip x={1080} y={150} color={GREEN} solid size={56} start={l(0, 0.35)}>top: ABC</Chip>
      <Chip x={1080} y={270} color={VIO} solid size={56} start={l(0, 0.65)}>bottom: ABD</Chip>
      <TexAt x={RX} y={440} size={76} start={l(1, 0.12)} tex={'\\mathrm{ABC}+\\mathrm{ABD}=40'} />
      <Chip x={1080} y={620} color={RED} size={56} start={l(1, 0.6)}>not to scale</Chip>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig pts={OFF} ratio={{ a: 0 }} />
    <QText x={1000} y={100} w={880} size={38} tight />
    <ChoiceRow x={90} y={735} start={() => 0} per={5} size={46} />
    <Countdown scene={scene} seconds={5} x={1450} y={588} tick={TICK} />
  </>
);

// ============================================================ sol1-heights
const SolHeights: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const m = ease(f, l(0, 0), 28);
  return (
    <>
      <Fig
        pts={mixP(OFF, TRUE, m)}
        ratio={{ a: 0 }}
        strokes={[{ k: 'AB', c: AMB, a: l(0, 0.5), b: l(2, 0) }]}
        hts={l(2, 0.45)}
        fills={[{ k: 'CcP', c: GREEN, a: l(3, 0.2), op: 0.4 }, { k: 'DdP', c: VIO, a: l(3, 0.45), op: 0.4 }]}
        arcs={l(4, 0.25)}
        hr={{ a: l(5, 0.5), l1: '3', l2: '2' }}
      />
      <Chip x={1080} y={110} color={RED} size={48} start={l(0, 0.1)} end={l(1, 0)}>now to scale</Chip>
      <Chip x={1480} y={110} color={AMB} solid size={56} start={l(0, 0.5)}>base: AB</Chip>
      <TexAt x={RX} y={250} size={60} start={l(1, 0.3)} tex={'\\text{area}=\\dfrac{1}{2}\\times\\text{base}\\times\\text{height}'} />
      <Lbl x={1080} y={430} size={50} color={GREEN} start={l(3, 0.3)} end={l(5, 0)}>small triangle at C</Lbl>
      <Lbl x={1080} y={510} size={50} color={VIO} start={l(3, 0.55)} end={l(5, 0)}>small triangle at D</Lbl>
      <Chip x={1080} y={630} color={AMB} size={50} start={l(4, 0.3)} end={l(5, 0)}>equal angles at P</Chip>
      <Chip x={1080} y={720} color={AMB} size={50} start={l(4, 0.6)} end={l(5, 0)}>and right angles</Chip>
      <TexAt x={RX} y={440} size={72} start={l(5, 0.15)} tex={'CP:PD=3:2'} />
      <TexAt x={RX} y={590} size={72} start={l(5, 0.55)} color={GREEN} tex={'\\text{heights}=3:2'} />
    </>
  );
};

// ============================================================ sol1-parts
const SolParts: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Fig pts={TRUE} ratio={{ a: 0 }} fills={[{ k: 'ACB', c: GREEN, a: l(0, 0.1) }, { k: 'ABD', c: VIO, a: l(0, 0.4) }]} />
      <Bar x={1030} y={100} top={3} bot={2} cw={160} start={l(0, 0.2)} num={{ text: '8', at: l(1, 0.6) }} />
      <Lbl x={1030} y={215} w={490} size={48} color={GREEN} start={l(0, 0.3)}>top: 3 parts</Lbl>
      <Lbl x={1540} y={215} w={330} size={48} color={VIO} start={l(0, 0.55)}>bottom: 2</Lbl>
      <TexAt x={RX} y={290} size={96} start={l(1, 0.1)} tex={'40\\div5=8'} />
      <TexAt x={RX} y={430} size={110} start={l(2, 0.05)} end={l(3, 0.1)} tex={'3\\times8=\\phantom{24}'} />
      <TexAt x={RX} y={430} size={110} color={GREEN} start={l(3, 0.1)} tex={'3\\times8=24'} />
      <Answer x={RX} y={740} value="D" start={l(3, 0.95)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2
const GREY = '#8a91a0';
const Sol2: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const pieces = (c1: string, c2: string, a: number, b?: number): Fill[] => [{ k: c1, c: GREEN, a, b, op: 0.4 }, { k: c2, c: VIO, a, b, op: 0.4 }];
  return (
    <>
      <Fig
        pts={TRUE}
        ratio={{ a: 0 }}
        fills={[
          { k: 'ACP', c: GREY, a: l(0, 0.45), b: l(1, 0), op: 0.25 }, { k: 'ADP', c: GREY, a: l(0, 0.55), b: l(1, 0), op: 0.25 },
          { k: 'BCP', c: GREY, a: l(0, 0.65), b: l(1, 0), op: 0.25 }, { k: 'BDP', c: GREY, a: l(0, 0.75), b: l(1, 0), op: 0.25 },
          ...pieces('ACP', 'ADP', l(1, 0.35), l(3, 0)),
          ...pieces('BCP', 'BDP', l(3, 0.1)),
          ...pieces('ACP', 'ADP', l(4, 0.1)),
        ]}
        strokes={[{ k: 'CP', c: GREEN, a: l(1, 0.5), b: l(3, 0) }, { k: 'PD', c: VIO, a: l(1, 0.65), b: l(3, 0) }]}
        pulse={[{ k: 'A', a: l(2, 0.1), b: l(3, 0) }, { k: 'B', a: l(3, 0.3), b: l(4, 0) }, { k: 'P', a: l(6, 0.4), b: l(7, 0) }]}
      />
      <Chip x={1060} y={110} color={GREEN} solid size={52} start={l(1, 0.35)} end={l(3, 0)}>ACP</Chip>
      <Chip x={1280} y={110} color={VIO} solid size={52} start={l(1, 0.5)} end={l(3, 0)}>ADP</Chip>
      <Chip x={1060} y={110} color={GREEN} solid size={52} start={l(3, 0.1)} end={l(4, 0)}>BCP</Chip>
      <Chip x={1280} y={110} color={VIO} solid size={52} start={l(3, 0.25)} end={l(4, 0)}>BDP</Chip>
      <Chip x={1060} y={250} color={AMB} size={50} start={l(2, 0.3)} end={l(4, 0)}>same height from A</Chip>
      <TexAt x={RX} y={380} size={90} start={l(2, 0.65)} end={l(3, 0.25)} tex={'3:2'} />
      <Chip x={1060} y={250} color={AMB} size={50} start={l(3, 0.5)} end={l(4, 0)}>same height from B</Chip>
      <TexAt x={RX} y={380} size={90} start={l(3, 0.7)} end={l(4, 0)} tex={'3:2'} />
      <TexAt x={RX} y={110} size={72} start={l(4, 0.4)} end={l(5, 0)} tex={'\\dfrac{3}{5}\\text{ of the left}'} />
      <TexAt x={RX} y={340} size={72} start={l(4, 0.55)} end={l(5, 0)} tex={'\\dfrac{3}{5}\\text{ of the right}'} />
      <TexAt x={RX} y={570} size={72} color={GREEN} start={l(4, 0.8)} end={l(5, 0)} tex={'\\dfrac{3}{5}\\text{ of everything}'} />
      <TexAt x={RX} y={130} size={84} start={l(5, 0.15)} end={l(6, 0)} tex={'\\dfrac{1}{5}\\text{ of }40=8'} />
      <TexAt x={RX} y={430} size={96} color={GREEN} start={l(5, 0.5)} end={l(6, 0)} tex={'\\dfrac{3}{5}\\text{ of }40=24'} />
      <Box x={1030} y={150} w={830} border={VIO} size={50} start={l(6, 0.25)}>Pick it when the picture is cut into triangles around one point.</Box>
    </>
  );
};

// ============================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const px = 1050;
  return (
    <>
      <Fig
        pts={TRUE}
        ratio={{ a: 0 }}
        fills={[{ k: 'ABD', c: RED, a: l(0, 0.3), b: l(1, 0), op: 0.25 }]}
        mid={[l(1, 0.3), l(2, 0)]}
        hts={l(4, 0.1)}
        hr={{ a: l(4, 0.35), l1: '3', l2: '2' }}
      />
      <Chip x={px} y={100} color={RED} size={52} start={l(0, 0.1)} end={l(1, 0)}>B  16</Chip>
      <Lbl x={px} y={230} size={50} color={RED} start={l(0, 0.45)} end={l(1, 0)}>that is triangle ABD</Lbl>
      <Lbl x={px} y={330} size={50} color={RED} start={l(0, 0.65)} end={l(1, 0)}>2 parts out of 5</Lbl>
      <Chip x={px} y={100} color={RED} size={52} start={l(1, 0.1)} end={l(2, 0)}>C  20</Chip>
      <TexAt x={RX} y={230} size={84} start={l(1, 0.2)} end={l(2, 0)} tex={'40\\div2=20'} />
      <Chip x={px + 30} y={380} color={RED} size={50} start={l(1, 0.5)} end={l(2, 0)}>P is not the middle</Chip>
      <Chip x={180} y={355} color={RED} size={44} start={l(1, 0.4)} end={l(2, 0)}>middle of CD</Chip>
      <Chip x={px} y={100} color={RED} size={52} start={l(2, 0.1)} end={l(3, 0)}>E  30</Chip>
      <TexAt x={RX} y={220} size={80} start={l(2, 0.25)} end={l(3, 0)} tex={'\\dfrac{3}{4}\\times40=30'} />
      <TexAt x={RX} y={470} size={80} start={l(2, 0.5)} end={l(3, 0)} tex={'40-30=10'} />
      <Lbl x={px} y={620} size={50} color={RED} start={l(2, 0.7)} end={l(3, 0)}>bottom: 1 part, needs 2</Lbl>
      <Chip x={px} y={100} color={RED} size={52} start={l(3, 0.1)} end={l(4, 0)}>A  12</Chip>
      <TexAt x={RX} y={240} size={84} start={l(3, 0.3)} end={l(4, 0)} tex={'24\\div2=12'} />
      <Lbl x={px} y={420} size={50} color={RED} start={l(3, 0.6)} end={l(4, 0)}>3 parts = the whole top</Lbl>
      <Chip x={px} y={100} color={GREEN} size={52} start={l(4, 0.1)}>quick check</Chip>
      <Lbl x={px} y={240} size={50} color={GREEN} start={l(4, 0.4)}>C is farther from AB than D</Lbl>
      <TexAt x={RX} y={400} size={84} start={l(4, 0.65)} tex={'\\text{top}>\\dfrac{40}{2}=20'} />
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Fig pts={VAR} ratio={{ a: l(0, 0.2), l3: '5', l2: '3' }} fills={[{ k: 'ABD', c: VIO, a: l(1, 0.4) }]} />
      <Box x={1040} y={150} w={820} border={VIO} size={56} start={l(0, 0.15)}>CP : PD = 5 : 3</Box>
      <Box x={1040} y={290} w={820} border={VIO} size={56} start={l(0, 0.6)}>area ACBD = 56</Box>
      <Chip x={1040} y={470} color={VIO} solid size={56} start={l(1, 0.35)}>area ABD = ?</Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fig pts={VAR} ratio={{ a: 0, l3: '5', l2: '3' }} />
    <Box x={1010} y={100} w={870} border={VIO} size={50} start={0}>CP : PD = 5 : 3. <span style={{ whiteSpace: 'nowrap' }}>Area of ACBD = 56.</span> What is the area of triangle ABD?</Box>
    <Countdown scene={scene} seconds={5} x={1450} y={650} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Fig pts={VAR} ratio={{ a: 0, l3: '5', l2: '3' }} hts={l(0, 0.1)} hr={{ a: l(0, 0.3), l1: '5', l2: '3' }} fills={[{ k: 'ABD', c: VIO, a: l(0, 0.5) }]} />
      <Bar x={1020} y={100} top={5} bot={3} cw={96} start={l(0, 0.5)} num={{ text: '7', at: l(1, 0.45) }} />
      <Lbl x={1020} y={215} w={500} size={48} color={GREEN} start={l(0, 0.7)}>top: 5 parts</Lbl>
      <Lbl x={1540} y={215} w={330} size={48} color={VIO} start={l(0, 0.8)}>bottom: 3</Lbl>
      <TexAt x={RX} y={330} size={96} start={l(1, 0.2)} tex={'56\\div8=7'} />
      <TexAt x={RX} y={490} size={110} start={l(1, 0.65)} end={l(2, 0.1)} tex={'3\\times7=\\phantom{21}'} />
      <TexAt x={RX} y={490} size={110} color={GREEN} start={l(2, 0.1)} tex={'3\\times7=21'} />
      <Chip x={1150} y={650} color={GREEN} solid size={56} start={l(2, 0.35)}>21 square units</Chip>
      <Sequence from={l(2, 0.95)}><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const steps = ['find the parts', 'find one part', 'build your answer'];
  return (
    <>
      <Fig
        pts={TRUE}
        ratio={{ a: l(1, 0.1) }}
        strokes={[{ k: 'AB', c: AMB, a: l(0, 0.3), b: l(1, 0) }, { k: 'CP', c: GREEN, a: l(1, 0.4), b: l(2, 0) }, { k: 'PD', c: VIO, a: l(1, 0.55), b: l(2, 0) }]}
        hts={l(0, 0.6)}
        hr={{ a: l(1, 0.3), l1: '3', l2: '2' }}
      />
      <Box x={1030} y={150} w={830} border={VIO} size={52} start={l(0, 0.15)} end={l(1, 0)}>Same base: areas compare like the heights.</Box>
      <Box x={1030} y={150} w={830} border={GREEN} size={52} start={l(1, 0.25)} end={l(2, 0)}>Crossing segment: its pieces compare like the heights.</Box>
      {steps.map((s, i) => (
        <Chip key={s} x={1100} y={190 + i * 130} color={i === 2 ? GREEN : VIO} solid={i === 2} size={60} start={l(2, 0.1 + 0.2 * i)}>{`${i + 1}. ${s}`}</Chip>
      ))}
      <SignOff start={l(2, 0.72)} text="Keep slicing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-heights': SolHeights,
  'sol1-parts': SolParts,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: the off-scale figure, the top triangle shaded with "?", ratio chips and the area. No heights, no parts, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What\u2019s', <span key="e" style={{ color: C.red }}>on Top?</span>]}>
    <svg width={660} height={500} viewBox="120 110 860 620">
      <polygon points="180,470 420,155 900,470" fill={GREEN} opacity={0.35} />
      <polygon points="180,470 420,155 900,470 660,605" fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <line x1={180} y1={470} x2={900} y2={470} stroke={INK} strokeWidth={10} />
      <line x1={420} y1={155} x2={660} y2={605} stroke={INK} strokeWidth={10} strokeDasharray="22 14" />
      <circle cx={588} cy={470} r={15} fill={INK} />
      <text x={580} y={395} fontSize={150} fontWeight={900} fill={GREEN} textAnchor="middle">?</text>
      <g fontWeight={900} fontSize={64} textAnchor="middle">
        <circle cx={400} cy={320} r={42} fill="#fff" stroke={GREEN} strokeWidth={8} /><text x={400} y={342} fill={GREEN}>3</text>
        <circle cx={548} cy={521} r={38} fill="#fff" stroke={VIO} strokeWidth={8} /><text x={548} y={543} fill={VIO}>2</text>
        <rect x={760} y={590} width={190} height={92} rx={46} fill={VIO} /><text x={855} y={657} fill="#fff" fontSize={72}>40</text>
      </g>
    </svg>
  </ThumbFrame>
);
