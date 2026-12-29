import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-height-over-four-nine';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const BLU = '#2f7df0'; // angle A
const ORG = '#ee7a0b'; // angle B
const TINT_L = 'rgba(123,97,255,0.20)';
const TINT_R = 'rgba(12,194,129,0.20)';
const blu = (s: string) => T`\textcolor{#2f7df0}{${s}}`;
const org = (s: string) => T`\textcolor{#ee7a0b}{${s}}`;

/** Scene-relative frame of a spoken phrase in line i (words.json; hyphenated words are split). Throws if it isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

// ---------- text blocks ----------
type Part = [string, number];
/** KaTeX parts on one baseline, each fading in at its own frame. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string }> = ({ x, y, parts, size = 60, center = false, color = INK }) => {
  const f = useCurrentFrame();
  if (f < Math.min(...parts.map((p) => p[1]))) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})` }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8) }}><Tex tex={t} size={size} color={color} /></span>)}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 50, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; center?: boolean; strike?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = INK, center = false, strike = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) }}>
      {children}
      {f >= strike && <div style={{ position: 'absolute', left: -8, top: '50%', height: 8, borderRadius: 4, width: `calc(${100 * ease(f, strike, 12)}% + 16px)`, background: RED }} />}
    </div>
  );
};

/** Hard-cut window: no fade, so consecutive panels never blink. */
const Win: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to = INF, children }) => {
  const f = useCurrentFrame();
  return f >= from && f < to ? <>{children}</> : null;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
const Tag: React.FC<{ x: number; y: number; start?: number }> = ({ x, y, start = -99 }) => <Label x={x} y={y} start={start} size={48} color="#6b7385"><i>not drawn to scale</i></Label>;

// ---------- geometry ----------
type Pt = [number, number];
const unit = (a: Pt, b: Pt): Pt => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
const go = (p: Pt, d: Pt, k: number): Pt => [p[0] + d[0] * k, p[1] + d[1] * k];
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>{children}</svg>;
const Ln: React.FC<{ a: Pt; b: Pt; c?: string; w?: number; o?: number }> = ({ a, b, c = INK, w = 7, o = 1 }) => o > 0 ? <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} strokeLinecap="round" opacity={o} /> : null;
const Tx: React.FC<{ p: Pt; c?: string; s?: number; o?: number; children: React.ReactNode }> = ({ p, c = INK, s = 52, o = 1, children }) => o > 0 ? <text x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" fontSize={s} fontWeight={900} fill={c} opacity={o}>{children}</text> : null;
/** Filled angle at v between the rays to p and q. */
const Wedge: React.FC<{ v: Pt; p: Pt; q: Pt; c: string; r?: number; o?: number }> = ({ v, p, q, c, r = 62, o = 1 }) => {
  if (o <= 0) return null;
  const d1 = unit(v, p), d2 = unit(v, q), a = go(v, d1, r), b = go(v, d2, r);
  return <path d={`M ${v} L ${a} A ${r} ${r} 0 0 ${d1[0] * d2[1] - d1[1] * d2[0] > 0 ? 1 : 0} ${b} Z`} fill={c} opacity={o * 0.85} />;
};
/** Right-angle mark at v along both rays: a square at 90°, still inside the corner when the figure is off-scale. */
const Sq: React.FC<{ v: Pt; p: Pt; q: Pt; k?: number; o?: number; c?: string; w?: number }> = ({ v, p, q, k = 28, o = 1, c = INK, w = 5 }) => {
  if (o <= 0) return null;
  const d = unit(v, p), e = unit(v, q);
  const a = go(v, d, k), b = go(v, e, k);
  return <polyline points={`${a} ${go(a, e, k)} ${b}`} fill="none" stroke={c} strokeWidth={w} opacity={o} />;
};

type G = { A: Pt; B: Pt; C: Pt; D: Pt };
/** D at (dx, dy), pieces p and q, height h, all × u px. */
const geom = (dx: number, dy: number, u: number, p: number, q: number, h: number): G => ({ A: [dx - p * u, dy], D: [dx, dy], B: [dx + q * u, dy], C: [dx, dy - h * u] });
const OFF_H = 7.6; // before the pause: every labelled ruler reads CD as 7.6, nearest 9 (verify.py)
const offFig = (dx: number, dy: number, u: number) => geom(dx, dy, u, 4, 9, OFF_H);
const trueFig = (dx: number, dy: number, u: number) => geom(dx, dy, u, 4, 9, 6);

