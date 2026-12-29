import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-lopsided-star-missing-tip';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const INK = C.ink;
type Pt = [number, number];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
// ---------- the star (bank figure, y down, scale 3.2) ----------
const SC = 3.2;
const P = (x: number, y: number): Pt => [150 + (x - 34) * SC, 190 + (y - 34) * SC];
const TT = P(131.1, 34.0);
const BL = P(50.3, 223.4);
const RR = P(223.0, 109.3);
const LL = P(34.0, 107.4);
const BR = P(200.9, 226.0);
const meet = (a: Pt, b: Pt, c: Pt, d: Pt): Pt => {
  const r: Pt = [b[0] - a[0], b[1] - a[1]], s: Pt = [d[0] - c[0], d[1] - c[1]];
  const k = r[0] * s[1] - r[1] * s[0];
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / k;
  return [a[0] + t * r[0], a[1] + t * r[1]];
};
const U = meet(LL, RR, TT, BR); // upper corner of the small triangle at x
const V = meet(BL, RR, TT, BR); // lower corner
const K = meet(BL, RR, LL, BR); // knot of the bow tie
// tip order: 0 T, 1 BL, 2 R (the x tip), 3 L, 4 BR
const MAIN: Pt[] = [TT, BL, RR, LL, BR];
const NB: [number, number][] = [[1, 4], [0, 2], [1, 3], [2, 4], [3, 0]];
const LAB: Pt[] = [[TT[0] + 76, TT[1] - 14], [BL[0] - 80, BL[1] + 8], [RR[0] + 70, RR[1] + 4], [LL[0] - 66, LL[1] + 2], [BR[0] + 80, BR[1] + 8]];
const TIPTXT = ['30°', '40°', 'x°', '35°', '35°'];
const TIPCOL = [INK, INK, RED, INK, INK];

const vis = (f: number, s: number, e = INF) => ease(f, s, 8) * (1 - ease(f, e - 7, 7));
const dirAng = (a: Pt, b: Pt) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const wedgePath = (v: Pt, a1: number, a2: number, r: number) => {
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const p1: Pt = [v[0] + r * Math.cos(a1), v[1] + r * Math.sin(a1)];
  const p2: Pt = [v[0] + r * Math.cos(a2), v[1] + r * Math.sin(a2)];
  return `M ${v[0]} ${v[1]} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]} Z`;
};
const pts = (a: Pt[]) => a.map((p) => p.join(',')).join(' ');

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);
/** The five straight segments, drawn one after the other when `draw` runs 0 → 5. */
const StarLines: React.FC<{ P5?: Pt[]; draw?: number; w?: number; o?: number; color?: string }> = ({ P5 = MAIN, draw = 5, w = 8, o = 1, color = INK }) => {
  const path = [0, 1, 2, 3, 4, 0].map((i) => P5[i]);
  return (
    <g opacity={o}>
      {[0, 1, 2, 3, 4].map((k) => {
        const p = Math.max(0, Math.min(1, draw - k));
        if (p <= 0) return null;
        const a = path[k], b = path[k + 1];
        return <line key={k} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" />;
      })}
    </g>
  );
};
const Poly: React.FC<{ p: Pt[]; s: number; e?: number; fill: string; stroke?: string; dash?: string; w?: number }> = ({ p, s, e = INF, fill, stroke = 'none', dash, w = 6 }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o <= 0) return null;
  return <polygon points={pts(p)} fill={fill} stroke={stroke} strokeWidth={w} strokeDasharray={dash} strokeLinejoin="round" opacity={o} />;
};
const Ln: React.FC<{ a: Pt; b: Pt; s: number; e?: number; color: string; w?: number; dash?: string }> = ({ a, b, s, e = INF, color, w = 8, dash }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o <= 0) return null;
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * ease(f, s, 12)} y2={a[1] + (b[1] - a[1]) * ease(f, s, 12)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};
const Dt: React.FC<{ p: Pt; s: number; e?: number; color?: string; r?: number; ring?: boolean }> = ({ p, s, e = INF, color = INK, r = 13, ring }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o <= 0) return null;
  return ring ? <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.2, pop(f, s))} fill="#fff" stroke={color} strokeWidth={6} strokeDasharray="5 5" opacity={o} /> : <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.2, pop(f, s))} fill={color} opacity={o} />;
};
const Wg: React.FC<{ P5?: Pt[]; i: number; s: number; e?: number; color?: string; r?: number; o?: number }> = ({ P5 = MAIN, i, s, e = INF, color = GRN, r = 64, o = 0.5 }) => {
  const f = useCurrentFrame();
  const a = vis(f, s, e) * o;
  if (a <= 0) return null;
  const v = P5[i];
  return <path d={wedgePath(v, dirAng(v, P5[NB[i][0]]), dirAng(v, P5[NB[i][1]]), r)} fill={color} fillOpacity={a} stroke={color} strokeWidth={4} strokeOpacity={Math.min(1, a * 2)} strokeLinejoin="round" />;
};
const Tg: React.FC<{ p: Pt; text: string; s: number; e?: number; color?: string; size?: number }> = ({ p, text, s, e = INF, color = INK, size = 56 }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o <= 0) return null;
  return (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round" transform={`translate(0 ${(1 - ease(f, s, 10)) * 8})`}>{text}</text>
  );
};
/** The five tip labels of the bank figure, each showing at its own frame (`hide[i]`: frame it leaves; `swap`: x° → value from a frame). */
const Tips: React.FC<{ st: number[]; hide?: Record<number, number>; xText?: [string, number] }> = ({ st, hide = {}, xText }) => {
  const f = useCurrentFrame();
  return (
    <>
      {MAIN.map((_, i) => {
        const swapped = i === 2 && xText && f >= xText[1];
        return <Tg key={i} p={LAB[i]} text={swapped ? xText![0] : TIPTXT[i]} s={st[i]} e={hide[i] ?? INF} color={swapped ? OK : TIPCOL[i]} />;
      })}
    </>
  );
};

