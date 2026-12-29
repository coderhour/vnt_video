import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-one-to-two-every-side';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const AMB = C.amber;
const BLU = C.blue;
const RED = C.red;
const PX = 1130; // right panel

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (the nth match; `skip` = which word of the phrase). Throws if it isn't there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry (screen px, y down; A, B, C never move) ----------
const PA: Pt = [410, 150];
const PB: Pt = [140, 760];
const PC: Pt = [1040, 760];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const cen = (...p: Pt[]): Pt => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const add = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
const CEN = cen(PA, PB, PC);
const T_OFF = 0.26; // before the pause: off scale on purpose ("not drawn to scale")
const T_EX = 1 / 3;
const V_OFF = 0.31;
const V_EX = 0.25;
const dots = (t: number) => ({ D: lerp(PA, PB, t), E: lerp(PB, PC, t), F: lerp(PC, PA, t) });
const corners = (t: number): Record<'A' | 'B' | 'C', Pt[]> => {
  const { D, E, F } = dots(t);
  return { A: [PA, D, F], B: [PB, E, D], C: [PC, F, E] };
};
const KC = { A: VIO, B: AMB, C: BLU } as const;
const outN = (a: Pt, b: Pt): Pt => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
  let n: Pt = [dy / l, -dx / l];
  const m = lerp(a, b, 0.5);
  if ((m[0] - CEN[0]) * n[0] + (m[1] - CEN[1]) * n[1] < 0) n = [-n[0], -n[1]];
  return n;
};
/** Point at fraction t of a→b, pushed `off` px outside the triangle. */
const sideAt = (a: Pt, b: Pt, t: number, off: number): Pt => {
  const n = outN(a, b), p = lerp(a, b, t);
  return [p[0] + n[0] * off, p[1] + n[1] * off];
};
/** Label centre for a text of width `w` that clears the side by `gap` px (wide texts need more room on slanted sides). */
const sideLab = (a: Pt, b: Pt, t: number, w: number, gap = 30): Pt => {
  const n = outN(a, b);
  return sideAt(a, b, t, gap + (Math.abs(n[0]) * w) / 2 + Math.abs(n[1]) * 24);
};
const AB = [PA, PB] as const, BC = [PB, PC] as const, CA = [PC, PA] as const; // t counts from the first point
const foot = (p: Pt, a: Pt, b: Pt): Pt => {
  const d: Pt = [b[0] - a[0], b[1] - a[1]];
  const t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2);
  return [a[0] + t * d[0], a[1] + t * d[1]];
};

// small-triangle lattice for solution 2: (i, j) = A + i (B-A)/3 + j (C-A)/3
const L = (i: number, j: number): Pt => [PA[0] + (i * (PB[0] - PA[0]) + j * (PC[0] - PA[0])) / 3, PA[1] + (i * (PB[1] - PA[1]) + j * (PC[1] - PA[1])) / 3];
type Tile = { p: Pt[]; row: number; inBox: boolean };
const TILES: Tile[] = [];
{
  const raw: { q: [number, number][]; row: number }[] = [];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      if (i + j <= 2) raw.push({ q: [[i, j], [i + 1, j], [i, j + 1]], row: i + j });
      if (i + j <= 1) raw.push({ q: [[i + 1, j], [i, j + 1], [i + 1, j + 1]], row: i + j + 1 });
    }
  for (const r of raw) {
    TILES.push({ p: r.q.map(([i, j]) => L(i, j)), row: r.row, inBox: r.q.every(([i, j]) => i <= 1 && j <= 2) });
  }
}

// ---------- drawing helpers ----------
const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 52, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );

const Fill: React.FC<{ pts: Pt[]; color: string; opacity?: number; fo?: number; stroke?: number; dx?: number; dy?: number }> = ({ pts, color, opacity = 1, fo = 0.3, stroke = 0, dx = 0, dy = 0 }) =>
  opacity <= 0 ? null : (
    <path d={`M ${pts.map((p) => `${p[0] + dx} ${p[1] + dy}`).join(' L ')} Z`} fill={color} fillOpacity={fo * opacity} stroke={stroke ? color : 'none'} strokeOpacity={opacity} strokeWidth={stroke} strokeLinejoin="round" />
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; opacity?: number; dashed?: boolean; p?: number }> = ({ a, b, color, w = 14, opacity = 1, dashed, p = 1 }) =>
  opacity <= 0 || p <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dashed ? '14 12' : undefined} opacity={opacity} />
  );

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; opacity: number }> = ({ a, b, color, opacity }) => {
  if (opacity <= 0) return null;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: Pt = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n: Pt = [-u[1], u[0]];
  const h = 22;
  return (
    <g opacity={opacity} stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${b[0] - u[0] * h + n[0] * h * 0.7} ${b[1] - u[1] * h + n[1] * h * 0.7} L ${b[0]} ${b[1]} L ${b[0] - u[0] * h - n[0] * h * 0.7} ${b[1] - u[1] * h - n[1] * h * 0.7}`} />
    </g>
  );
};

const Ring: React.FC<{ p: Pt; start: number; color?: string }> = ({ p, start, color = GRN }) => {
  const f = useCurrentFrame();
  const k = (f - start) / 22;
  if (k < 0 || k > 1) return null;
  return <circle cx={p[0]} cy={p[1]} r={14 + 36 * k} fill="none" stroke={color} strokeWidth={8} opacity={1 - k} />;
};

const Tag: React.FC<{ op: number }> = ({ op }) =>
  op <= 0 ? null : (
    <text x={800} y={205} fill={C.muted} opacity={op} fontFamily={NUNITO} fontWeight={800} fontSize={48} fontStyle="italic" textAnchor="middle" dominantBaseline="central">
      not drawn to scale
    </text>
  );

/** The base figure: triangle, dots D E F, letters, shaded DEF with "?" (or a value). */
const Fig: React.FC<{
  t: number; dots?: number; shade?: number; fillOp?: number; q?: number; val?: string; valOp?: number; valColor?: string; progress?: number;
  under?: React.ReactNode; over?: React.ReactNode;
}> = ({ t, dots: dOp = 1, shade = 1, fillOp = 1, q = 1, val = '', valOp = 0, valColor = C.green, progress = 1, under, over }) => {
  const { D, E, F } = dots(t);
  const mid = cen(D, E, F);
  return (
    <>
      {under}
      <Fill pts={[D, E, F]} color={GRN} opacity={shade * dOp * fillOp} fo={0.25} />
      <Poly pts={[PA, PB, PC]} color={C.ink} width={6} progress={progress} />
      {dOp > 0 && shade > 0 && <path d={`M ${D[0]} ${D[1]} L ${E[0]} ${E[1]} L ${F[0]} ${F[1]} Z`} fill="none" stroke={GRN} strokeWidth={6} strokeLinejoin="round" opacity={shade * dOp} />}
      <Lab p={[PA[0] + 52, PA[1] - 4]} text="A" opacity={progress} />
      <Lab p={add(PB, -42, 24)} text="B" opacity={progress} />
      <Lab p={add(PC, 42, 24)} text="C" opacity={progress} />
      <Lab p={sideAt(PA, PB, t, 56)} text="D" opacity={dOp} />
      <Lab p={sideAt(PB, PC, t, 56)} text="E" opacity={dOp} />
      <Lab p={sideAt(PC, PA, t, 56)} text="F" opacity={dOp} />
      <Lab p={mid} text="?" color={GRN} size={72} opacity={q * shade * dOp} />
      <Lab p={mid} text={val} color={valColor} size={72} opacity={valOp} />
      {over}
      {dOp > 0 && [D, E, F].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={11} fill={C.ink} opacity={dOp} />)}
    </>
  );
};

// ---------- panel pieces ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const Eq: React.FC<{ x?: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x = PX, y, parts, size = 58, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 2, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const c = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 48, fontWeight: 800, color: c }}>
            {typeof t === 'string' ? <Tex tex={`${i ? '{}' : ''}${t}{}`} size={size} color={c} /> : t}
          </span>
        );
      })}
    </div>
  );
};

const Say: React.FC<{ x?: number; y: number; w?: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x = PX, y, w = 730, start, end = INF, size = 52, color = C.ink, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, lineHeight: 1.25, color, ...fadeUp(f, start), opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const QBox: React.FC<{ top?: number; children: React.ReactNode }> = ({ top = 130, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top, width: 730, background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 6) }}>{children}</div>
  );
};
const nw: React.CSSProperties = { whiteSpace: 'nowrap' };

/** The full question card (marks follow the voice); `m` = frames for area, AD:DB, BE:EC, CF:FA, ask. */
const QFull: React.FC<{ m?: number[] }> = ({ m = [INF, INF, INF, INF, INF] }) => (
  <QBox>
    <div>Triangle ABC has <Mark on={m[0]}>area 45</Mark>.</div>
    <div>D, E, F lie on AB, BC, CA with</div>
    <div style={nw}><Mark on={m[1]}>AD : DB = 1 : 2</Mark></div>
    <div style={nw}><Mark on={m[2]}>BE : EC = 1 : 2</Mark></div>
    <div style={nw}><Mark on={m[3]}>CF : FA = 1 : 2</Mark></div>
    <div><Mark on={m[4]}>What is the area of triangle DEF?</Mark></div>
  </QBox>
);
const QShort: React.FC<{ n: number; chain: string; ask?: string }> = ({ n, chain, ask = 'Area of DEF?' }) => (
  <QBox top={120}>
    <div>Triangle ABC has area {n}.</div>
    <div style={{ whiteSpace: 'pre-line' }}>{chain}</div>
    <div>{ask}</div>
  </QBox>
);
const CHAIN12 = 'AD : DB = BE : EC\n= CF : FA = 1 : 2';
const CHAIN13 = 'AD : DB = BE : EC\n= CF : FA = 1 : 3';

const VALS = ['5', '10', '15', '20', '25'];
const bump = (f: number, s: number, hold = 14) => ease(f, s, 6) * (1 - ease(f, s + hold, 10));
const Chips: React.FC<{ y: number; cues?: number[]; green?: number; appear?: number }> = ({ y, cues = [], green = INF, appear = 14 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, display: 'flex', gap: 12, ...fadeUp(f, appear, 10) }}>
      {VALS.map((v, i) => {
        const g = i === 2 && f >= green;
        const b = cues[i] === undefined ? 0 : bump(f, cues[i]);
        return (
          <div key={v} style={{ transform: `scale(${1 + 0.12 * b})`, background: g ? C.green : C.card, color: g ? '#fff' : C.ink, borderRadius: 18, padding: '4px 14px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: b > 0.2 ? `4px solid ${GRN}` : 'none', whiteSpace: 'nowrap' }}>
            <span style={{ color: g ? '#fff' : C.muted, fontSize: 48, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

/** Countdown ring scaled down so the question card, the choices and the ring fit the right panel. */
const CD: React.FC<{ scene: Scene; x: number; top: number; s: number }> = ({ scene, x, top, s }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: `${x}px ${top}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={top + 260} tick={TICK} label={<span style={{ fontSize: Math.round(48 / s) }}>Try it<span style={{ color: GRN }}>!</span></span>} />
  </div>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig t={T_OFF} />
        <Tag op={1} />
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 380, width: 730, fontSize: 76, fontWeight: 900, lineHeight: 1.15, ...fadeUp(f, wf(scene, 0, 'how big')) }}>How big is triangle DEF?</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { D, E, F } = dots(T_OFF);
  const oneTwo = (a: Pt, b: Pt, c1: number, c2: number) => (
    <>
      <Lab p={sideAt(a, b, T_OFF / 2, 56)} text="1" color={VIO} opacity={ease(f, c1, 8)} />
      <Lab p={sideAt(a, b, (1 + T_OFF) / 2, 56)} text="2" color={AMB} opacity={ease(f, c2, 8)} />
    </>
  );
  const def = bump(f, wf(scene, 4, 'd e f'), 40);
  return (
    <>
      <Stage>
        <Fig t={T_OFF} over={<>
          {def > 0 && <path d={`M ${D[0]} ${D[1]} L ${E[0]} ${E[1]} L ${F[0]} ${F[1]} Z`} fill="none" stroke={GRN} strokeWidth={6 + 8 * def} strokeLinejoin="round" />}
          <Ring p={D} start={wf(scene, 1, 'd')} /><Ring p={E} start={wf(scene, 1, 'e')} /><Ring p={F} start={wf(scene, 1, 'f')} />
          {oneTwo(PA, PB, wf(scene, 2, 'one'), wf(scene, 2, 'two'))}
          {oneTwo(PB, PC, wf(scene, 2, 'one', 0, 0, 1), wf(scene, 2, 'two', 0, 0, 1))}
          {oneTwo(PC, PA, wf(scene, 3, 'one'), wf(scene, 3, 'two'))}
        </>} />
        <Tag op={1} />
      </Stage>
      <QFull m={[wf(scene, 1, 'forty five'), wf(scene, 2, 'a d'), wf(scene, 2, 'b e'), wf(scene, 3, 'c f'), wf(scene, 4, 'what')]} />
      <Chips y={700} appear={22} cues={[wf(scene, 5, 'five'), wf(scene, 5, 'ten'), wf(scene, 5, 'fifteen'), wf(scene, 5, 'twenty'), wf(scene, 5, 'twenty five')]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { D, E, F } = dots(T_OFF);
  const side = (a: Pt, b: Pt, c: number) => {
    const m = lerp(a, b, T_OFF);
    return (
      <>
        <Seg a={a} b={m} color={VIO} opacity={ease(f, c, 8)} />
        <Seg a={m} b={b} color={AMB} opacity={ease(f, c, 8)} />
        <Lab p={sideLab(a, b, T_OFF / 2, 130)} text="1 part" color={VIO} opacity={ease(f, c + 4, 8)} />
        <Lab p={sideLab(a, b, (1 + T_OFF) / 2, 160)} text="2 parts" color={AMB} opacity={ease(f, c + 4, 8)} />
      </>
    );
  };
  const arr = (a: Pt, d: Pt, c: number) => {
    const n = outN(a, a === PA ? PB : a === PB ? PC : PA);
    const k = bump(f, c, 36);
    return <Arrow a={add(lerp(a, d, 0.35), -n[0] * 40, -n[1] * 40)} b={add(d, -n[0] * 40, -n[1] * 40)} color={GRN} opacity={k} />;
  };
  return (
    <>
      <Stage>
        <Fig t={T_OFF} over={<>
          {side(PA, PB, wf(scene, 0, 'three'))}
          {side(PB, PC, wf(scene, 0, 'equal'))}
          {side(PC, PA, wf(scene, 0, 'parts'))}
        </>} />
        {arr(PA, D, wf(scene, 1, 'd is'))}
        {arr(PB, E, wf(scene, 1, 'e is'))}
        {arr(PC, F, wf(scene, 1, 'f is'))}
        <Tag op={1} />
      </Stage>
      <QFull />
      <Chips y={700} appear={0} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig t={T_OFF} />
      <Tag op={1} />
    </Stage>
    <QShort n={45} chain={CHAIN12} />
    <Chips y={440} appear={0} />
    <CD scene={scene} x={1495} top={540} s={0.53} />
  </>
);

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = ease(f, 4, 26);
  const t = T_OFF + (T_EX - T_OFF) * g;
  const { D, E, F } = dots(T_EX);
  const K = corners(T_EX);
  const mid = cen(D, E, F);
  const liftIn = ease(f, wf(scene, 0, 'three corners'), 18);
  const lift = liftIn * (1 - ease(f, wf(scene, 0, 'cut off', 0, 10), 20));
  const bc = fadeTo(f, at(scene, 1, 0), 0, 12); // B and C corners fade as the corner A closeup starts
  const aOp = ease(f, wf(scene, 0, 'three corners'), 14);
  const corner = (k: 'A' | 'B' | 'C', op: number) => {
    const c = cen(...K[k]);
    const v: Pt = [c[0] - mid[0], c[1] - mid[1]];
    const l = Math.hypot(v[0], v[1]);
    return <Fill key={k} pts={K[k]} color={KC[k]} opacity={op} fo={0.3} stroke={5} dx={(v[0] / l) * 34 * lift} dy={(v[1] / l) * 34 * lift} />;
  };
  const abf = ease(f, wf(scene, 2, 'a b f'), 14);
  const hB = foot(PB, PA, PC);
  const hF = foot(F, PA, PB);
  const bases2 = bump(f, wf(scene, 2, 'bases'), INF);
  const bases5 = ease(f, wf(scene, 5, 'a d is'), 10);
  const l3 = ease(f, wf(scene, 3, 'one'), 8);
  return (
    <>
      <Stage>
        <Fig t={t} shade={1 - abf} under={<>
          <Fill pts={[PA, PB, F]} color={AMB} opacity={abf} fo={0.22} />
          {corner('A', aOp)}
          {corner('B', aOp * bc)}
          {corner('C', aOp * bc)}
        </>} over={<>
          <Seg a={PB} b={F} color={BLU} w={8} p={ease(f, wf(scene, 1, 'helper'), 50)} opacity={1} />
          <Seg a={PB} b={hB} color={C.ink} w={5} dashed p={ease(f, wf(scene, 2, 'measured'), 16)} opacity={1 - ease(f, at(scene, 5, 0), 10)} />
          <Seg a={PA} b={PC} color={BLU} w={16} opacity={bases2 * 0.5} />
          <Seg a={PA} b={F} color={AMB} w={16} opacity={bases2} />
          <Lab p={sideAt(PC, PA, 1 / 6, 56)} text="1" color={VIO} opacity={l3} />
          <Lab p={sideAt(PC, PA, 2 / 3, 56)} text="2" color={AMB} opacity={ease(f, wf(scene, 3, 'two'), 8)} />
          <Seg a={F} b={hF} color={C.ink} w={5} dashed p={ease(f, wf(scene, 5, 'same height'), 16)} />
          <Seg a={PA} b={PB} color={BLU} w={16} opacity={bases5 * 0.5} />
          <Seg a={PA} b={D} color={VIO} w={16} opacity={bases5} />
          <Lab p={[500, 520]} text="30" color={C.ink} opacity={ease(f, wf(scene, 4, 'thirty'), 8) * (1 - ease(f, wf(scene, 6, 'ten'), 8))} />
          <Lab p={add(cen(PA, D, F), -4, 0)} text="10" color={VIO} opacity={ease(f, wf(scene, 6, 'ten'), 8)} />
        </>} />
        <Tag op={1 - ease(f, 2, 10)} />
      </Stage>
      <Eq x={1110} y={140} size={56} parts={[[T`AF = \dfrac{2}{3}\,AC`, wf(scene, 3, 'two thirds')]]} />
      <Eq x={1110} y={300} size={56} parts={[[T`\text{area } ABF = \dfrac{2}{3}`, wf(scene, 4, 'two thirds')], [T`\times 45`, wf(scene, 4, 'forty five')], ['= 30', wf(scene, 4, 'thirty')]]} />
      <Eq x={1110} y={460} size={56} parts={[[T`AD = \dfrac{1}{3}\,AB`, wf(scene, 5, 'one third')]]} />
      <Eq x={1110} y={620} size={56} parts={[[T`\text{area } ADF = \dfrac{1}{3}`, wf(scene, 6, 'one third')], [T`\times 30`, wf(scene, 6, 'thirty')], ['= 10', wf(scene, 6, 'ten')]]} />
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { D, E, F } = dots(T_EX);
  const K = corners(T_EX);
  const bOn = ease(f, wf(scene, 1, 'corner b'), 12);
  const cOn = ease(f, wf(scene, 2, 'corner c'), 12);
  const fin = lineEnd(scene, 4);
  const ten = (p: Pt[], c: number, dx = 0) => <Lab p={add(cen(...p), dx, 0)} text="10" color={C.ink} opacity={ease(f, c, 8)} />;
  const aS = ease(f, wf(scene, 0, 'one third'), 8), aL = ease(f, wf(scene, 0, 'two thirds'), 8);
  const bS = ease(f, wf(scene, 1, 'one third'), 8), bL = ease(f, wf(scene, 1, 'two thirds'), 8);
  const cS = ease(f, wf(scene, 2, 'one third'), 8), cL = ease(f, wf(scene, 2, 'two thirds'), 8);
  return (
    <>
      <Stage>
        <Fig t={T_EX} q={1 - ease(f, wf(scene, 4, 'fifteen'), 8)} val="15" valOp={ease(f, wf(scene, 4, 'fifteen'), 8)} under={<>
          <Fill pts={K.A} color={VIO} opacity={1} fo={0.3} stroke={5} />
          <Fill pts={K.B} color={AMB} opacity={bOn} fo={0.3} stroke={5} />
          <Fill pts={K.C} color={BLU} opacity={cOn} fo={0.3} stroke={5} />
        </>} over={<>
          <Seg a={PA} b={D} color={VIO} opacity={aS} /><Seg a={F} b={PA} color={AMB} opacity={aL} />
          <Seg a={PB} b={E} color={VIO} opacity={bS * (1 - cS)} /><Seg a={D} b={PB} color={AMB} opacity={bL * (1 - cS)} />
          <Seg a={PC} b={F} color={VIO} opacity={cS} /><Seg a={E} b={PC} color={AMB} opacity={cL} />
          {ten(K.A, 0)}
          {ten(K.B, wf(scene, 1, 'ten'), 0)}
          {ten(K.C, wf(scene, 2, 'ten'), 0)}
        </>} />
      </Stage>
      <Eq y={140} parts={[[T`\dfrac{1}{3}`, wf(scene, 0, 'one third')], [T`\times`, wf(scene, 0, 'and')], [T`\dfrac{2}{3}`, wf(scene, 0, 'two thirds')]]} />
      <Eq y={330} parts={[['3', wf(scene, 3, 'three')], [T`\times 10`, wf(scene, 3, 'ten')], ['= 30', wf(scene, 3, 'thirty')]]} />
      <Eq y={460} parts={[['45', wf(scene, 3, 'forty five')], ['-', wf(scene, 3, 'minus')], ['30 =', wf(scene, 3, 'thirty', 0, 0, 1)], ['15', wf(scene, 4, 'fifteen')]]} lastColor={C.green} />
      <Chips y={660} appear={wf(scene, 3, 'is')} green={fin} cues={[]} />
      <Answer x={1730} y={330} value="15" chime={CHIME} start={fin} />
      <Confetti x={1730} y={330} start={fin} seed={5} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { D, E, F } = dots(T_EX);
  const X = L(1, 2);
  const mk = ease(f, wf(scene, 0, 'mark'), 10);
  const join = (k: number) => ease(f, wf(scene, 0, 'join') + k * 14, 26);
  const rowC = [AMB, BLU, VIO];
  const rowOn = [ease(f, wf(scene, 1, 'one'), 10), ease(f, wf(scene, 1, 'three'), 10), ease(f, wf(scene, 1, 'five'), 10)];
  const fives = ease(f, wf(scene, 2, 'is five', 1), 8) * (1 - ease(f, wf(scene, 3, 'one part'), 8));
  const boxDraw = ease(f, wf(scene, 3, 'draw'), 40);
  const fade1b = 1 - ease(f, at(scene, 5, 0.0), 10);
  const four = ease(f, wf(scene, 3, 'four'), 12);
  const cut = ease(f, wf(scene, 4, 'cuts'), 20);
  const half = ease(f, wf(scene, 4, 'half'), 14);
  const bFlash = bump(f, wf(scene, 5, 'corner'), 26);
  const cFlash = bump(f, wf(scene, 5, 'box'), 26);
  // the outline of DEF is away while the tiles are counted, back when it halves the corner boxes
  const outline = Math.max(1 - ease(f, at(scene, 1, 0), 10), ease(f, at(scene, 5, 0), 8));
  const tB = ease(f, wf(scene, 5, 'corner', 0, 26), 12), tC = ease(f, wf(scene, 5, 'box', 0, 26), 12);
  const twos = 1 - ease(f, wf(scene, 6, 'fifteen'), 8); // counts of small triangles go when the area comes
  const three = ease(f, wf(scene, 5, 'three', 0, 0, 1), 8);
  const defOn = ease(f, wf(scene, 5, 'leaves'), 12);
  const fin15 = ease(f, wf(scene, 6, 'fifteen'), 8);
  const fadeAll = 1 - ease(f, wf(scene, 7, 'when', 0, 60), 10);
  const fade1 = 1 - ease(f, at(scene, 3, 0.0), 10);
  const tri = (p: Pt[]) => `M ${p.map((q) => q.join(' ')).join(' L ')} Z`;
  const marks: Pt[] = [L(1, 0), L(2, 0), L(0, 1), L(0, 2), L(2, 1), L(1, 2)];
  return (
    <>
      <Stage>
        <Fig t={T_EX} q={0} shade={outline} fillOp={defOn} under={<>
          {TILES.map((tl, i) => <path key={`r${i}`} d={tri(tl.p)} fill={rowC[tl.row]} fillOpacity={0.28 * rowOn[tl.row] * fade1} />)}
          {TILES.map((tl, i) => <path key={`b${i}`} d={tri(tl.p)} fill={VIO} fillOpacity={tl.inBox ? 0.3 * four * (1 - half) : 0} />)}
          <path d={tri([PA, D, X, F])} fill="none" stroke={VIO} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - boxDraw} opacity={boxDraw * fade1b} />
          <Fill pts={[PA, D, F]} color={VIO} opacity={half} fo={0.3} />
          <Fill pts={[PB, E, D]} color={AMB} opacity={tB} fo={0.3} />
          <Fill pts={[PC, F, E]} color={BLU} opacity={tC} fo={0.3} />
          <path d={tri([PB, D, L(0, 1), E])} fill={AMB} fillOpacity={0.3 * bFlash} stroke={AMB} strokeWidth={7} strokeOpacity={bFlash} />
          <path d={tri([PC, F, L(2, 0), E])} fill={BLU} fillOpacity={0.3 * cFlash} stroke={BLU} strokeWidth={7} strokeOpacity={cFlash} />
        </>} over={<>
          {marks.map((m, i) => <circle key={i} cx={m[0]} cy={m[1]} r={11} fill={C.ink} opacity={mk} />)}
          {[1, 2].map((k) => <Seg key={`p${k}`} a={L(k, 0)} b={L(0, k)} color={C.ink} w={5} p={join(0)} />)}
          {[1, 2].map((k) => <Seg key={`q${k}`} a={L(k, 0)} b={L(k, 3 - k)} color={C.ink} w={5} p={join(1)} />)}
          {[1, 2].map((k) => <Seg key={`s${k}`} a={L(0, k)} b={L(3 - k, k)} color={C.ink} w={5} p={join(2)} />)}
          {TILES.map((tl, i) => <Lab key={`f${i}`} p={cen(...tl.p)} text="5" color={C.muted} size={48} opacity={fives} />)}
          <Seg a={PA} b={D} color={VIO} w={16} opacity={bump(f, wf(scene, 3, 'one part'), 40)} />
          <Seg a={F} b={PA} color={AMB} w={16} opacity={bump(f, wf(scene, 3, 'two'), 40)} />
          <Seg a={D} b={F} color={GRN} w={9} dashed p={cut} />
          <Lab p={L(1 / 3, 1 / 3)} text="2" opacity={ease(f, wf(scene, 4, 'two'), 8) * twos} />
          <Lab p={L(7 / 3, 1 / 3)} text="2" opacity={ease(f, wf(scene, 5, 'three corners'), 8) * twos} />
          <Lab p={L(1 / 3, 7 / 3)} text="2" opacity={ease(f, wf(scene, 5, 'three corners', 1), 8) * twos} />
          <circle cx={L(1, 1)[0]} cy={L(1, 1)[1]} r={50} fill={C.card} stroke={GRN} strokeWidth={6} opacity={three} />
          <Lab p={L(1, 1)} text="3" size={60} opacity={three * twos} />
          <Lab p={L(1, 1)} text="15" color={C.green} size={60} opacity={fin15} />
        </>} />
      </Stage>
      <div style={{ opacity: fadeAll }}>
        <div style={{ opacity: fade1 }}>
          <Say y={140} start={wf(scene, 1, 'nine')}>9 equal small triangles</Say>
          <Eq y={230} parts={[['1', wf(scene, 1, 'one')], ['+ 3', wf(scene, 1, 'three')], ['+ 5', wf(scene, 1, 'five')]]} />
        </div>
        <Eq y={330 - 190 * (1 - fade1)} parts={[['45', wf(scene, 2, 'forty five')], [T`\div 9`, wf(scene, 2, 'each')], ['= 5', wf(scene, 2, 'is five', 1)]]} lastColor={C.green} />
        <Eq y={260} parts={[[T`\text{box} =`, wf(scene, 3, 'box')], [T`4 \text{ small triangles}`, wf(scene, 3, 'four')]]} />
        <Eq y={350} parts={[['4', wf(scene, 4, 'half', 0, -10)], [T`\div 2`, wf(scene, 4, 'half')], ['= 2', wf(scene, 4, 'two')]]} />
        <Eq y={470} parts={[['3', wf(scene, 5, 'three')], [T`\times 2`, wf(scene, 5, 'take')], ['= 6', wf(scene, 5, 'six')]]} />
        <Eq y={560} parts={[['9', wf(scene, 5, 'nine')], ['- 6', wf(scene, 5, 'minus')], ['= 3', wf(scene, 5, 'three', 0, 0, 1)]]} />
        <Eq y={680} parts={[['3', wf(scene, 6, 'three')], [T`\times 5`, wf(scene, 6, 'five')], ['= 15', wf(scene, 6, 'fifteen')]]} lastColor={C.green} />
      </div>
      <Say y={330} start={wf(scene, 7, 'when', 0, 74)} size={56} color={VIO}>Best when the dots sit on evenly spaced marks</Say>
    </>
  );
};

const TrapRow: React.FC<{ y: number; label: string; start: number; strike: number; children: React.ReactNode }> = ({ y, label, start, strike, children }) => {
  const f = useCurrentFrame();
  const k = ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: PX, top: y, display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ position: 'relative', background: RED, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900, minWidth: 120, textAlign: 'center' }}>
        {label}
        <div style={{ position: 'absolute', left: -8, top: '50%', height: 7, width: `${k * 100 + 12}%`, background: C.ink, borderRadius: 4, transform: 'rotate(-8deg)', opacity: k > 0 ? 1 : 0 }} />
      </div>
      <div style={{ fontSize: 48, fontWeight: 800 }}>{children}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const K = corners(T_EX);
  const one = ease(f, wf(scene, 0, 'one corner'), 12);
  const two = ease(f, wf(scene, 0, 'two corners'), 12) * (1 - ease(f, at(scene, 2, 0), 10));
  const blink = bump(f, wf(scene, 1, 'third'), 30);
  const k0 = 1 - ease(f, at(scene, 2, 0), 10);
  const redL = ease(f, wf(scene, 2, 'one third'), 8) * (1 - ease(f, at(scene, 4, 0), 8));
  const gS = ease(f, wf(scene, 4, 'one third'), 8), gL = ease(f, wf(scene, 4, 'two thirds'), 8);
  const aTint = ease(f, at(scene, 2, 0.3), 10);
  return (
    <>
      <Stage>
        <Fig t={T_EX} q={1} under={<>
          <Fill pts={K.A} color={RED} opacity={one * k0} fo={0.3} />
          <Fill pts={K.B} color={RED} opacity={two} fo={0.3} />
          <Fill pts={K.C} color={RED} opacity={blink} fo={0.4} />
          <Fill pts={K.A} color={VIO} opacity={aTint} fo={0.25} />
        </>} over={<>
          <Lab p={sideAt(PA, PB, 1 / 6, 56)} text="1/3" color={RED} opacity={redL} />
          <Lab p={sideAt(PC, PA, 2 / 3, 56)} text="1/3" color={RED} opacity={redL} />
          <Lab p={sideAt(PA, PB, 1 / 6, 66)} text="1/3" color={C.green} opacity={gS} />
          <Lab p={sideAt(PC, PA, 2 / 3, 66)} text="2/3" color={C.green} opacity={gL} />
        </>} />
      </Stage>
      <TrapRow y={130} label="10" start={wf(scene, 0, 'ten')} strike={at(scene, 0, 0.93)}>one corner</TrapRow>
      <TrapRow y={215} label="20" start={wf(scene, 0, 'twenty')} strike={at(scene, 1, 0.05)}>two corners</TrapRow>
      <TrapRow y={300} label="25" start={wf(scene, 1, 'twenty five')} strike={at(scene, 2, 0.05)}><Tex tex="45 - 20 = 25" size={56} /></TrapRow>
      <TrapRow y={392} label="5" start={wf(scene, 2, 'five')} strike={at(scene, 4, 0.1)}>1/3 for both sides</TrapRow>
      <Eq y={485} parts={[[T`\dfrac{1}{3} \times 45 = 15`, wf(scene, 3, 'one third')]]} />
      <Eq y={655} parts={[[T`\dfrac{1}{3} \times 15 = 5`, wf(scene, 3, 'one third', 0, 0, 1)]]} />
    </>
  );
};