type FigProps = {
  g: G; sz?: number; names?: boolean; tintL?: number; tintR?: number; sqC?: number; sqD?: number; cd?: number; sqW?: number;
  la?: [string, number]; lb?: [string, number]; lh?: [string, number, string]; hi?: [keyof G, keyof G, string, number][];
  blueA?: number; orangeB?: number; orangeC?: number; blueC?: number; dx?: number; r?: number; hx?: number;
};
/** Triangle ABC with the height CD. Numbers next to the props are opacities. */
const Fig: React.FC<FigProps> = ({ g, sz = 54, names = true, tintL = 0, tintR = 0, sqC = 1, sqD = 1, cd = 1, sqW = 5, la, lb, lh, hi = [], blueA = 0, orangeB = 0, orangeC = 0, blueC = 0, dx = 0, r = 62, hx = 44 }) => {
  const { A, B, C: P, D } = g;
  const E: Pt = [lerp(P[0], D[0], cd), lerp(P[1], D[1], cd)];
  return (
    <Svg>
      <polygon points={`${A} ${B} ${P}`} fill="#fff" />
      {tintL > 0 && <polygon points={`${A} ${D} ${P}`} fill={TINT_L} opacity={tintL} />}
      {tintR > 0 && <polygon points={`${D} ${B} ${P}`} fill={TINT_R} opacity={tintR} />}
      <Wedge v={A} p={B} q={P} c={BLU} o={blueA} r={r} />
      <Wedge v={B} p={A} q={P} c={ORG} o={orangeB} r={r * 1.35} />
      <Wedge v={P} p={A} q={D} c={ORG} o={orangeC} r={r * 1.35} />
      <Wedge v={P} p={D} q={B} c={BLU} o={blueC} r={r} />
      <Sq v={P} p={A} q={B} o={sqC} k={26} />
      <Sq v={D} p={B} q={P} o={sqD} w={sqW} />
      <polygon points={`${A} ${B} ${P}`} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {cd > 0 && <Ln a={P} b={E} c={VIO} />}
      {hi.map(([a, b, c, o], i) => <Ln key={i} a={g[a]} b={g[b]} c={c} w={15} o={o} />)}
      {names && <>
        <Tx p={[A[0] - 34, A[1] + 12]} s={sz}>A</Tx>
        <Tx p={[B[0] + 38, B[1] + 12]} s={sz}>B</Tx>
        <Tx p={[P[0], P[1] - 38]} s={sz}>C</Tx>
        <Tx p={[D[0] + dx, D[1] + 46]} s={sz} o={cd}>D</Tx>
      </>}
      {la && <Tx p={[mid(A, D)[0], D[1] + 46]} s={sz} c={VIO} o={la[1]}>{la[0]}</Tx>}
      {lb && <Tx p={[mid(D, B)[0], D[1] + 46]} s={sz} c={C.primary} o={lb[1]}>{lb[0]}</Tx>}
      {lh && <Tx p={[D[0] + hx, mid(P, D)[1] + 20]} s={sz + 8} c={lh[2]} o={lh[1]}>{lh[0]}</Tx>}
    </Svg>
  );
};