// ---------- building blocks ----------
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 62, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 220 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.42, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

// ---------- the question ----------
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['36°', '40°', '50°', '220°', '400°'];
const ChoiceRow: React.FC<{ x: number; y: number; w: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, w, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16, ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x, y, w, sz = 50, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, start, 8) }}>
      The {mk(m1, 'five-pointed star')} shown is made of {mk(m2, 'five straight segments')}. The figure is {mk(m3, 'not drawn to scale')}. What is <Tex tex="x" size={sz} />?
    </div>
  );
};

/** The main star with the wedge colours and labels a scene asks for. */
const Fig: React.FC<{ children?: React.ReactNode; labels?: number[]; o?: number; hide?: Record<number, number>; xText?: [string, number] }> = ({ children, labels, o = 1, hide, xText }) => (
  <Svg>
    <g opacity={o}>
      <StarLines />
      {children}
      {MAIN.map((p, i) => <Dt key={i} p={p} s={-9} r={11} />)}
    </g>
    <Tips st={labels ?? [-9, -9, -9, -9, -9]} hide={hide} xText={xText} />
  </Svg>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = Math.max(0, Math.min(5, ((f - 4) / Math.max(1, scene.lines[0].frames - 70)) * 5));
  const tM = wf(scene, 0, 'mystery');
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - tM) / 40)));
  return (
    <>
      <Svg>
        <StarLines draw={draw} />
        {draw >= 5 && <circle cx={RR[0]} cy={RR[1]} r={22 + 26 * pulse} fill="none" stroke={RED} strokeWidth={7} opacity={ease(f, tM, 8)} />}
        {draw >= 5 && <Wg i={2} s={tM} color={RED} r={70} o={0.45} />}
        <Tg p={[RR[0] + 70, RR[1] + 4]} text="?" s={tM} color={RED} size={90} />
      </Svg>
      <Label x={1330} y={430} start={tM} size={100} weight={900} color={VIO} center>one mystery tip</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const t1 = 40; // before line 1, so card and choices are up by frame 240 of the video
  const lab = sq(scene, 2, 'thirty thirty forty thirty x');
  const tNot = wf(scene, 3, 'scale');
  const pulses = [wf(scene, 4, 'thirty six'), wf(scene, 4, 'forty'), wf(scene, 4, 'fifty'), wf(scene, 4, 'two hundred twenty'), wf(scene, 4, 'four hundred')];
  return (
    <>
      <Fig labels={[lab[0], lab[2], lab[4], lab[1], lab[3]]} />
      <QCard x={930} y={150} w={950} sz={50} start={t1} m1={wf(scene, 1, 'pointed')} m2={wf(scene, 1, 'segments')} m3={tNot} />
      <ChoiceRow x={930} y={500} w={950} start={t1} pulses={pulses} />
      <Chip x={215} y={240} start={tNot} color={RED} soft size={50} center>not to scale</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const tP = wf(scene, 0, 'protractor');
  const tTot = wf(scene, 1, 'add');
  const cx = 1400, cy = 826, r = 130;
  const wedgeStart = wf(scene, 1, 'tips');
  return (
    <>
      <Fig>
        {[0, 1, 2, 3, 4].map((i) => <Wg key={i} i={i} s={wedgeStart + i * 5} color={i === 2 ? RED : GRN} r={60} o={0.5} />)}
      </Fig>
      <QCard x={930} y={120} w={950} sz={48} start={-9} />
      <ChoiceRow x={930} y={470} w={950} start={-9} />
      <Win from={tP - 4} to={L2}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy} Z`} fill="rgba(60,131,246,0.15)" stroke={C.blue} strokeWidth={6} />
          {Array.from({ length: 19 }, (_, k) => {
            const a = Math.PI - (k * Math.PI) / 18;
            return <line key={k} x1={cx + (r - 22) * Math.cos(a)} y1={cy - (r - 22) * Math.sin(a)} x2={cx + r * Math.cos(a)} y2={cy - r * Math.sin(a)} stroke={C.blue} strokeWidth={4} />;
          })}
          <line x1={cx - 110} y1={cy - 118} x2={cx + 110} y2={cy - 20} stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={ease(f, wf(scene, 0, 'help'), 8)} />
          <line x1={cx + 110} y1={cy - 118} x2={cx - 110} y2={cy - 20} stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={ease(f, wf(scene, 0, 'help'), 8)} />
        </svg>
      </Win>
      <Win from={L2} to={INF}>
        <EqSplit x={960} y={720} parts={[[T`\text{total of the 5 tips} =`, tTot], [T`?`, wf(scene, 1, 'up')]]} size={62} />
      </Win>
    </>
  );
};

/** The shared countdown, a little smaller so it clears the card above and the caption below. */
const Clock: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.9)', transformOrigin: '1650px 610px' }}>
    <Countdown scene={scene} seconds={5} x={1650} y={610} tick={TICK} />
  </div>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig />
    <QCard x={900} y={110} w={960} sz={48} start={-9} />
    <ChoiceRow x={900} y={384} w={520} start={-9} />
    <Clock scene={scene} />
  </>
);

// ---------- solution 1: the outside angle ----------
const TA: Pt = [170, 790], TB: Pt = [820, 790], TC: Pt = [420, 300], TX: Pt = [1040, 790];
const polar = (c: Pt, a: number, r: number): Pt => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
const Tool: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tTri = wf(scene, 0, 'triangle');
  const tAng = wf(scene, 0, 'angles');
  const lab = [tAng, tAng + 14, tAng + 28];
  const t180 = wf(scene, 0, 'hundred');
  const tStretch = wf(scene, 1, 'stretch');
  const tOut = wf(scene, 1, 'outside');
  const t180b = wf(scene, 1, 'hundred');
  const tEq = wf(scene, 2, 'equals');
  const aA = dirAng(TA, TC), aB = dirAng(TB, TC);
  const bis = (v: Pt, a1: number, a2: number, r: number) => polar(v, (a1 + a2) / 2, r);
  const outArc = wedgePath(TB, aB, 0, 96);
  const eo = ease(f, tOut, 10);
  return (
    <>
      <Svg>
        <Poly p={[TA, TB, TC]} s={tTri} fill="rgba(12,194,129,0.10)" stroke={INK} w={8} />
        <path d={wedgePath(TA, 0, aA, 70)} fill={GRN} fillOpacity={0.5 * ease(f, lab[0], 8)} />
        <path d={wedgePath(TC, dirAng(TC, TA), dirAng(TC, TB), 70)} fill={VIO} fillOpacity={0.5 * ease(f, lab[1], 8)} />
        <path d={wedgePath(TB, dirAng(TB, TC), Math.PI, 70)} fill={INK} fillOpacity={0.3 * ease(f, lab[2], 8)} />
        <Ln a={TB} b={TX} s={tStretch} color={INK} w={8} dash="16 12" />
        <path d={outArc} fill={AMB} fillOpacity={0.5 * eo} stroke={AMB} strokeWidth={4} strokeOpacity={eo} />
        <Tg p={bis(TA, 0, aA, 118)} text="a" s={lab[0]} color={GRN} size={60} />
        <Tg p={bis(TC, dirAng(TC, TA), dirAng(TC, TB), 122)} text="b" s={lab[1]} color={VIO} size={60} />
        <Tg p={bis(TB, Math.PI, dirAng(TB, TC) + 2 * Math.PI, 118)} text="c" s={lab[2]} color={INK} size={60} />
        <Tg p={bis(TB, aB, 0, 150)} text="e" s={tOut} color={AMB} size={60} />
      </Svg>
      <EqSplit x={1150} y={230} parts={[[T`\textcolor{#0cc281}{a} + \textcolor{#7b61ff}{b} + c = 180^\circ`, t180]]} />
      <EqSplit x={1150} y={400} parts={[[T`c + \textcolor{#f59f0a}{e} = 180^\circ`, t180b]]} />
      <EqSplit x={1150} y={570} parts={[[T`\textcolor{#f59f0a}{e} = \textcolor{#0cc281}{a} + \textcolor{#7b61ff}{b}`, tEq]]} lastColor={INK} />
    </>
  );
};

// ---------- solution 1: the star ----------
const Star1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1), t3 = at(scene, 3), t5 = at(scene, 5);
  const w2 = sq(scene, 2, 'thirty five seventy');
  const w4 = sq(scene, 4, 'thirty forty seventy');
  const ans = wf(scene, 7, 'forty') + 4;
  const aU = dirAng(U, RR), aUV = dirAng(U, V), aV = dirAng(V, RR), aVU = dirAng(V, U);
  const eqY = [190, 290, 390, 490, 600];
  return (
    <>
      <Fig xText={['40°', ans]}>
        <Poly p={[RR, U, V]} s={wf(scene, 0, 'small')} fill="rgba(245,159,10,0.35)" stroke={AMB} w={6} />
        <Dt p={U} s={wf(scene, 0, 'corners')} ring color={AMB} r={16} />
        <Dt p={V} s={wf(scene, 0, 'corners', 0, 14)} ring color={AMB} r={16} />
        <Poly p={[LL, U, BR]} s={t1 + 20} e={t3} fill={`rgba(123,97,255,0.18)`} stroke={VIO} w={6} />
        <Wg i={3} s={t1 + 30} e={t3 + 30} color={VIO} r={56} o={0.6} />
        <Wg i={4} s={t1 + 30} e={t3 + 30} color={VIO} r={56} o={0.6} />
        <path d={wedgePath(U, aU, aUV, 64)} fill={VIO} fillOpacity={0.55 * ease(f, w2[2] - 20, 8)} />
        <Poly p={[TT, V, BL]} s={t3 + 10} e={t5} fill={`rgba(33,196,93,0.18)`} stroke={OK} w={6} />
        <Wg i={0} s={t3 + 20} e={t5} color={OK} r={60} o={0.6} />
        <Wg i={1} s={t3 + 20} e={t5} color={OK} r={60} o={0.6} />
        <path d={wedgePath(V, aV, aVU, 64)} fill={OK} fillOpacity={0.55 * ease(f, w4[2] - 20, 8)} />
        {f >= t5 && <path d={wedgePath(RR, dirAng(RR, U), dirAng(RR, V), 60)} fill={RED} fillOpacity={0.5 * ease(f, wf(scene, 5, 'x'), 8)} />}
      </Fig>
      <Svg>
        <Tg p={[U[0] + 66, U[1] - 54]} text="70°" s={w2[2]} color={VIO} size={52} />
        <Tg p={[V[0] + 122, V[1] - 12]} text="70°" s={w4[2]} color={OK} size={52} />
      </Svg>
      <Label x={960} y={190} start={wf(scene, 0, 'small')} end={t1 + 20} size={60} color={AMB}>one small triangle at x</Label>
      <Label x={960} y={190} start={t1 + 20} end={w2[0]} size={60} color={VIO}>a long triangle beside it</Label>
      <EqSplit x={960} y={eqY[0]} parts={[[T`35 + 35 =`, w2[0]], [T`70^\circ`, w2[2]]]} />
      <EqSplit x={960} y={eqY[1]} parts={[[T`30 + 40 =`, w4[0]], [T`70^\circ`, w4[2]]]} />
      <EqSplit x={960} y={eqY[2]} parts={[[T`70^\circ + 70^\circ + x^\circ`, wf(scene, 5, 'angles')], [T`= 180^\circ`, wf(scene, 6, 'hundred')]]} />
      <EqSplit x={960} y={eqY[3]} parts={[[T`70 + 70 =`, wf(scene, 5, 'plus')], [T`140`, wf(scene, 5, 'hundred')]]} />
      <EqSplit x={960} y={eqY[4]} parts={[[T`180 - 140 =`, wf(scene, 6, 'eighty')], [T`?`, wf(scene, 6, 'forty')]]} end={ans} />
      <EqSplit x={960} y={eqY[4]} parts={[[T`180 - 140 = 40^\circ`, ans]]} lastColor={OK} />
      <Chip x={960} y={730} start={wf(scene, 7, 'choice')} color={OK} size={64}>B · 40° ✓</Chip>
      <Confetti x={1650} y={720} start={ans} seed={5} />
      <Badge x={1650} y={720} value="40°" start={ans} />
      <Chime start={ans} />
    </>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const tPack = wf(scene, 0, 'packed');
  // grouped like the small triangle's corners: 35 + 35 (upper), 30 + 40 (lower), x
  const order = [3, 4, 0, 1, 2];
  const tx = [1010, 1170, 1330, 1490, 1650];
  const col = [OK, OK, RED, VIO, VIO]; // by tip
  return (
    <>
      <Fig>
        <Poly p={[RR, U, V]} s={-9} fill="rgba(245,159,10,0.35)" stroke={AMB} w={6} />
        <path d={wedgePath(U, dirAng(U, RR), dirAng(U, V), 64)} fill={VIO} fillOpacity={0.55} />
        <path d={wedgePath(V, dirAng(V, RR), dirAng(V, U), 64)} fill={OK} fillOpacity={0.55} />
        {MAIN.map((_, i) => <Wg key={i} i={i} s={-9} color={col[i]} r={56} o={0.55} />)}
      </Fig>
      <Svg>
        <Tg p={[U[0] + 66, U[1] - 54]} text="70°" s={-9} color={VIO} size={52} />
        <Tg p={[V[0] + 122, V[1] - 12]} text="70°" s={-9} color={OK} size={52} />
        {order.map((tip, k) => <Tg key={k} p={[tx[k], 420]} text={TIPTXT[tip]} s={tPack + k * 9} color={col[tip]} size={60} />)}
        {[0, 1, 2, 3].map((k) => <Tg key={k} p={[tx[k] + 80, 420]} text="+" s={tPack + (k + 1) * 9} color={C.muted} size={60} />)}
      </Svg>
      <EqSplit x={960} y={510} parts={[[T`= 180^\circ`, wf(scene, 0, 'up')]]} lastColor={OK} size={80} />
    </>
  );
};