const VarCard: React.FC<{ a: number; b: number; c: number }> = ({ a, b, c }) => {
  const f = useCurrentFrame();
  return (
    <QBox top={120}>
      <div style={fadeUp(f, a)}>Triangle ABC has area 80.</div>
      <div style={{ whiteSpace: 'pre-line', ...fadeUp(f, b) }}>{CHAIN13}</div>
      <div style={fadeUp(f, c)}>Area of DEF?</div>
    </QBox>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dOp = ease(f, wf(scene, 1, 'dot'), 10);
  const chip = ease(f, wf(scene, 0, 'becomes'), 10);
  return (
    <>
      <Stage>
        <Fig t={V_OFF} dots={dOp} shade={ease(f, wf(scene, 1, 'what'), 14)} over={<>
          {[AB, BC, CA].map(([a, b], i) => <Lab key={i} p={sideLab(a, b, 0.5, 120, 26)} text="1 : 3" color={VIO} opacity={chip} />)}
        </>} />
        <Tag op={1} />
      </Stage>
      <VarCard a={wf(scene, 0, 'area')} b={wf(scene, 0, 'becomes')} c={wf(scene, 1, 'what')} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig t={V_OFF} />
      <Tag op={1} />
    </Stage>
    <VarCard a={0} b={0} c={0} />
    <CD scene={scene} x={1495} top={470} s={0.75} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = V_OFF + (V_EX - V_OFF) * ease(f, 4, 22);
  const K = corners(t);
  const fin = lineEnd(scene, 3);
  const end = wf(scene, 3, 'thirty five');
  const bc = ease(f, wf(scene, 1, 'each corner'), 12);
  const lab = (p: Pt[], c: number) => <Lab p={cen(...p)} text="15" color={C.ink} opacity={ease(f, c, 8)} />;
  return (
    <>
      <Stage>
        <Fig t={t} q={1 - ease(f, end, 8)} val="35" valOp={ease(f, end, 8)} under={<>
          <Fill pts={K.A} color={VIO} opacity={1} fo={0.3} stroke={5} />
          <Fill pts={K.B} color={AMB} opacity={bc} fo={0.3} stroke={5} />
          <Fill pts={K.C} color={BLU} opacity={bc} fo={0.3} stroke={5} />
        </>} over={<>
          <Lab p={sideAt(PA, PB, 1 / 8, 56)} text="1/4" color={VIO} opacity={ease(f, wf(scene, 0, 'one fourth'), 8)} />
          <Lab p={sideAt(PC, PA, 5 / 8, 56)} text="3/4" color={AMB} opacity={ease(f, wf(scene, 0, 'three fourths'), 8)} />
          {lab(K.A, wf(scene, 1, 'fifteen'))}
          {lab(K.B, wf(scene, 1, 'fifteen', 0, 0, 1))}
          {lab(K.C, wf(scene, 1, 'fifteen', 0, 0, 1))}
        </>} />
        <Tag op={1 - ease(f, 2, 10)} />
      </Stage>
      <Eq y={125} parts={[[T`\dfrac{1}{4}`, wf(scene, 1, 'one fourth')], [T`\times 80`, wf(scene, 1, 'eighty')], ['= 20', wf(scene, 1, 'twenty')]]} />
      <Eq y={295} parts={[[T`\dfrac{3}{4}`, wf(scene, 1, 'three fourths')], [T`\times 20`, wf(scene, 1, 'twenty', 0, 0, 1)], ['= 15', wf(scene, 1, 'fifteen')]]} />
      <Eq y={485} parts={[['3', wf(scene, 2, 'three')], [T`\times 15`, wf(scene, 2, 'corners')], ['= 45', wf(scene, 2, 'forty five')]]} />
      <Eq y={595} parts={[['80', wf(scene, 2, 'eighty')], ['- 45', wf(scene, 2, 'minus')], ['=', wf(scene, 2, 'is')], ['35', end]]} lastColor={C.green} />
      <Answer x={1730} y={560} value="35" chime={CHIME} start={fin} />
      <Confetti x={1730} y={560} start={fin} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const K = corners(T_EX);
  const { D, E, F } = dots(T_EX);
  const mid = cen(D, E, F);
  const go = wf(scene, 2, 'see');
  const out = fadeTo(f, go - 6, 0, 10);
  const lift = ease(f, wf(scene, 0, 'corners'), 18) * (1 - ease(f, wf(scene, 0, 'subtract', 0, -10), 18));
  const tint = ease(f, wf(scene, 0, 'corners'), 12);
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <Fig t={T_EX} q={1} under={<>
            {(['A', 'B', 'C'] as const).map((k) => {
              const c = cen(...K[k]);
              const v: Pt = [c[0] - mid[0], c[1] - mid[1]];
              const l = Math.hypot(v[0], v[1]);
              return <Fill key={k} pts={K[k]} color={KC[k]} opacity={tint} fo={0.3} stroke={5} dx={(v[0] / l) * 34 * lift} dy={(v[1] / l) * 34 * lift} />;
            })}
          </>} />
        </Stage>
        <Say y={150} start={wf(scene, 0, 'find')} size={56}>Corners first, then subtract</Say>
        <Eq y={400} parts={[[T`\dfrac{1}{3} \times \dfrac{2}{3}`, wf(scene, 1, 'multiply')], [T`\;\text{of } 45`, wf(scene, 1, 'whole', 0, -30)]]} />
      </div>
      <SignOff start={go} text="See you next time!" />
      <Confetti x={960} y={380} start={go + 6} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the off-scale figure with a shaded DEF and "?", no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['One Dot', <>per <span style={{ color: C.red }}>Side</span></>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <g transform="translate(-29 -22) scale(0.62)">
        <Fig t={T_OFF} />
      </g>
      <text x={340} y={575} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={64} textAnchor="middle">area 45</text>
    </svg>
  </ThumbFrame>
);