/** One small right triangle: the right angle at D, the angle at `p1` blue, the angle at `p2` orange. */
const Small: React.FC<{ D: Pt; blue: Pt; orange: Pt; nBlue: string; nOrange: string; tint: string; oB?: number; oO?: number; sq?: number; names?: number; hiB?: number; hiO?: number; lO?: [string, number]; lB?: [string, number]; r?: number; sz?: number }> = ({
  D, blue, orange, nBlue, nOrange, tint, oB = 1, oO = 1, sq = 1, names = 1, hiB = 0, hiO = 0, lO, lB, r = 60, sz = 52,
}) => {
  const cen: Pt = [(D[0] + blue[0] + orange[0]) / 3, (D[1] + blue[1] + orange[1]) / 3];
  const out = (v: Pt, k = 44) => go(v, unit(cen, v), k);
  const side = (a: Pt, b: Pt, k: number): Pt => { // label on the far side of segment ab from the centroid
    const m = mid(a, b), d = unit(a, b), n: Pt = [-d[1], d[0]];
    return go(m, n, (m[0] - cen[0]) * n[0] + (m[1] - cen[1]) * n[1] > 0 ? k : -k);
  };
  return (
    <Svg>
      <polygon points={`${D} ${blue} ${orange}`} fill="#fff" />
      <polygon points={`${D} ${blue} ${orange}`} fill={tint} />
      <Wedge v={blue} p={D} q={orange} c={BLU} o={oB} r={r} />
      <Wedge v={orange} p={D} q={blue} c={ORG} o={oO} r={r * 1.35} />
      <Sq v={D} p={blue} q={orange} o={sq} />
      <polygon points={`${D} ${blue} ${orange}`} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <Ln a={D} b={blue} c={ORG} w={15} o={hiO} />
      <Ln a={D} b={orange} c={BLU} w={15} o={hiB} />
      <Tx p={out(D)} s={sz} o={names}>D</Tx>
      <Tx p={out(blue)} s={sz} o={names}>{nBlue}</Tx>
      <Tx p={out(orange)} s={sz} o={names}>{nOrange}</Tx>
      {lO && <Tx p={side(D, blue, 62)} c={ORG} s={sz} o={lO[1]}>{lO[0]}</Tx>}
      {lB && <Tx p={side(D, orange, 46)} c={BLU} s={sz} o={lB[1]}>{lB[0]}</Tx>}
    </Svg>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; m?: [number, number, number] }> = ({ x, y, w, m = [INF, INF, INF] }) => {
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  const nb = (t: string) => <span style={{ whiteSpace: 'nowrap' }}><Tex tex={t} size={50} /></span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      In triangle {nb('ABC')}, angle {nb('C')} is a {mk(m[0], 'right angle')} and {nb('CD')} is {mk(m[1], 'perpendicular')} to {nb('AB')}. {mk(m[2], <>What is {nb('CD')}?</>)}
    </div>
  );
};
const VAL = ['6', '9', '13', '18', '36'];
/** `hot`: [choice, from, to] = red while its trap is on screen. */
const Choices: React.FC<{ x: number; y: number; w?: number; pulses?: number[]; greenAt?: number; hot?: [number, number, number][] }> = ({ x, y, w = 1300, pulses, greenAt = INF, hot = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 22 }}>
      {VAL.map((v, i) => {
        const p = pulses ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26))) : 0;
        const green = i === 0 && f >= greenAt;
        const red = hot.some(([c, a, b]) => c === i && f >= a && f < b);
        const bg = green ? OK : red ? RED : C.card;
        const on = green || red;
        return (
          <div key={v} style={{ whiteSpace: 'nowrap', background: bg, color: on ? '#fff' : INK, border: `4px solid ${on ? bg : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 28px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p + (green ? 0.08 * Math.min(1, pop(f, greenAt)) : 0)})` }}>
            <span style={{ color: on ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const bump = (f: number, s: number, d = 40) => (f < s || f > s + d ? 0 : Math.sin((Math.PI * (f - s)) / d));

// ---------- intro, question, asked, pause ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tL = wf(scene, 0, 'longest'), tS = wf(scene, 0, 'split'), tH = wf(scene, 0, 'how tall');
  const g = offFig(760, 780, 70);
  return <Fig g={g} names={false} sqC={0} sqD={0} cd={ease(f, tS - 6, 16)} lh={['?', ease(f, tH, 8), RED]} hx={52}
    hi={[['A', 'B', C.amber, ease(f, tL, 8) * (1 - ease(f, tS, 10))], ['A', 'D', VIO, ease(f, tS + 6, 10)], ['D', 'B', C.primary, ease(f, tS + 6, 10)]]} />;
};

const QF = offFig(330, 740, 60);
const QX = 1080;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tC = wf(scene, 1, 'right angle'), tP = wf(scene, 1, 'perpendicular'), t4 = wf(scene, 2, 'four'), t9 = wf(scene, 2, 'nine'), tQ = wf(scene, 3, 'length');
  const pulses = ['choice a', 'choice b', 'choice c', 'choice d', 'choice e'].map((w) => wf(scene, 4, w));
  return (
    <>
      <Fig g={QF} sqC={ease(f, tC, 8)} sqD={ease(f, tP, 8)} la={['4', ease(f, t4, 8)]} lb={['9', ease(f, t9, 8)]} lh={['?', ease(f, tQ, 8), RED]}
        hi={[['C', 'D', VIO, bump(f, tP, 50)], ['A', 'D', VIO, bump(f, wf(scene, 2, 'a d'), 50)], ['D', 'B', C.primary, bump(f, wf(scene, 2, 'd b'), 50)]]} />
      <QCard x={QX} y={150} w={780} m={[tC, tP, wf(scene, 3, 'what')]} />
      <Choices x={QX} y={560} w={600} pulses={pulses} />
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tR = wf(scene, 0, 'right angle'), tH = wf(scene, 0, 'height'), tB = wf(scene, 1, 'both');
  const sq = bump(f, tR, 50);
  return (
    <>
      <Fig g={QF} sqW={5 + 7 * sq} la={['4', 1]} lb={['9', 1]} lh={['?', 1, RED]}
        hi={[['C', 'D', VIO, ease(f, tH, 8) * (1 - ease(f, at(scene, 1), 10))], ['A', 'D', VIO, ease(f, tB, 8)], ['D', 'B', C.primary, ease(f, tB + 10, 8)]]} />
      <Tag x={530} y={230} start={wf(scene, 1, 'not drawn')} />
      <QCard x={QX} y={150} w={780} />
      <Choices x={QX} y={560} w={600} />
    </>
  );
};
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1800} />
    <Fig g={offFig(290, 765, 48)} la={['4', 1]} lb={['9', 1]} lh={['?', 1, RED]} />
    <Tag x={440} y={340} />
    <Choices x={950} y={480} w={380} />
    <Countdown scene={scene} seconds={5} x={1620} y={588} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Match: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const U = 48, BY = 620;
  const big = trueFig(292, BY, U);
  const tCut = wf(scene, 0, 'cuts'), tTwo = wf(scene, 0, 'two smaller');
  const go1 = ease(f, tTwo, 34);
  const tA = wf(scene, 2, 'blue'), tB = wf(scene, 2, 'orange');
  const tLO = wf(scene, 3, 'orange'), tRB = wf(scene, 4, 'blue');
  const tM = at(scene, 5), turn = ease(f, tM + 4, 34);
  // left copy: D', A' and C' turned clockwise by th
  const th = (Math.PI / 2) * turn;
  const dL: Pt = [lerp(lerp(292, 1120, go1), 880, turn), BY];
  const rot = (x: number, y: number): Pt => [dL[0] + x * Math.cos(th) - y * Math.sin(th), dL[1] + x * Math.sin(th) + y * Math.cos(th)];
  const dR: Pt = [lerp(292, 1370, go1), BY];
  const oA = ease(f, tA, 8), oB = ease(f, tB, 8);
  const nm = ease(f, tTwo + 30, 8);
  const sqP = (i: number) => 1 - 0.75 * bump(f, wf(scene, i, 'right angle'), 30);
  return (
    <>
      <Fig g={big} tintL={ease(f, tCut, 10)} tintR={ease(f, tCut, 10)} blueA={oA} orangeB={oB} orangeC={ease(f, tLO, 8)} blueC={ease(f, tRB, 8)} sqC={1 - ease(f, tLO, 8)} r={56} />
      {f >= tTwo && <>
        <Small D={dL} blue={rot(-4 * U, 0)} orange={rot(0, -6 * U)} nBlue="A" nOrange="C" tint={TINT_L} oB={oA * (1 - 0.6 * bump(f, wf(scene, 3, 'blue'), 30))} oO={ease(f, tLO, 8)} sq={sqP(3)} names={nm} r={56} />
        <Small D={dR} blue={[dR[0], BY - 6 * U]} orange={[dR[0] + 9 * U, BY]} nBlue="C" nOrange="B" tint={TINT_R} oB={ease(f, tRB, 8)} oO={oB * (1 - 0.6 * bump(f, wf(scene, 4, 'orange'), 30))} sq={sqP(4)} names={nm} r={56} />
      </>}
      <Win from={wf(scene, 1, 'same shape')} to={tM}><Label x={1320} y={170} center start={0} size={64}>Same shape?</Label></Win>
      <Win from={tM}><Label x={1320} y={170} center start={-99} size={64} color={f >= wf(scene, 5, 'same shape') ? OK : INK}>{f >= wf(scene, 5, 'same shape') ? 'Same shape ✓' : 'Same angles'}</Label></Win>
      <Eq x={410} y={730} center size={64} parts={[[`${blu(T`\text{blue}`)} + ${org(T`\text{orange}`)}`, wf(scene, 2, 'add up')], [T`= 90^\circ`, wf(scene, 2, 'ninety')]]} />
      <Chip x={1320} y={715} center start={wf(scene, 5, "they're")} color={VIO} size={60}>similar</Chip>
    </>
  );
};