// ---------- solution 2: the bow tie ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1), t4 = at(scene, 4), t6 = at(scene, 6);
  const tDash = wf(scene, 0, 'dashed');
  const aKl = dirAng(K, LL), aKr = dirAng(K, RR), aKb = dirAng(K, BL), aKc = dirAng(K, BR);
  const fly = ease(f, wf(scene, 3, 'move'), 26);
  const pairTo: Pt[] = [[368, 752], [520, 752]];
  const fl = (i: number, to: Pt): Pt => [LAB[i][0] + (to[0] - LAB[i][0]) * fly, LAB[i][1] + (to[1] - LAB[i][1]) * fly];
  return (
    <>
      <Fig hide={{ 2: wf(scene, 3, 'move'), 3: wf(scene, 3, 'move') }}>
        <Ln a={BL} b={BR} s={tDash} color={VIO} w={9} dash="18 14" />
        <Poly p={[K, BL, BR]} s={t1 + 20} e={t6} fill="rgba(123,97,255,0.16)" w={0} />
        <Poly p={[K, LL, RR]} s={t1 + 40} e={t6} fill="rgba(12,194,129,0.16)" w={0} />
        <Poly p={[TT, BL, BR]} s={t4 + 10} fill="rgba(245,159,10,0.16)" stroke={AMB} w={6} />
        <path d={wedgePath(K, aKb, aKc, 54)} fill={AMB} fillOpacity={0.6 * ease(f, wf(scene, 2, 'equal'), 8)} />
        <path d={wedgePath(K, aKl, aKr, 54)} fill={AMB} fillOpacity={0.6 * ease(f, wf(scene, 2, 'equal'), 8)} />
      </Fig>
      <Svg>
        <Tg p={fl(3, pairTo[0])} text="35°" s={wf(scene, 3, 'move')} size={56} color={INK} />
        <Tg p={fl(2, pairTo[1])} text="x°" s={wf(scene, 3, 'move')} size={56} color={RED} />
        <Tg p={[445, 752]} text="+" s={wf(scene, 3, 'dashed')} size={56} color={C.muted} />
      </Svg>
      <Label x={980} y={200} start={wf(scene, 1, 'bow')} size={64} weight={900} color={VIO}>a bow tie</Label>
      <Label x={980} y={300} start={wf(scene, 2, 'same')} size={56} color={AMB} w={880}>equal angles → same total</Label>
      <Label x={980} y={400} start={wf(scene, 3, 'move')} size={56} color={VIO} w={900}>the pair 35° + x° moves down</Label>
      <EqSplit x={980} y={520} parts={[[T`\text{all five tips} = 180^\circ`, wf(scene, 4, 'hundred')]]} />
      <EqSplit x={980} y={640} parts={[[T`180 - 140 =`, wf(scene, 5, 'hundred')], [T`40^\circ`, wf(scene, 5, 'forty', 0, 0, 1)]]} lastColor={OK} />
      <Chip x={980} y={780} start={t6 + 8} color={VIO} size={52}>whole total in one picture</Chip>
    </>
  );
};

// ---------- traps ----------
const Strk: React.FC<{ children: React.ReactNode; at: number }> = ({ children, at: a }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'inline-block', color: RED }}>
      {children}
      <span style={{ position: 'absolute', left: -6, top: '52%', width: `calc(${ease(f, a, 12) * 100}% + 12px)`, height: 9, borderRadius: 5, background: RED }} />
    </span>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const stk = (i: number, phrase: string, skip = 0, off = 0) => wf(scene, i, phrase, skip, off);
  const row = (i: number, letter: string, val: string) => <Chip x={960} y={160} start={L[i] + 4} end={L[i + 1] ?? INF} color={RED} size={60}>{letter} · {val}</Chip>;
  return (
    <>
      <Fig />
      {row(0, 'A', '36°')}
      <EqSplit x={960} y={290} parts={[[T`180 \div 5 = 36^\circ`, stk(0, 'split')]]} end={L[1]} />
      <Label x={960} y={410} start={stk(0, 'but')} end={L[1]} size={56} color={RED} w={880}>the tips aren't all equal</Label>
      {row(1, 'C', '50°')}
      <EqSplit x={960} y={290} parts={[[T`180 -{}`, stk(1, 'got')], [<Strk key="s" at={stk(1, 'ten')}><Tex tex="130" size={62} color={RED} /></Strk>, stk(1, 'thirty')], [T`= 50^\circ`, stk(1, 'thirty', 0, 10)]]} end={L[2]} />
      <Label x={960} y={420} start={stk(1, 'got')} end={L[2]} size={56} color={OK} w={880}>the four tips add up to 140</Label>
      {row(2, 'D', '220°')}
      <EqSplit x={960} y={290} parts={[[<Strk key="s" at={stk(2, 'like')}><Tex tex="360" size={62} color={RED} /></Strk>, stk(2, 'three')], [T`{}- 140 = 220^\circ`, stk(2, 'three', 0, 12)]]} end={L[3]} />
      <Label x={960} y={420} start={stk(2, 'like', 0, -8)} end={L[3]} size={56} color={RED} w={880}>360° fits a 4-sided shape</Label>
      {row(3, 'E', '400°')}
      <EqSplit x={960} y={290} parts={[[<Strk key="s" at={stk(3, 'total')}><Tex tex="540" size={62} color={RED} /></Strk>, stk(3, 'five')], [T`{}- 140 = 400^\circ`, stk(3, 'five', 0, 14)]]} end={L[4]} />
      <Label x={960} y={420} start={stk(3, 'total')} end={L[4]} size={56} color={RED} w={880}>540° fits a pentagon's corners</Label>
      <Win from={L[4]} to={INF}>
        <Chip x={960} y={170} start={L[4] + 2} color={RED} size={60}>D · 220° ✗</Chip>
        <Chip x={1380} y={170} start={L[4] + 8} color={RED} size={60}>E · 400° ✗</Chip>
        <EqSplit x={960} y={330} parts={[[T`\text{a tip} < 180^\circ`, wf(scene, 4, 'less')]]} />
        <Label x={960} y={470} start={wf(scene, 4, 'those')} size={56} color={RED} w={880}>these two can't fit</Label>
      </Win>
    </>
  );
};