const Ratio: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const U = 46, BY = 600;
  const o = (i: number, p: string) => ease(f, wf(scene, i, p), 8);
  const tSix = at(scene, 5), X = 1110;
  const cdL = f >= tSix ? '6' : 'CD';
  return (
    <>
      <Confetti x={1660} y={500} start={tSix} seed={4} />
      <Chip x={90} y={160} start={-99} color={VIO} size={52}>similar</Chip>
      <Small D={[150, BY]} blue={[150, BY - 4 * U]} orange={[150 + 6 * U, BY]} nBlue="A" nOrange="C" tint={TINT_L} r={54}
        hiO={o(0, 'a d')} hiB={o(0, 'c d')} lO={['4', o(0, 'a d')]} lB={[cdL, o(0, 'c d')]} />
      <Small D={[610, BY]} blue={[610, BY - 6 * U]} orange={[610 + 9 * U, BY]} nBlue="C" nOrange="B" tint={TINT_R} r={54}
        hiO={o(1, 'c d')} hiB={o(1, 'd b')} lO={[cdL, o(1, 'c d')]} lB={['9', o(1, 'd b')]} />
      <Eq x={X} y={140} size={66} parts={[[T`\dfrac{${org('4')}}{${blu('CD')}}`, wf(scene, 2, 'four')], ['=', wf(scene, 2, 'equals')], [T`\dfrac{${org('CD')}}{${blu('9')}}`, wf(scene, 2, 'c d', 1)]]} />
      <Eq x={X} y={325} size={60} parts={[[T`CD \times CD`, wf(scene, 3, 'c d')], [T`= 4 \times 9`, wf(scene, 3, 'equals')], ['= 36', wf(scene, 3, 'thirty six')]]} />
      <Win from={wf(scene, 4, 'what')} to={tSix}><Eq x={X} y={440} size={72} color={VIO} parts={[[T`{?} \times {?}`, wf(scene, 4, 'what')], ['= 36', wf(scene, 4, 'thirty six')]]} /></Win>
      <Win from={tSix}><div style={{ position: 'absolute', left: X, top: 430, transform: `scale(${pop(f, tSix)})`, transformOrigin: '0 50%' }}><Tex tex="CD = 6" size={110} color={OK} /></div></Win>
      <Choices x={500} y={735} greenAt={wf(scene, 6, 'choice a')} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 920, XE = 1095;
  const L = scene.lines.map((_, i) => at(scene, i));
  const t3 = wf(scene, 0, 'three times');
  const lit = (a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
  const h6 = f >= wf(scene, 5, 'six again');
  return (
    <>
      <Fig g={trueFig(340, 740, 60)} la={['4', 1]} lb={['9', 1]} lh={[h6 ? '6' : 'h', ease(f, wf(scene, 0, 'h'), 8), h6 ? OK : VIO]}
        tintL={lit(L[1], L[2])} tintR={lit(L[2], L[3])}
        hi={[['A', 'C', ORG, lit(wf(scene, 1, 'a c'), L[2]) + lit(L[3], L[4])], ['C', 'B', BLU, lit(wf(scene, 2, 'b c'), L[3]) + lit(L[3], L[4])], ['A', 'B', INK, lit(wf(scene, 3, 'a b'), L[4])]]} />
      {['Left:', 'Right:', 'Big:'].map((t, i) => <Label key={t} x={X} y={[145, 235, 325][i]} start={t3 + i * 8} color={C.muted}>{t}</Label>)}
      <Eq x={XE} y={140} size={56} parts={[[org('AC^2'), wf(scene, 1, 'a c')], ['= 4^2 + h^2', wf(scene, 1, 'is')], ['= 16', wf(scene, 1, 'sixteen')], [T`+\;h^2`, wf(scene, 1, 'plus')]]} />
      <Eq x={XE} y={230} size={56} parts={[[blu('BC^2'), wf(scene, 2, 'b c')], ['= 9^2 + h^2', wf(scene, 2, 'is')], ['= 81', wf(scene, 2, 'eighty one')], [T`+\;h^2`, wf(scene, 2, 'plus')]]} />
      <Eq x={XE} y={320} size={56} parts={[[`${org('AC^2')} + ${blu('BC^2')}`, wf(scene, 3, 'those two')], ['= 13^2', wf(scene, 3, 'thirteen')], ['= 169', wf(scene, 3, 'one hundred')]]} />
      <Eq x={XE} y={425} size={56} parts={[['16 + h^2 + 81 + h^2 = 169', L[4]]]} />
      <Eq x={XE} y={515} size={56} parts={[['97', wf(scene, 4, 'ninety seven')], [T`+\;2h^2`, wf(scene, 4, 'plus')], ['= 169', wf(scene, 4, 'equals')]]} />
      <Eq x={XE} y={605} size={56} parts={[['2h^2', wf(scene, 5, 'two h')], ['= 72', wf(scene, 5, 'seventy two')]]} />
      <Eq x={1480} y={605} size={56} parts={[['h^2', wf(scene, 5, 'h squared', 1)], ['= 36', wf(scene, 5, 'thirty six')]]} />
      <Eq x={XE} y={700} size={76} color={OK} parts={[['h = 6', wf(scene, 5, 'six again')]]} />
      <Chip x={70} y={170} start={wf(scene, 6, 'if')} color={VIO} soft size={50}>no matching triangles needed</Chip>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const X = 140;
  const S0: Pt = [1180, 340], K = 400; // the square with side CD
  const box = (cut: number, inner: React.ReactNode, side: string, sideC: string) => (
    <Svg>
      <rect x={S0[0]} y={S0[1]} width={K} height={K} fill={TINT_L} />
      {cut > 0 && <rect x={S0[0]} y={S0[1]} width={K / 2} height={K} fill="rgba(239,67,67,0.30)" opacity={cut} />}
      {cut > 0 && <Ln a={[S0[0] + K / 2, S0[1]]} b={[S0[0] + K / 2, S0[1] + K]} c={RED} o={cut} />}
      <rect x={S0[0]} y={S0[1]} width={K} height={K} fill="none" stroke={INK} strokeWidth={7} />
      <Tx p={[S0[0] + K / 2, S0[1] + K + 40]} c={sideC}>{side}</Tx>
      <Tx p={[S0[0] - 56, S0[1] + K / 2]} c={sideC}>{side}</Tx>
      {inner}
    </Svg>
  );
  const root1 = wf(scene, 0, 'if you'), root2 = wf(scene, 1, 'instead') - 8; // early enough to stay up 2 s
  const iso = geom(1330, 720, 44, 9, 9, 9), real = trueFig(1090, 720, 52);
  const o = (i: number, p: string, n = 0) => ease(f, wf(scene, i, p, n), 8);
  return (
    <>
      <Choices x={500} y={135} hot={[[4, L[0], L[1]], [3, L[1], L[2]], [2, L[2], L[3]], [1, L[3], INF]]} />
      <div style={{ position: 'absolute', left: 80, top: 245, width: 1760, height: 590, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30 }} />
      <Win from={L[0]} to={L[1]}>
        <Eq x={X} y={330} size={72} parts={[[T`CD \times CD`, wf(scene, 0, 'c d')], ['= 36', wf(scene, 0, 'c d')]]} />
        <Label x={X} y={480} start={wf(scene, 0, "that's")} strike={wf(scene, 0, 'stopped')} size={64} color={RED}>CD is 36</Label>
        <Label x={X} y={620} start={root1} size={56}>one step left: take the root</Label>
        {box(0, <Tx p={[S0[0] + K / 2, S0[1] + K / 2]} s={100} c={RED} o={o(0, 'thirty six')}>36</Tx>, 'CD', INK)}
      </Win>
      <Win from={L[1]} to={L[2]}>
        <Eq x={X} y={330} size={72} parts={[[T`36 \div 2`, wf(scene, 1, 'cut')], ['= 18', wf(scene, 1, 'half')]]} />
        <Label x={X} y={480} start={wf(scene, 1, 'half')} strike={wf(scene, 1, 'instead')} size={64} color={RED}>half of 36</Label>
        <Eq x={X} y={610} size={72} color={OK} parts={[[T`\sqrt{36} = 6`, root2]]} />
        {box(ease(f, wf(scene, 1, 'eighteen') - 8, 12), <>
          <Tx p={[S0[0] + K / 2, S0[1] + K / 2]} s={100} o={1 - ease(f, wf(scene, 1, 'eighteen') - 8, 8)}>36</Tx>
          <Tx p={[S0[0] + K / 4, S0[1] + K / 2]} s={90} c={RED} o={o(1, 'eighteen')}>18</Tx>
          <Tx p={[S0[0] + (3 * K) / 4, S0[1] + K / 2]} s={90} c={INK} o={o(1, 'half')}>18</Tx>
        </>, f >= root2 ? '6' : 'CD', f >= root2 ? OK : INK)}
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Eq x={X} y={330} size={72} parts={[['4', wf(scene, 2, 'four')], [T`+\;9`, wf(scene, 2, 'plus')], ['= 13', wf(scene, 2, 'nine')]]} />
        <Label x={X} y={470} start={wf(scene, 2, 'whole')} size={60} color="#c47a00">the whole side AB</Label>
        <Label x={X} y={610} start={wf(scene, 2, 'side')} size={60} color={VIO}>not the height CD</Label>
        <Fig g={real} la={['4', 1]} lb={['9', 1]} hi={[['A', 'B', C.amber, o(2, 'whole')], ['C', 'D', VIO, o(2, 'side')]]} />
      </Win>
      <Win from={L[3]} to={L[4]}>
        <Label x={X} y={330} start={wf(scene, 3, 'nine')} size={72}>CD = 9?</Label>
        <Label x={X} y={470} start={wf(scene, 3, 'thought')} size={72} color={RED}>CD = DB?</Label>
        <Fig g={real} la={['4', 1]} lb={['9', 1]} hi={[['C', 'D', RED, o(3, 'c d')], ['D', 'B', RED, o(3, 'd b')]]} />
      </Win>
      <Win from={L[4]}>
        <Label x={X} y={300} start={-99} strike={L[4] + 2} size={72} color={RED}>CD = DB</Label>
        <Eq x={X} y={420} size={60} parts={[[T`\text{angle } B = 45^\circ`, wf(scene, 4, 'forty five')]]} />
        <Eq x={X} y={515} size={60} parts={[[T`\text{angle } A = 45^\circ`, wf(scene, 4, 'so would')]]} />
        <Label x={X} y={620} start={wf(scene, 4, 'nine')} size={56}>AD would be 9 too,</Label>
        <Label x={X} y={700} start={wf(scene, 4, 'not')} size={56} color={RED}>but AD is 4!</Label>
        <Fig g={iso} la={['9', o(4, 'nine')]} lb={['9', 1]} lh={['9', 1, RED]} orangeB={o(4, 'forty five')} blueA={o(4, 'so would')} r={70} />
        <Svg>
          <Tx p={[iso.B[0] - 160, 682]} s={48} o={o(4, 'forty five')}>45°</Tx>
          <Tx p={[iso.A[0] + 130, 682]} s={48} o={o(4, 'so would')}>45°</Tx>
        </Svg>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VText: React.FC<{ x: number; y: number; w: number; t: [number, number, number] }> = ({ x, y, w, t }) => {
  const f = useCurrentFrame();
  const m = (tex: string, s: number) => <span style={{ whiteSpace: 'nowrap', opacity: ease(f, s, 8) }}><Tex tex={tex} size={56} /></span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.45 }}>
      Same picture, new numbers:<br />{m(T`AD = 5,\;`, t[0])} {m('DB = 45.', t[1])} <span style={{ whiteSpace: 'nowrap', opacity: ease(f, t[2], 8), fontWeight: 900 }}>What is <Tex tex="CD" size={56} />?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t5 = wf(scene, 0, 'five'), t45 = wf(scene, 0, 'forty five'), tQ = wf(scene, 0, 'what');
  return (
    <>
      <Fig g={trueFig(330, 740, 60)} la={['5', ease(f, t5, 8)]} lb={['45', ease(f, t45, 8)]} lh={['?', ease(f, tQ, 8), RED]} />
      <Tag x={530} y={330} />
      <Chip x={QX} y={180} start={-99} color={C.primary} size={60}>Your turn!</Chip>
      <VText x={QX} y={310} w={780} t={[wf(scene, 0, 'a d'), wf(scene, 0, 'd b'), tQ]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VText x={60} y={130} w={1240} t={[-99, -99, -99]} />
    <Fig g={trueFig(400, 780, 56)} la={['5', 1]} lb={['45', 1]} lh={['?', 1, RED]} />
    <Tag x={640} y={420} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 1072, t15 = at(scene, 2);
  const g = geom(190, 740, 17, 5, 45, 15);
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const o = (i: number, p: string, n = 0) => ease(f, w(i, p, n), 8);
  const done = f >= t15;
  return (
    <>
      <Confetti x={400} y={300} start={t15} seed={9} />
      <Fig g={g} la={['5', 1]} lb={['45', 1]} lh={[done ? '15' : '?', 1, done ? OK : RED]} tintL={1} tintR={1} dx={26} r={40} hx={done ? 52 : 40}
        hi={[['A', 'C', ORG, o(3, 'a c')], ['C', 'B', BLU, o(3, 'b c')], ['A', 'B', INK, o(4, 'a b')]]} />
      <Eq x={X} y={135} size={64} parts={[[T`\dfrac{5}{CD}`, w(0, 'five')], ['=', w(0, 'equals')], [T`\dfrac{CD}{45}`, w(0, 'c d', 1)]]} />
      <Eq x={X} y={315} size={56} parts={[[T`CD \times CD`, w(1, 'c d')], [T`= 5 \times 45`, w(1, 'equals')], ['= 225', w(1, 'two hundred')]]} />
      {done && <div style={{ position: 'absolute', left: 590, top: 190, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, t15)})` }}>15</div>}
      <Eq x={X} y={440} size={56} parts={[[org('AC^2'), w(3, 'a c')], ['= 25 + 225', w(3, 'is')], ['= 250', w(3, 'two hundred')]]} />
      <Eq x={X} y={540} size={56} parts={[[blu('BC^2'), w(3, 'b c')], ['= 2{,}025 + 225', w(3, 'is', 1)], ['= 2{,}250', w(3, 'two thousand')]]} />
      <Eq x={X} y={640} size={56} parts={[['250 + 2{,}250', w(4, 'together')], ['= 2{,}500', w(4, 'two thousand')], ['= 50^2', w(4, 'fifty')]]} />
      <Eq x={X} y={740} size={56} color={OK} parts={[['AB = 5 + 45', w(4, 'a b')], ['= 50', w(4, 'fifty', 1)], [T`\checkmark`, w(4, 'it works')]]} />
      <Chime start={t15 + 28} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number, p: string, n = 0) => ease(f, wf(scene, i, p, n), 8);
  const g = trueFig(780, 590, 66);
  const m = o(0, 'match');
  const lab = o(1, 'height');
  return (
    <>
      <Fig g={g} names={false} cd={ease(f, wf(scene, 0, 'height'), 16)} sqD={o(0, 'longest')} tintL={o(0, 'two')} tintR={o(0, 'two')} sqC={1 - m}
        blueA={m} orangeB={m} orangeC={m} blueC={m} hi={[['A', 'D', VIO, o(1, 'one piece')], ['D', 'B', C.primary, o(1, 'the other')]]} />
      <Svg>
        <Tx p={[g.D[0] + 100, 480]} c={VIO} o={lab}>height</Tx>
        <Tx p={[mid(g.A, g.D)[0], 636]} c={VIO} o={o(1, 'one piece')}>piece</Tx>
        <Tx p={[mid(g.D, g.B)[0], 636]} c={C.primary} o={o(1, 'the other')}>piece</Tx>
      </Svg>
      <Eq x={960} y={720} center size={74} parts={[[T`\text{height}`, wf(scene, 1, 'height')], [T`\times\;\text{height}`, wf(scene, 1, 'times itself')], [T`= \text{piece}`, wf(scene, 1, 'equals')], [T`\times\;\text{piece}`, wf(scene, 1, 'times the')]]} />
      <SignOff start={wf(scene, 1, 'stand')} text="Stand tall!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, 'sol1-match': Match, 'sol1-ratio': Ratio, sol2: Sol2,
  traps: Traps, variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

export const Thumb: React.FC = () => {
  const g = offFig(245, 460, 43);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Find', 'The', <span key="h" style={{ color: RED }}>Height</span>]}>
      <div style={{ position: 'relative', width: 660, height: 580 }}>
        <Fig g={g} names={false} sz={80} la={['4', 1]} lb={['9', 1]} lh={['?', 1, RED]} hx={56} />
      </div>
    </ThumbFrame>
  );
};