// ---------- variant: a second lopsided star ----------
const starUnit = (t: number, bl: number, r: number, l: number, br: number): Pt[] => {
  let a = -Math.PI / 2;
  const Q: Record<string, Pt> = {};
  for (const [n, arc] of [['T', bl], ['R', l], ['BR', t], ['BL', r], ['L', br]] as [string, number][]) {
    Q[n] = [Math.cos(a), Math.sin(a)];
    a += (2 * arc * Math.PI) / 180;
  }
  return [Q.T, Q.BL, Q.R, Q.L, Q.BR];
};
const placeStar = (u: Pt[], cx = 430, cy = 480, rad = 270): Pt[] => u.map((p): Pt => [cx + rad * p[0], cy + rad * p[1]]);
const VS = placeStar(starUnit(25, 40, 45, 35, 35)); // drawn tips 25, 40, 45, 35, 35: not the real 20, 50, 60, 25, 25
const VC: Pt = [430, 480];
const vlab = (i: number): Pt => {
  const p = VS[i];
  const d = Math.hypot(p[0] - VC[0], p[1] - VC[1]);
  return [p[0] + ((p[0] - VC[0]) / d) * 75, p[1] + ((p[1] - VC[1]) / d) * 62];
};
const VTXT = ['20°', '50°', '60°', 'y°', 'y°'];
const VStar: React.FC<{ st: number[]; yText?: [string, number]; wedges?: boolean }> = ({ st, yText, wedges }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <StarLines P5={VS} />
      {wedges && [0, 1, 2, 3, 4].map((i) => <Wg key={i} P5={VS} i={i} s={-9} color={i >= 3 ? RED : GRN} r={52} o={0.5} />)}
      {VS.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={11} fill={INK} />)}
      {VS.map((_, i) => {
        const sw = i >= 3 && yText && f >= yText[1];
        return <Tg key={i} p={vlab(i)} text={sw ? yText![0] : VTXT[i]} s={st[i]} color={sw ? OK : i >= 3 ? RED : INK} />;
      })}
    </Svg>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = (s: number, t: string) => <span style={{ opacity: ease(f, s, 8) }}>{t}</span>;
  const w = sq(scene, 0, 'twenty fifty sixty');
  const tEq = wf(scene, 1, 'equal');
  return (
    <>
      <VStar st={[w[0], w[1], w[2], tEq, tEq]} />
      <div style={{ position: 'absolute', left: 930, top: 150, width: 950, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.35 }}>
        Another five-pointed star, not drawn to scale, has tips of {on(w[0], '20°,')} {on(w[1], '50°')} {on(w[2], 'and 60°.')} {on(at(scene, 1), 'Its other two tips are equal.')}
      </div>
      <EqSplit x={930} y={560} parts={[[T`\text{each equal tip} = \,?`, wf(scene, 1, 'big')]]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VStar st={[0, 0, 0, 0, 0]} />
    <div style={{ position: 'absolute', left: 900, top: 110, width: 960, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.35 }}>
      Tips 20°, 50°, 60° and two equal tips. Each equal tip = ? Not drawn to scale.
    </div>
    <Clock scene={scene} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ans = wf(scene, 2, 'twenty');
  const tHalf = wf(scene, 1, 'two');
  const bx = 960, bw = 600, by = 560;
  return (
    <>
      <VStar st={[-9, -9, -9, -9, -9]} yText={['25°', ans]} wedges />
      <EqSplit x={960} y={170} parts={[[T`\text{all 5 tips}`, wf(scene, 0, 'five')], [T`= 180^\circ`, wf(scene, 0, 'hundred')]]} size={58} />
      <EqSplit x={960} y={290} parts={[[T`20 + 50 + 60 =`, wf(scene, 0, 'three')], [T`130^\circ`, wf(scene, 0, 'thirty')]]} size={58} />
      <EqSplit x={960} y={410} parts={[[T`180 - 130 =`, wf(scene, 1, 'leaves')], [T`50^\circ`, wf(scene, 1, 'fifty')]]} size={58} />
      {f >= tHalf && (
        <div style={{ position: 'absolute', left: bx, top: by, width: bw, height: 90, display: 'flex', opacity: ease(f, tHalf, 8) }}>
          {[0, 1].map((i) => (
            <div key={i} style={{ width: bw / 2 * ease(f, tHalf + i * 4, 12), height: 90, boxSizing: 'border-box', background: f >= ans ? 'rgba(33,196,93,0.15)' : i ? 'rgba(239,67,67,0.2)' : 'rgba(239,67,67,0.35)', border: `5px solid ${f >= ans ? OK : RED}`, color: f >= ans ? OK : RED, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>{f >= ans ? '25°' : 'y°'}</div>
          ))}
        </div>
      )}
      <Confetti x={1700} y={700} start={ans} seed={9} />
      <Badge x={1700} y={700} value="25°" start={ans} size={200} />
      <Chime start={ans} />
    </>
  );
};

// ---------- recap: the star wobbles, the total stays ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const th = (f / 30) * 1.7;
  const d = [8 * Math.sin(th), 7 * Math.sin(th + 1.7), 6 * Math.sin(th + 3.1), 8 * Math.sin(th + 4.4), 7 * Math.sin(th + 5.6)];
  const m = d.reduce((a, b) => a + b, 0) / 5;
  const base = [30, 40, 40, 35, 35];
  const t = base.map((b, i) => b + d[i] - m);
  const S5 = placeStar(starUnit(t[0], t[1], t[2], t[3], t[4]));
  return (
    <>
      <Svg>
        <StarLines P5={S5} />
        {[0, 1, 2, 3, 4].map((i) => <Wg key={i} P5={S5} i={i} s={0} color={GRN} r={52} o={0.5} />)}
        {S5.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={11} fill={INK} />)}
      </Svg>
      <EqSplit x={960} y={330} parts={[[T`\text{the 5 tips} = 180^\circ`, wf(scene, 0, 'hundred')]]} size={80} lastColor={OK} />
      <Label x={960} y={480} start={wf(scene, 0, 'lopsided')} size={60} color={VIO} w={880}>even when it's lopsided</Label>
      <SignOff start={wf(scene, 1, 'measure')} text="Draw a star tonight and measure its tips. Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-tool': Tool,
  'sol1-star': Star1,
  'sol1-rule': Rule,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the bank star with its four known tips and a red x°. No dashed line, no total, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Solve This', <span key="s" style={{ color: VIO }}>Star</span>]}>
    <svg viewBox="0 110 920 760" style={{ width: '100%', height: '100%' }}>
      <StarLines w={11} />
      {MAIN.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={14} fill={INK} />)}
      {MAIN.map((_, i) => (
        <text key={i} x={i === 0 ? TT[0] : LAB[i][0]} y={i === 0 ? TT[1] - 68 : LAB[i][1]} fill={TIPCOL[i]} fontFamily={NUNITO} fontWeight={900} fontSize={i === 2 ? 84 : 72} textAnchor="middle" dominantBaseline="central">{TIPTXT[i]}</text>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
