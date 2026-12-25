import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Stage } from '../../lib/grid';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import SEGS from './segs.json';

export const SLUG = '2026-11-19-rectangle-three-triangles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const AMB = '#f5a524';
const RED = C.red;
const INK = C.ink;
const GREY = '#dddddd';
const col = (c: string, s: string) => T`\textcolor{${c}}{${s}}`;
const PX = 880; // right panel x

// ---------- timing from the WAVs (segs.json): voiced segments per line, phrase position by character share ----------
const SG = SEGS as unknown as Record<string, [number, number][]>;
const clean = (t: string) => t.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').toLowerCase();
/** Scene-relative frame where `phrase` starts being spoken in line i (estimate, slightly late on purpose). */
const wf = (s: Scene, i: number, phrase: string, off = 4) => {
  const t = clean(s.lines[i].text);
  const k = t.indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  const segs = SG[`${s.id}:${i}`];
  const V = segs.reduce((a, [x, y]) => a + (y - x), 0);
  let target = (k / t.length) * V;
  for (const [a, b] of segs) {
    if (target <= b - a) return s.lines[i].from + a + target + off;
    target -= b - a;
  }
  return s.lines[i].from + segs[segs.length - 1][1];
};
/** Start of the k-th voiced segment of line i (use after a <short pause>). */
const segStart = (s: Scene, i: number, k: number, off = 3) => s.lines[i].from + SG[`${s.id}:${i}`][k][0] + off;
/** Frame just after the last voiced sound of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const segs = SG[`${s.id}:${i}`];
  return s.lines[i].from + segs[segs.length - 1][1] + 2;
};

// ---------- geometry ----------
type Pt = [number, number];
type Geo = { A: Pt; B: Pt; C: Pt; D: Pt; E: Pt; F: Pt };
// Figure 1 (question figure, OFF-SCALE on purpose: BE/BC drawn 0.65, DF/DC drawn 0.55)
const G1: Geo = { A: [160, 563], B: [732, 563], C: [732, 220], D: [160, 220], E: [732, 340], F: [475, 220] };
// Variant figure (OFF-SCALE: drawn 0.60 and 0.65; true 4/9 and 1/2)
const GV: Geo = { ...G1, E: [732, 357], F: [532, 220] };
// Figure 2 (to scale): AB = 10, BC = h units, BE = 3, DF = df units, 57 px per unit
const g2 = (h: number, df: number): Geo => ({ A: [160, 600], B: [730, 600], C: [730, 600 - 57 * h], D: [160, 600 - 57 * h], E: [730, 429], F: [160 + 57 * df, 600 - 57 * h] });
const G6 = g2(6, 4);
const G4 = g2(4, 6);

const ps = (a: Pt[]) => a.map((p) => p.join(',')).join(' ');
type Part = 'abe' | 'adf' | 'ecf' | 'aef';
const triOf = (g: Geo, n: Part): Pt[] => (n === 'abe' ? [g.A, g.B, g.E] : n === 'adf' ? [g.A, g.D, g.F] : n === 'ecf' ? [g.E, g.C, g.F] : [g.A, g.E, g.F]);
const TINT: Record<Part, string> = { abe: 'rgba(12,194,129,0.30)', adf: 'rgba(123,97,255,0.30)', ecf: 'rgba(245,165,36,0.34)', aef: GREY };
const PCOL: Record<Part, string> = { abe: GRN, adf: VIO, ecf: AMB, aef: '#8a91a0' };
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const cen = (a: Pt[]): Pt => [a.reduce((s, p) => s + p[0], 0) / a.length, a.reduce((s, p) => s + p[1], 0) / a.length];

// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 62, color = INK, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A row built piece by piece: each part appears at its own frame. */
const Build: React.FC<{ x: number; y: number; parts: [string, number][]; end?: number; size?: number; gap?: number; color?: string }> = ({ x, y, parts, end = INF, size = 64, gap = 18, color = INK }) => {
  const f = useCurrentFrame();
  if (f >= end || f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([tex, st], i) => (
        <div key={i} style={{ opacity: ease(f, st, 8), transform: `translateY(${(1 - ease(f, st, 10)) * 14}px)` }}>
          <Tex tex={tex} size={size} color={color} />
        </div>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; rot?: number; pulse?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = INK, weight = 800, center = true, w, rot = 0, pulse, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bump = pulse === undefined ? 0 : Math.max(0, Math.sin(((f - pulse) / 26) * Math.PI)) * (f >= pulse && f < pulse + 26 ? 1 : 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg) scale(${1 + 0.28 * bump})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.25, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
/** Label centred on (x, y). */
const LC: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; pulse?: number; rot?: number; children: React.ReactNode }> = ({ y, size = 48, children, ...r }) => (
  <Label {...r} size={size} y={y - size * 0.63}>{children}</Label>
);

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size?: number; color?: string; border?: string; children: React.ReactNode }> = ({ x, y, w, start, end = INF, size = 48, color = INK, border, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '20px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.28, color, border: border ? `5px solid ${border}` : 'none', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, start), opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED, opacity: 1 - ease(f, end - 7, 7) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CheckMark: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; end?: number }> = ({ x, y, start, color = C.green, size = 70, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const CrossMark: React.FC<{ x: number; y: number; start: number; size?: number; end?: number }> = ({ x, y, start, size = 70, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

// ---------- the rectangle figure ----------
type TintSet = Partial<Record<Part, number>>;
const Fig: React.FC<{ g: Geo; draw?: number; tint?: TintSet; seg?: number; opacity?: number; outline?: string; dashed?: boolean; children?: React.ReactNode }> = ({ g, draw, tint = {}, seg, opacity = 1, outline = INK, children }) => {
  const f = useCurrentFrame();
  const p = draw === undefined ? 1 : ease(f, draw, 16);
  const ps2 = seg === undefined ? 0 : ease(f, seg, 14);
  const rect = `M${g.A.join(' ')} L${g.B.join(' ')} L${g.C.join(' ')} L${g.D.join(' ')} Z`;
  const sg = `M${g.A.join(' ')} L${g.E.join(' ')} L${g.F.join(' ')} Z`;
  return (
    <Stage>
      <g opacity={opacity}>
        <polygon points={ps([g.A, g.B, g.C, g.D])} fill="#fff" opacity={p} />
        {(['aef', 'abe', 'adf', 'ecf'] as Part[]).map((n) => {
          const st = tint[n];
          return st === undefined ? null : <polygon key={n} points={ps(triOf(g, n))} fill={TINT[n]} opacity={ease(f, st, 12)} />;
        })}
        {children}
        <path d={rect} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={outline} strokeWidth={5} strokeLinejoin="round" />
        {ps2 > 0 && <path d={sg} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ps2} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
      </g>
    </Stage>
  );
};

/** Vertex letters; `pulse` bumps one of them. */
const Verts: React.FC<{ g: Geo; start?: number; end?: number; size?: number; pulse?: Partial<Record<keyof Geo, number>>; only?: (keyof Geo)[] }> = ({ g, start = 0, end = INF, size = 48, pulse = {}, only }) => {
  const off: Record<keyof Geo, Pt> = { A: [-36, 38], B: [38, 38], C: [38, -32], D: [-36, -32], E: [44, 0], F: [0, -36] };
  return (
    <>
      {(Object.keys(off) as (keyof Geo)[]).filter((k) => !only || only.includes(k)).map((k) => (
        <LC key={k} x={g[k][0] + off[k][0]} y={g[k][1] + off[k][1]} start={start} end={end} size={size} weight={900} pulse={pulse[k]}>{k}</LC>
      ))}
    </>
  );
};

/** Label positions of the area numbers (figure 1 and the variant). */
const NUM1: Record<Part, Pt> = { abe: [545, 490], ecf: [650, 262], adf: [262, 336], aef: [455, 376] };
const NUMV: Record<Part, Pt> = { abe: [545, 494], ecf: [665, 266], adf: [280, 334], aef: [475, 380] };
const NUM6: Record<Part, Pt> = { abe: [540, 545], ecf: [616, 315], adf: [236, 372], aef: [426, 429] };
const NUM4: Record<Part, Pt> = { abe: [540, 545], ecf: [640, 395], adf: [232, 440], aef: [426, 429] };

const NumLabel: React.FC<{ at: Pt; start: number; end?: number; pulse?: number; color?: string; size?: number; children: React.ReactNode }> = ({ at: p, start, end, pulse, color = INK, size = 52, children }) => (
  <LC x={p[0]} y={p[1]} start={start} end={end} size={size} weight={900} color={color} pulse={pulse}>{children}</LC>
);

// ---------- question card (right panel) ----------
const CHOICES = ['18', '21', '24', '27', '36'];
const QCard: React.FC<{ x: number; y: number; w: number; fs: number; start: number; m1?: number; m2?: number; m3?: number; pc?: number[]; chips?: boolean }> = ({ x, y, w, fs, start, m1 = INF, m2 = INF, m3 = INF, pc = [], chips = true }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0.01) return null;
  const mk = (p: number) => ({ background: `linear-gradient(${GRN}33, ${GRN}33)`, backgroundSize: `${ease(f, p, 16) * 100}% 100%`, backgroundRepeat: 'no-repeat' as const, borderRadius: 8, padding: '0 4px' });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '22px 30px 26px', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      <div style={{ display: 'inline-block', background: C.violet, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: fs * 0.8, fontWeight: 800, marginBottom: 12 }}>AMC 8-style</div>
      <div style={{ fontSize: fs, fontWeight: 700, lineHeight: 1.34 }}>
        Points <b>E</b> and <b>F</b> are on <span style={mk(m1)}>sides <b>BC</b> and <b>DC</b></span> of rectangle <b>ABCD</b>.{' '}
        Triangles <b>ABE</b>, <b>ECF</b> and <b>ADF</b> have <span style={mk(m2)}>areas 15, 9 and 12</span>.{' '}
        <span style={mk(m3)}>What is the area of triangle <b>AEF</b>?</span>
      </div>
      {chips && (
        <div style={{ display: 'flex', gap: 14, marginTop: 20 }}>
          {CHOICES.map((c, i) => {
            const b = pc[i] === undefined ? 0 : Math.max(0, Math.sin(((f - pc[i]) / 22) * Math.PI)) * (f >= pc[i] && f < pc[i] + 22 ? 1 : 0);
            return (
              <div key={i} style={{ background: C.bg, borderRadius: 16, padding: '8px 20px', fontSize: fs * 1.08, fontWeight: 800, transform: `scale(${1 + 0.16 * b})`, boxShadow: b > 0 ? `0 0 0 4px ${GRN}` : 'none' }}>
                <span style={{ color: C.muted, fontSize: fs * 0.78, marginRight: 8 }}>{'ABCDE'[i]}</span>
                {c}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ---------- Intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const t15 = wf(scene, 0, 'fifteen', 0);
  const t12 = wf(scene, 0, 'plus twelve', 2);
  const t9 = wf(scene, 0, 'plus nine', 2);
  const t36 = wf(scene, 0, 'is thirty-six', 2);
  const tSh = wf(scene, 0, 'the shaded', 0);
  const tNot = wf(scene, 0, 'is not', 0);
  const tQ = 206;
  return (
    <>
      <Fig g={G1} draw={0} tint={{ aef: tSh }} />
      <Verts g={G1} start={6} />
      <NumLabel at={NUM1.abe} start={8} pulse={t15} color={GRN}>15</NumLabel>
      <NumLabel at={NUM1.adf} start={10} pulse={t12} color={VIO}>12</NumLabel>
      <NumLabel at={NUM1.ecf} start={12} pulse={t9} color="#d98b0a">9</NumLabel>
      <NumLabel at={NUM1.aef} start={tSh} pulse={tNot} color="#8a91a0">?</NumLabel>
      <Build x={PX + 20} y={330} size={100} end={tQ} parts={[[col(GRN, '15'), t15], [T`+ ` + col(VIO, '12'), t12], [T`+ ` + col(AMB, '9'), t9], [T`= ` + col(RED, '36'), t36]]} />
      <CrossMark x={PX + 700} y={470} start={tNot} end={tQ} size={90} />
      <QCard x={PX - 40} y={150} w={1040} fs={41} start={tQ} />
    </>
  );
};

// ---------- Question ----------
const Question: SceneComponent = ({ scene }) => {
  const tE = wf(scene, 0, 'points e', 0);
  const tF = wf(scene, 0, 'and f');
  const tSides = wf(scene, 0, 'sit on sides');
  const tAbe = wf(scene, 1, 'a b e', 0);
  const tEcf = wf(scene, 1, 'e c f', 0);
  const tAdf = wf(scene, 1, 'a d f', 0);
  const tAr = wf(scene, 1, 'have areas');
  const tQ = wf(scene, 2, 'area of the middle');
  const ch = ['eighteen', 'twenty-one', 'twenty-four', 'twenty-seven', 'thirty-six'].map((w) => wf(scene, 3, w, 0));
  return (
    <>
      <Fig g={G1} tint={{ abe: tAbe + 6, ecf: tEcf + 6, adf: tAdf + 6, aef: tQ - 6 }} />
      <Verts g={G1} pulse={{ E: tE, F: tF }} />
      <NumLabel at={NUM1.abe} start={-1} pulse={tAbe} color={GRN}>15</NumLabel>
      <NumLabel at={NUM1.adf} start={-1} pulse={tAdf} color={VIO}>12</NumLabel>
      <NumLabel at={NUM1.ecf} start={-1} pulse={tEcf} color="#d98b0a">9</NumLabel>
      <NumLabel at={NUM1.aef} start={-1} pulse={tQ} color="#8a91a0">?</NumLabel>
      <QCard x={PX - 40} y={150} w={1040} fs={41} start={-100} m1={tSides} m2={tAr} m3={tQ} pc={ch} />
    </>
  );
};

// ---------- Asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const t3 = wf(scene, 0, 'three corner', 0);
  const tWant = wf(scene, 0, 'we want');
  const tNo = wf(scene, 1, 'no side lengths', 0);
  return (
    <>
      <Fig g={G1} tint={{ abe: t3 + 4, ecf: t3 + 10, adf: t3 + 16, aef: tWant }} />
      <Verts g={G1} />
      <NumLabel at={NUM1.abe} start={-1} color={GRN}>15</NumLabel>
      <NumLabel at={NUM1.adf} start={-1} color={VIO}>12</NumLabel>
      <NumLabel at={NUM1.ecf} start={-1} color="#d98b0a">9</NumLabel>
      <NumLabel at={NUM1.aef} start={-1} pulse={tWant} color="#8a91a0">?</NumLabel>
      <Chip x={PX + 60} y={250} start={tWant} color={VIO} size={64} soft>AEF = ?</Chip>
      <Card x={PX + 60} y={420} w={800} start={tNo} size={54} border={RED}>
        <span style={{ color: RED }}>no side lengths</span>, only areas
      </Card>
      {/* grey question marks on the four sides */}
      <LC x={446} y={634} start={tNo + 4} color="#8a91a0" size={56} weight={900} pulse={tNo + 4}>?</LC>
      <LC x={782} y={470} start={tNo + 10} color="#8a91a0" size={56} weight={900} pulse={tNo + 10}>?</LC>
      <LC x={110} y={392} start={tNo + 16} color="#8a91a0" size={56} weight={900} pulse={tNo + 16}>?</LC>
      <LC x={526} y={178} start={tNo + 22} color="#8a91a0" size={56} weight={900} pulse={tNo + 22}>?</LC>
    </>
  );
};

// ---------- Pause cards ----------
const SmallCount: React.FC<{ scene: Scene; x: number; y: number; scale?: number }> = ({ scene, x, y, scale = 0.72 }) => (
  <div style={{ position: 'absolute', inset: 0, transform: `scale(${scale})`, transformOrigin: `${x}px ${y - 260}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig g={G1} tint={{ abe: -1, ecf: -1, adf: -1, aef: -1 }} />
    <Verts g={G1} />
    <NumLabel at={NUM1.abe} start={-1} color={GRN}>15</NumLabel>
    <NumLabel at={NUM1.adf} start={-1} color={VIO}>12</NumLabel>
    <NumLabel at={NUM1.ecf} start={-1} color="#d98b0a">9</NumLabel>
    <NumLabel at={NUM1.aef} start={-1} color="#8a91a0">?</NumLabel>
    <QCard x={PX + 20} y={130} w={1000} fs={34} start={-100} />
    <SmallCount scene={scene} x={1400} y={740} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={GV} tint={{ abe: -1, ecf: -1, adf: -1, aef: -1 }} />
    <Verts g={GV} />
    <NumLabel at={NUMV.abe} start={-1} color={GRN}>8</NumLabel>
    <NumLabel at={NUMV.adf} start={-1} color={VIO}>9</NumLabel>
    <NumLabel at={NUMV.ecf} start={-1} color="#d98b0a">5</NumLabel>
    <NumLabel at={NUMV.aef} start={-1} color="#8a91a0">?</NumLabel>
    <Card x={PX + 60} y={150} w={860} start={-100} size={56} border={VIO}>
      Area of triangle <b>AEF</b>?
    </Card>
    <SmallCount scene={scene} x={1400} y={600} scale={0.8} />
  </>
);

// ---------- Solution 1 ----------
/** The mini copy of figure 1 that gets stretched: width 460·k, height 276/k, centred on x = 960, bottom y = 660. */
const MINI = { cx: 900, bottom: 700, W0: 520, H0: 312 };
const mp = (k: number, p: Pt): Pt => {
  const W = MINI.W0 * k, H = MINI.H0 / k;
  return [MINI.cx - W / 2 + ((p[0] - 160) / 572) * W, MINI.bottom - ((563 - p[1]) / 343) * H];
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const tWide = wf(scene, 0, 'twice as wide', 0);
  const tTall = wf(scene, 0, 'half as tall', 0);
  const tFlat = wf(scene, 1, 'flat leg', 0);
  const tUp = wf(scene, 1, 'upright leg', 0);
  const tDbl = wf(scene, 1, 'doubles', 0);
  const tHal = wf(scene, 1, 'halves', 0);
  const tCorner = wf(scene, 2, 'each corner keeps', 0);
  const tRect = wf(scene, 2, 'the rectangle does too', 0);
  const tMid = wf(scene, 2, 'the middle one', 0);
  const tAB = wf(scene, 3, 'a b,', 0);
  const tTen = wf(scene, 3, 'is ten', 0);
  const tTimes = wf(scene, 4, 'ten times', 0);
  const tOver = wf(scene, 4, 'over two', 0);
  const tFif = wf(scene, 4, 'is fifteen', 0);
  const tBE = wf(scene, 4, 'so b e is three', 0);
  const k = 1 + ease(f, tWide, tTall - tWide + 28);
  const L3 = L(3);
  const mini = 1 - ease(f, L3 - 4, 10);
  const q = (p: Pt) => mp(k, p);
  const poly = (n: Part) => ps(triOf(G1, n).map(q));
  const [a, b, c, d, e, ff] = [q(G1.A), q(G1.B), q(G1.C), q(G1.D), q(G1.E), q(G1.F)];
  const hiAbe = ease(f, tFlat, 10) * (1 - ease(f, L(2), 10));
  const nm = (n: Part): Pt => q(NUM1[n]);
  return (
    <>
      {/* mini copy, stretched */}
      <Stage>
        <g opacity={mini}>
          <polygon points={ps([a, b, c, d])} fill="#fff" />
          <polygon points={poly('aef')} fill={GREY} />
          <polygon points={poly('abe')} fill={TINT.abe} />
          <polygon points={poly('adf')} fill={TINT.adf} />
          <polygon points={poly('ecf')} fill={TINT.ecf} />
          {hiAbe > 0 && <polygon points={poly('abe')} fill="none" stroke={GRN} strokeWidth={8} opacity={hiAbe} strokeLinejoin="round" />}
          <polygon points={ps([a, b, c, d])} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <polygon points={ps([a, e, ff])} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </g>
      </Stage>
      <div style={{ opacity: mini }}>
        <NumLabel at={nm('abe')} start={-1} color={GRN} size={50}>15</NumLabel>
        <NumLabel at={nm('adf')} start={-1} color={VIO} size={50}>12</NumLabel>
        <NumLabel at={nm('ecf')} start={-1} color="#d98b0a" size={50}>9</NumLabel>
        <NumLabel at={nm('aef')} start={-1} color="#8a91a0" size={50}>?</NumLabel>
        <Label x={MINI.cx} y={MINI.bottom + 14} start={tWide} end={L(1)} size={54} color={VIO} weight={900}>× 2 wide</Label>
        <Label x={MINI.cx + 540} y={MINI.bottom - 120} start={tTall} end={L(1)} size={54} color={VIO} weight={900} center={false}>÷ 2 tall</Label>
        {/* L1: legs */}
        <Label x={MINI.cx} y={MINI.bottom + 14} start={tFlat} end={L(2)} size={52} color={GRN} weight={900}>
          flat leg{' '}<span style={{ opacity: ease(f, tDbl, 8) }}>× 2</span>
        </Label>
        <Label x={MINI.cx + 540} y={MINI.bottom - 85} start={tUp} end={L(2)} size={52} color={GRN} weight={900} center={false}>
          upright leg{' '}<span style={{ opacity: ease(f, tHal, 8) }}>÷ 2</span>
        </Label>
        {/* L2: same areas */}
        <Chip x={MINI.cx} y={400} start={tCorner} end={L3} color={GRN} size={56} center>same area</Chip>
        <CheckMark x={nm('abe')[0] + 40} y={nm('abe')[1] - 22} start={tCorner + 4} size={44} end={L3} />
        <CheckMark x={nm('adf')[0] + 42} y={nm('adf')[1] - 22} start={tCorner + 12} size={44} end={L3} />
        <CheckMark x={nm('ecf')[0] + 30} y={nm('ecf')[1] - 22} start={tCorner + 20} size={44} end={L3} />
        <CheckMark x={q(G1.A)[0] - 60} y={q(G1.D)[1] - 50} start={tRect} size={50} end={L3} />
        <CheckMark x={nm('aef')[0] + 30} y={nm('aef')[1] - 22} start={tMid} size={44} end={L3} />
      </div>
      {/* L3-L4: the to-scale rectangle, width only, then BE */}
      <Stage>
        <g opacity={ease(f, L3 - 2, 12)}>
          <polygon points={ps([G6.A, G6.B, [G6.B[0], G6.B[1] - 300], [G6.A[0], G6.A[1] - 300]])} fill="#fff" opacity={0.0} />
          <line x1={G6.A[0]} y1={G6.A[1]} x2={G6.A[0]} y2={G6.A[1] - 300} stroke="#b9c0cf" strokeWidth={4} strokeDasharray="12 12" />
          <line x1={G6.B[0]} y1={G6.B[1]} x2={G6.B[0]} y2={G6.B[1] - 300} stroke="#b9c0cf" strokeWidth={4} strokeDasharray="12 12" />
          {f >= tTimes - 24 && <polygon points={ps(triOf(G6, 'abe'))} fill={TINT.abe} opacity={ease(f, tTimes - 24, 12)} />}
          <line x1={G6.A[0]} y1={G6.A[1]} x2={G6.B[0]} y2={G6.B[1]} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          {f >= tTimes - 24 && <line x1={G6.A[0]} y1={G6.A[1]} x2={G6.E[0]} y2={G6.E[1]} stroke={INK} strokeWidth={5} opacity={ease(f, tTimes - 24, 12)} />}
          {f >= tBE - 20 && <line x1={G6.B[0]} y1={G6.B[1]} x2={G6.E[0]} y2={G6.E[1]} stroke={GRN} strokeWidth={9} strokeLinecap="round" opacity={ease(f, tBE - 20, 10)} />}
        </g>
      </Stage>
      <Label x={445} y={640} start={tTen} size={56} weight={900} end={INF}>10</Label>
      <Label x={G6.A[0] - 60} y={G6.A[1] + 14} start={L3 + 4} size={50} weight={900} end={INF}>A</Label>
      <Label x={G6.B[0] + 40} y={G6.B[1] + 14} start={L3 + 4} size={50} weight={900} end={INF}>B</Label>
      <Label x={G6.E[0] + 46} y={G6.E[1] - 32} start={tBE - 14} size={50} weight={900}>E</Label>
      <Label x={G6.B[0] + 60} y={G6.B[1] - 100} start={tBE} size={56} weight={900} color={GRN}>3</Label>
      <NumLabel at={[540, 545]} start={tFif} color={GRN}>15</NumLabel>
      <Eq x={PX + 40} y={250} start={tTimes} tex={T`\dfrac{10 \times BE}{2} = 15`} size={76} />
      <Eq x={PX + 40} y={490} start={tBE} tex={T`BE = ${col(GRN, '3')}`} size={84} />
      <div style={{ opacity: 0 }}>{tAB + tOver}</div>
    </>
  );
};

// ---------- Figure 2 pieces (shared by the guess, the answer and solution 2) ----------
const Fig2Verts: React.FC<{ g: Geo; start: number; end?: number }> = ({ g, start, end }) => (
  <>
    <LC x={g.A[0] - 38} y={g.A[1] + 34} start={start} end={end} size={46} weight={900}>A</LC>
    <LC x={g.B[0] + 38} y={g.B[1] + 34} start={start} end={end} size={46} weight={900}>B</LC>
    <LC x={g.C[0] + 38} y={g.C[1] - 28} start={start} end={end} size={46} weight={900}>C</LC>
    <LC x={g.D[0] - 38} y={g.D[1] - 28} start={start} end={end} size={46} weight={900}>D</LC>
    <LC x={g.E[0] + 40} y={g.E[1]} start={start} end={end} size={46} weight={900}>E</LC>
    <LC x={g.F[0]} y={g.F[1] - 34} start={start} end={end} size={46} weight={900}>F</LC>
  </>
);

const Sol1Try: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const t4 = wf(scene, 0, 'so try four', 0);
  const tGuess = wf(scene, 0, 'guess the height', 0);
  const tMore = wf(scene, 0, 'more than three', 0);
  const tDF6 = wf(scene, 1, 'so d f is six', 0);
  const tTimes1 = wf(scene, 1, 'four times', 0);
  const tEC = wf(scene, 2, 'e c is four', 0);
  const tFC = wf(scene, 2, 'f c is ten', 0);
  const tTri = wf(scene, 2, 'triangle e c f', 0);
  const tSmall = wf(scene, 2, 'too small', 0);
  const tTry6 = wf(scene, 3, 'try six', 0);
  const tTimes2 = wf(scene, 3, 'six times', 0);
  const tDF4 = wf(scene, 3, 'so d f is four', 0);
  const tEC2 = wf(scene, 4, 'e c is six', 0);
  const tFC2 = wf(scene, 4, 'f c is ten', 0);
  const tNine = wf(scene, 4, 'three times six', 0);
  const tOk = wf(scene, 4, 'is nine', 0);
  const tTall = wf(scene, 5, 'a taller', 0);
  const tShort = wf(scene, 6, 'a shorter', 0);
  const tSix = wf(scene, 6, 'six is the only', 0);
  const L3 = L(3);
  const sw = ease(f, L3 - 2, 12); // crossfade to BC = 6
  const o4 = 1 - sw;
  const rowsEnd = L3 - 2; // rows of the BC = 4 guess leave when the BC = 6 try starts
  const hOpen = ease(f, tGuess, 24); // sides grow up to 4 units
  const top4 = G4.D[1];
  return (
    <>
      {/* BC = 4 guess */}
      <Stage>
        <g opacity={o4}>
          <polygon points={ps([G4.A, G4.B, [730, 600 - 228 * hOpen], [160, 600 - 228 * hOpen]])} fill="#fff" />
          {f >= tTimes1 - 10 && <polygon points={ps(triOf(G4, 'adf'))} fill={TINT.adf} opacity={ease(f, tTimes1 - 10, 12)} />}
          <polygon points={ps(triOf(G4, 'abe'))} fill={TINT.abe} />
          {f >= tTri && <polygon points={ps(triOf(G4, 'ecf'))} fill={TINT.ecf} opacity={ease(f, tTri, 12)} />}
          <path d={`M${G4.A.join(' ')} L${G4.B.join(' ')} L730 ${600 - 228 * hOpen} L160 ${600 - 228 * hOpen}`} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <line x1={G4.D[0]} y1={top4} x2={G4.C[0]} y2={top4} stroke={INK} strokeWidth={5} opacity={ease(f, t4 - 10, 10)} />
          <line x1={G4.A[0]} y1={G4.A[1]} x2={G4.E[0]} y2={G4.E[1]} stroke={INK} strokeWidth={5} />
          <line x1={G4.A[0]} y1={G4.A[1]} x2={G4.F[0]} y2={G4.F[1]} stroke={INK} strokeWidth={5} opacity={ease(f, tDF6 - 8, 10)} />
          <line x1={G4.E[0]} y1={G4.E[1]} x2={G4.F[0]} y2={G4.F[1]} stroke={INK} strokeWidth={5} opacity={ease(f, tEC - 4, 10)} />
        </g>
      </Stage>
      <div style={{ opacity: o4 }}>
        <Fig2Verts g={G4} start={t4} end={L3} />
        <NumLabel at={NUM4.abe} start={-1} color={GRN}>15</NumLabel>
        <NumLabel at={NUM4.adf} start={tTimes1} color={VIO}>12</NumLabel>
        <LC x={G4.F[0] - 85} y={top4 - 34} start={tDF6} size={52} weight={900} color={VIO}>6</LC>
        <LC x={(G4.F[0] + G4.C[0]) / 2} y={top4 - 34} start={tFC} size={52} weight={900} color="#d98b0a">4</LC>
        <LC x={G4.B[0] + 100} y={(G4.E[1] + G4.C[1]) / 2} start={tEC} size={52} weight={900} color="#d98b0a">1</LC>
      </div>
      {/* BC = 6 try */}
      <Stage>
        <g opacity={sw}>
          <polygon points={ps([G6.A, G6.B, G6.C, G6.D])} fill="#fff" />
          <polygon points={ps(triOf(G6, 'abe'))} fill={TINT.abe} />
          <polygon points={ps(triOf(G6, 'adf'))} fill={TINT.adf} />
          {f >= tEC2 - 6 && <polygon points={ps(triOf(G6, 'ecf'))} fill={TINT.ecf} opacity={ease(f, tEC2 - 6, 12)} />}
          <polygon points={ps([G6.A, G6.B, G6.C, G6.D])} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <line x1={G6.A[0]} y1={G6.A[1]} x2={G6.E[0]} y2={G6.E[1]} stroke={INK} strokeWidth={5} />
          <line x1={G6.A[0]} y1={G6.A[1]} x2={G6.F[0]} y2={G6.F[1]} stroke={INK} strokeWidth={5} />
          <line x1={G6.E[0]} y1={G6.E[1]} x2={G6.F[0]} y2={G6.F[1]} stroke={INK} strokeWidth={5} />
        </g>
      </Stage>
      <Fig2Verts g={G6} start={L3 + 4} />
      <NumLabel at={NUM6.abe} start={L3} color={GRN}>15</NumLabel>
      <NumLabel at={NUM6.adf} start={L3} color={VIO}>12</NumLabel>
      <NumLabel at={NUM6.ecf} start={tNine} color="#d98b0a">9</NumLabel>
      <LC x={120} y={430} start={tTry6} size={52} weight={900}>6</LC>
      <LC x={(G6.D[0] + G6.F[0]) / 2} y={G6.D[1] - 34 - 22} start={tDF4} size={52} weight={900} color={VIO}>4</LC>
      <LC x={(G6.F[0] + G6.C[0]) / 2} y={G6.D[1] - 34 - 22} start={tFC2} size={52} weight={900} color="#d98b0a">6</LC>
      <LC x={G6.B[0] + 54} y={(G6.E[1] + G6.C[1]) / 2} start={tEC2} size={52} weight={900} color="#d98b0a">3</LC>
      {/* labels that stay from before */}
      <Label x={445} y={640} start={-1} size={56} weight={900}>10</Label>
      <LC x={G6.B[0] + 60} y={(G6.B[1] + G6.E[1]) / 2} start={-1} size={52} weight={900} color={GRN}>3</LC>
      {/* chips and notes (guess) */}
      <Chip x={140} y={170} start={tMore} end={rowsEnd} color={VIO} size={46} soft>BC &gt; 3</Chip>
      <Chip x={380} y={170} start={t4} end={rowsEnd} color={INK} size={46} soft>BC = 4?</Chip>
      <Eq x={PX + 40} y={170} start={tTimes1} end={rowsEnd} tex={T`\dfrac{4 \times DF}{2} = 12`} size={54} />
      <Eq x={PX + 40} y={345} start={tDF6} end={rowsEnd} tex={T`DF = ${col(VIO, '6')}`} size={60} />
      <Eq x={PX + 40} y={430} start={tEC} end={rowsEnd} tex={T`EC = 4 - 3 = 1`} size={58} />
      <Eq x={PX + 40} y={520} start={tFC} end={rowsEnd} tex={T`FC = 10 - 6 = 4`} size={58} />
      <Eq x={PX + 40} y={605} start={tTri} end={rowsEnd} tex={T`\triangle ECF = \dfrac{1 \times 4}{2} = 2`} size={54} />
      <Strike x={PX + 20} y={680} w={620} start={tSmall} end={rowsEnd} />
      <Chip x={PX + 690} y={655} start={tSmall} end={rowsEnd} color={RED} size={46} soft>too small</Chip>
      <CrossMark x={PX + 940} y={657} start={tSmall + 6} end={rowsEnd} size={56} />
      {/* BC = 6 */}
      <Eq x={PX + 40} y={170} start={tTimes2} end={tTall - 6} tex={T`\dfrac{6 \times DF}{2} = 12`} size={54} />
      <Eq x={PX + 40} y={345} start={tDF4} end={tTall - 6} tex={T`DF = ${col(VIO, '4')}`} size={60} />
      <Eq x={PX + 40} y={430} start={tEC2} end={tTall - 6} tex={T`EC = 6 - 3 = 3`} size={58} />
      <Eq x={PX + 40} y={520} start={tFC2} end={tTall - 6} tex={T`FC = 10 - 4 = 6`} size={58} />
      <Eq x={PX + 40} y={605} start={tNine} end={tTall - 6} tex={T`\triangle ECF = \dfrac{3 \times 6}{2} = 9`} size={54} />
      <CheckMark x={PX + 700} y={650} start={tOk} end={tTall - 6} size={66} />
      {/* L5 */}
      <Card x={PX + 20} y={190} w={900} start={tTall} size={50} border={GRN}>
        a taller rectangle:<br />
        <span style={{ color: '#d98b0a' }}>EC longer</span>, <span style={{ color: VIO }}>DF shorter</span>, <span style={{ color: '#d98b0a' }}>FC grows</span>
      </Card>
      <Card x={PX + 20} y={420} w={900} start={tShort} size={50} border={VIO}>
        a shorter one: the opposite
      </Card>
      <Chip x={PX + 20} y={640} start={tSix} color={GRN} size={56}>BC = 6 is the only fit</Chip>
    </>
  );
};

const Sol1Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t10 = wf(scene, 0, 'ten by six', 0);
  const t60 = wf(scene, 0, 'gives sixty', 0);
  const tCor = wf(scene, 0, 'the corners take', 0);
  const t36 = wf(scene, 0, 'which is thirty-six', 0);
  const tMin = wf(scene, 1, 'sixty minus', 0);
  const t24 = wf(scene, 2, 'twenty-four', 0);
  const tC = wf(scene, 2, 'choice c', 0);
  const glow = Math.max(0, Math.sin(((f - t60) / 40) * Math.PI)) * (f >= t60 && f < t60 + 40 ? 1 : 0);
  return (
    <>
      <Stage>
        <polygon points={ps([G6.A, G6.B, G6.C, G6.D])} fill="#fff" />
        {f >= t60 - 4 && <polygon points={ps([G6.A, G6.B, G6.C, G6.D])} fill={GRN} opacity={0.22 * glow} />}
        <polygon points={ps(triOf(G6, 'aef'))} fill={GREY} opacity={ease(f, tCor + 10, 12)} />
        <polygon points={ps(triOf(G6, 'abe'))} fill={TINT.abe} />
        <polygon points={ps(triOf(G6, 'adf'))} fill={TINT.adf} />
        <polygon points={ps(triOf(G6, 'ecf'))} fill={TINT.ecf} />
        <polygon points={ps([G6.A, G6.B, G6.C, G6.D])} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <polygon points={ps(triOf(G6, 'aef'))} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={ease(f, tCor + 10, 12)} />
      </Stage>
      <Fig2Verts g={G6} start={-1} />
      <Label x={445} y={640} start={-1} size={56} weight={900}>10</Label>
      <LC x={120} y={430} start={-1} size={56} weight={900}>6</LC>
      <NumLabel at={NUM6.abe} start={-1} color={GRN}>15</NumLabel>
      <NumLabel at={NUM6.adf} start={-1} color={VIO}>12</NumLabel>
      <NumLabel at={NUM6.ecf} start={-1} color="#d98b0a">9</NumLabel>
      <NumLabel at={NUM6.aef} start={tCor + 10} end={t24} color="#8a91a0">?</NumLabel>
      <NumLabel at={NUM6.aef} start={t24} color={INK} size={60}>24</NumLabel>
      <Build x={PX + 40} y={220} size={80} gap={14} parts={[[T`10 \times 6 =`, t10], [T`60`, t60 - 4]]} />
      <Eq x={PX + 40} y={370} start={tCor} tex={T`15 + 9 + 12 = 36`} size={80} />
      <Build x={PX + 40} y={530} size={90} gap={14} parts={[[T`60 - 36 =`, tMin], [col(GRN, '24'), t24]]} />
      <Confetti x={1620} y={790} start={lineEnd(scene, 2) - 14} seed={31} />
      <Badge x={1630} y={790} value="24" start={t24 + 4} />
      <Chip x={PX + 40} y={740} start={tC} color={GRN} size={56}>Choice C</Chip>
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- Solution 2 ----------
const STRIPS = {
  abe: { g: G6, tri: [G6.A, G6.B, G6.E] as Pt[], pivot: mid(G6.A, G6.E), color: GRN, fill: TINT.abe, rect: [G6.A, G6.B, G6.E, [G6.A[0], G6.E[1]]] as Pt[] },
  adf: { g: G6, tri: [G6.A, G6.D, G6.F] as Pt[], pivot: mid(G6.A, G6.F), color: VIO, fill: TINT.adf, rect: [G6.A, G6.D, G6.F, [G6.F[0], G6.A[1]]] as Pt[] },
  ecf: { g: G6, tri: [G6.E, G6.C, G6.F] as Pt[], pivot: mid(G6.E, G6.F), color: AMB, fill: TINT.ecf, rect: [G6.E, G6.C, G6.F, [G6.F[0], G6.E[1]]] as Pt[] },
};
const OVERLAP: Pt[] = [G6.A, [G6.F[0], G6.A[1]], [G6.F[0], G6.E[1]], [G6.A[0], G6.E[1]]];

/** Base figure 2 (to scale, corners tinted) plus the three doubled copies, each rotating 180° about the midpoint of the matching side of AEF. */
const Doubling: React.FC<{ t: { abe: number; adf: number; ecf: number }; hatch?: number; hatchEnd?: number; fast?: boolean }> = ({ t, hatch, hatchEnd = INF, fast }) => {
  const f = useCurrentFrame();
  const dur = fast ? 16 : 26;
  return (
    <Stage>
      <defs>
        <pattern id="hatchR" width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={18} height={18} fill="rgba(239,67,67,0.12)" />
          <line x1={0} y1={0} x2={0} y2={18} stroke={RED} strokeWidth={6} />
        </pattern>
      </defs>
      <polygon points={ps([G6.A, G6.B, G6.C, G6.D])} fill="#fff" />
      {(['abe', 'adf', 'ecf'] as const).map((n) => {
        const s = STRIPS[n];
        const p = ease(f, t[n], dur);
        return (
          <g key={n}>
            <polygon points={ps(s.tri)} fill={s.fill} />
            {f >= t[n] - 2 && <polygon points={ps(s.tri)} fill={s.fill} transform={`rotate(${180 * p} ${s.pivot[0]} ${s.pivot[1]})`} />}
            {p >= 1 && <polygon points={ps(s.rect)} fill="none" stroke={s.color} strokeWidth={6} strokeLinejoin="round" opacity={ease(f, t[n] + dur, 8)} />}
          </g>
        );
      })}
      {hatch !== undefined && f >= hatch && f < hatchEnd && <polygon points={ps(OVERLAP)} fill="url(#hatchR)" stroke={RED} strokeWidth={6} strokeDasharray="14 8" opacity={ease(f, hatch, 12) * (1 - ease(f, hatchEnd - 7, 7))} />}
      <polygon points={ps([G6.A, G6.B, G6.C, G6.D])} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </Stage>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const tDbl = wf(scene, 0, 'double each', 0);
  const tAbe = wf(scene, 1, 'a b e becomes', 0);
  const t30 = wf(scene, 1, 'thirty', 0);
  const tAdf = wf(scene, 1, 'a d f becomes', 0);
  const t24 = wf(scene, 1, 'twenty-four', 0);
  const tEcf = wf(scene, 2, 'e c f becomes', 0);
  const t18 = wf(scene, 2, 'eighteen', 0);
  const tCover = wf(scene, 3, 'together', 0);
  const tTwo = wf(scene, 3, 'the two strips', 0);
  const tOv = wf(scene, 3, 'overlap', 0);
  const tSum = wf(scene, 4, 'thirty plus', 0);
  const tIs = wf(scene, 4, 'is seventy-two', 0);
  const tThat = wf(scene, 4, "that's the rectangle", 0);
  return (
    <>
      <Doubling t={{ abe: tAbe, adf: tAdf, ecf: tEcf }} hatch={tOv} />
      <Fig2Verts g={G6} start={-1} />
      <NumLabel at={NUM6.abe} start={-1} end={t30} color={GRN} size={48}>15</NumLabel>
      <NumLabel at={NUM6.adf} start={-1} end={t24} color={VIO} size={48}>12</NumLabel>
      <NumLabel at={NUM6.ecf} start={-1} end={t18} color="#d98b0a" size={48}>9</NumLabel>
      <NumLabel at={[560, 514]} start={t30} color="#0a9a68" size={56}>30</NumLabel>
      <NumLabel at={[274, 343]} start={t24} color="#5b43e0" size={56}>24</NumLabel>
      <NumLabel at={[559, 343]} start={t18} color="#d98b0a" size={56}>18</NumLabel>
      <Chip x={PX + 40} y={160} start={tDbl} color={GRN} size={56}>double each corner triangle</Chip>
      <Label x={PX + 40} y={330} start={tOv} size={52} color={RED} weight={900} center={false}>overlap box</Label>
      <Chip x={PX + 40} y={410} start={tOv + 18} color={RED} size={48} soft>counted twice</Chip>
      <Eq x={PX + 40} y={560} start={tSum} tex={T`${col('#0a9a68', '30')} + ${col('#5b43e0', '24')} + ${col('#d98b0a', '18')} = 72`} size={76} />
      <Eq x={PX + 40} y={690} start={tThat} tex={T`\text{rectangle} + \text{overlap box} = 72`} size={64} />
      <div style={{ opacity: 0 }}>{tCover + tTwo + tIs}</div>
    </>
  );
};

const Sol2Product: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const tRect = wf(scene, 0, 'the rectangle is', 0);
  const tBox = wf(scene, 0, 'the overlap box is', 0);
  const tSwap = wf(scene, 1, 'swap partners', 0);
  const tABBE = wf(scene, 1, 'a b times b e', 0);
  const tADDF = wf(scene, 1, 'a d times d f', 0);
  const t30 = wf(scene, 1, 'thirty', 0);
  const t24 = wf(scene, 1, 'twenty-four', 0);
  const tEq = wf(scene, 2, 'equals thirty', 0);
  const t720 = wf(scene, 2, 'which is seven', 0);
  const tAdd = wf(scene, 3, 'add to', 0);
  const tMul = wf(scene, 3, 'multiply to', 0);
  const t60 = wf(scene, 3, 'sixty and twelve', 0);
  const tAll = wf(scene, 4, 'all three corners', 0);
  const tMore = wf(scene, 4, 'more than thirty-six', 0);
  const t60b = wf(scene, 4, 'thirty-six: sixty', 0) + 14;
  const tMin = wf(scene, 4, 'sixty minus', 0);
  const t24b = wf(scene, 4, 'twenty-four again', 0);
  const tWhen = wf(scene, 5, 'when would', 0);
  const tGuess = wf(scene, 5, 'when guessing', 0);
  const tOnly = wf(scene, 5, 'it only needs', 0);
  const L1 = L(1), L2 = L(2), L3 = L(3), L4 = L(4), L5 = L(5);
  const bx = G6.F[0], by = G6.E[1]; // overlap box: x 160..388, y 429..600
  return (
    <>
      <Doubling t={{ abe: -100, adf: -100, ecf: -100 }} hatch={-100} />
      <Fig2Verts g={G6} start={-1} />
      {/* L0: side letters and the two brackets of the overlap box */}
      <LC x={445} y={G6.A[1] + 50} start={tRect} end={L2} size={52} weight={900}>AB</LC>
      <LC x={104} y={430} start={tRect + 10} end={L2} size={52} weight={900}>AD</LC>
      <Stage>
        <g opacity={ease(f, tBox, 10) * (1 - ease(f, L1 - 6, 8))}>
          <path d={`M${bx + 14} ${by} L${bx + 24} ${by} L${bx + 24} ${G6.A[1]} L${bx + 14} ${G6.A[1]}`} stroke={RED} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M${G6.A[0]} ${by - 14} L${G6.A[0]} ${by - 24} L${bx} ${by - 24} L${bx} ${by - 14}`} stroke={RED} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      <LC x={bx + 70} y={(by + G6.A[1]) / 2} start={tBox + 14} end={L1} size={52} weight={900} color={RED}>BE</LC>
      <LC x={(G6.A[0] + bx) / 2} y={by - 54} start={tBox + 24} end={L1} size={52} weight={900} color={RED}>DF</LC>
      <NumLabel at={[560, 514]} start={t30} end={L2} color="#0a9a68" size={56}>30</NumLabel>
      <NumLabel at={[274, 343]} start={t24} end={L2} color="#5b43e0" size={56}>24</NumLabel>
      <Eq x={PX + 40} y={160} start={tRect} end={L1} tex={T`\text{rectangle} = AB \times AD`} size={62} />
      <Eq x={PX + 40} y={260} start={tBox} end={L1} tex={T`\text{box} = BE \times DF`} size={62} />
      {/* L1: swap partners */}
      <Eq x={PX + 40} y={160} start={tSwap} end={L2} tex={T`(AB \times AD) \times (BE \times DF)`} size={58} />
      <Build x={PX + 40} y={270} end={L2} size={58} gap={14} parts={[[T`=`, tSwap + 18], [col('#0a9a68', T`(AB \times BE)`), tABBE], [T`\times`, tADDF - 10], [col('#5b43e0', T`(AD \times DF)`), tADDF]]} />
      {/* L2: product */}
      <Eq x={PX + 40} y={190} start={L2 + 4} end={L3} tex={T`\text{rectangle} \times \text{box}`} size={66} />
      <Build x={PX + 40} y={300} end={L3} size={72} gap={16} parts={[[T`=` + col('#0a9a68', ' 30') + T` \times ` + col('#5b43e0', '24'), tEq], [T`= 720`, t720]]} />
      {/* L3: the puzzle */}
      <Eq x={PX + 40} y={190} start={tAdd} end={t60} tex={T`? + ? = 72`} size={84} />
      <Eq x={PX + 40} y={330} start={tMul} end={t60} tex={T`? \times ? = 720`} size={84} />
      <Eq x={PX + 40} y={190} start={t60} end={L4} tex={T`${col(GRN, '60')} + ${col(GRN, '12')} = 72`} size={84} />
      <Eq x={PX + 40} y={330} start={t60 + 10} end={L4} tex={T`${col(GRN, '60')} \times ${col(GRN, '12')} = 720`} size={84} />
      <CheckMark x={PX + 680} y={200} start={t60 + 8} end={L4} size={66} />
      <CheckMark x={PX + 740} y={340} start={t60 + 18} end={L4} size={66} />
      {/* L4: pick 60 */}
      <Eq x={PX + 40} y={190} start={tMore} end={L5} tex={T`\text{rectangle} > 36 \Rightarrow ${col(GRN, '60')}`} size={72} />
      <Eq x={PX + 40} y={330} start={tMin} end={L5} tex={T`60 - 36 = ${col(GRN, '24')}`} size={84} />
      <Chip x={PX + 40} y={470} start={t24b} end={L5} color={GRN} size={52}>Choice C</Chip>
      <Chime start={lineEnd(scene, 4)} />
      {/* L5: when to use it */}
      <Card x={PX + 20} y={220} w={900} start={tGuess} size={54} border={VIO}>
        when guessing a height gets messy
      </Card>
      <Card x={PX + 20} y={420} w={900} start={tOnly} size={54} border={GRN}>
        it only needs the areas
      </Card>
      <div style={{ opacity: 0 }}>{tAll + t60b + tWhen + tSwap}</div>
    </>
  );
};

// ---------- Traps ----------
const sm = 0.72; // small figure 1 scale
const SX = (x: number) => 90 + (x - 160) * sm;
const SY = (y: number) => 620 + (y - 563) * sm;
const SmallFig: React.FC<{ start: number; tint?: TintSet }> = ({ start, tint }) => {
  const f = useCurrentFrame();
  const g: Geo = { A: [SX(160), SY(563)], B: [SX(732), SY(563)], C: [SX(732), SY(220)], D: [SX(160), SY(220)], E: [SX(732), SY(340)], F: [SX(475), SY(220)] };
  const n = (p: Pt): Pt => [SX(p[0]), SY(p[1])];
  return (
    <>
      <Fig g={g} seg={0} tint={tint} opacity={ease(f, start, 10)} />
      <LC x={n(NUM1.abe)[0]} y={n(NUM1.abe)[1]} start={start} size={48} weight={900} color={GRN}>15</LC>
      <LC x={n(NUM1.adf)[0] + 8} y={n(NUM1.adf)[1]} start={start} size={48} weight={900} color={VIO}>12</LC>
      <LC x={n(NUM1.ecf)[0]} y={n(NUM1.ecf)[1] + 4} start={start} size={48} weight={900} color="#d98b0a">9</LC>
      <LC x={n(NUM1.aef)[0]} y={n(NUM1.aef)[1]} start={start} size={52} weight={900} color="#8a91a0">?</LC>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const tAdd = wf(scene, 0, 'adds up', 0);
  const tOut = wf(scene, 0, 'everything outside', 0);
  const tForget = wf(scene, 1, 'forgetting the overlap', 0);
  const tM72 = wf(scene, 1, 'seventy-two minus', 0);
  const tGuess = wf(scene, 2, 'if you guessed', 0);
  const tHalf = wf(scene, 2, 'half of', 0);
  const tCh = wf(scene, 3, 'choices a, b and d', 0);
  const tAddT = wf(scene, 3, 'add thirty-six', 0);
  const r1 = wf(scene, 3, 'fifty-four', 0);
  const r2 = wf(scene, 3, 'fifty-seven', 0);
  const r3 = wf(scene, 3, 'sixty-three', 0);
  const tMinus = wf(scene, 4, 'seventy-two minus that', 0);
  const b1 = wf(scene, 4, 'eighteen', 0);
  const b2 = wf(scene, 4, 'fifteen', 0);
  const b3 = wf(scene, 4, 'nine', 0);
  const p1 = wf(scene, 5, 'nine hundred seventy-two', 0);
  const p2 = wf(scene, 5, 'eight hundred fifty-five', 0);
  const p3 = wf(scene, 5, 'five hundred sixty-seven', 0);
  const tNone = wf(scene, 5, 'none is', 0);
  const L3 = L(3);
  const cx = [900, 1150, 1400, 1590]; // column x
  const rows = [290, 410, 530];
  const hdr = 190;
  return (
    <>
      <SmallFig start={0} tint={{ abe: 0, ecf: 0, adf: 0, aef: 0 }} />
      {/* L0, L1: choice E */}
      <Card x={PX + 10} y={130} w={950} start={0} end={L3 - 4} size={50} border={RED}>
        <b>Choice E</b>: 36
      </Card>
      <Build x={PX + 50} y={240} end={L3 - 4} size={66} parts={[[col(GRN, '15') + T` + ` + col(VIO, '12') + T` + ` + col(AMB, '9') + T` = 36`, tAdd]]} />
      <Chip x={PX + 50} y={332} start={tOut} end={L3 - 4} color={RED} size={44} soft>the OUTSIDE</Chip>
      <CrossMark x={PX + 830} y={240} start={tOut + 10} end={L3 - 4} size={60} />
      <Label x={PX + 50} y={415} start={tForget} end={L3 - 4} size={44} color={RED} weight={900} center={false}>forgot the overlap box:</Label>
      <Eq x={PX + 50} y={460} start={tForget + 8} end={L3 - 4} tex={T`30 + 24 + 18 = 72`} size={60} />
      <Eq x={PX + 50} y={540} start={tM72} end={L3 - 4} tex={T`72 - 36 = 36`} size={60} />
      <Strike x={PX + 30} y={576} w={470} start={tM72 + 24} end={L3 - 4} />
      {/* L2: choice A */}
      <Card x={PX + 10} y={640} w={950} start={tGuess - 20} end={L3 - 4} size={50} border={RED}>
        <b>Choice A</b>: 18
      </Card>
      <Eq x={PX + 50} y={732} start={tHalf} end={L3 - 4} tex={T`36 \div 2 = 18`} size={60} />
      <Chip x={PX + 590} y={737} start={tHalf + 12} end={L3 - 4} color={RED} size={44} soft>a guess</Chip>
      <Strike x={PX + 30} y={770} w={460} start={tHalf + 30} end={L3 - 4} />
      {/* L3-L5: the test */}
      <Label x={cx[0]} y={hdr} start={tCh} size={44} color={C.muted} weight={800} center={false}>choice</Label>
      <Label x={cx[1]} y={hdr} start={tAddT} size={44} color={C.muted} weight={800} center={false}>rectangle</Label>
      <Label x={cx[2]} y={hdr} start={tMinus - 12} size={44} color={C.muted} weight={800} center={false}>box</Label>
      <Label x={cx[3]} y={hdr} start={p1 - 14} size={44} color={C.muted} weight={800} center={false}>rect × box</Label>
      <Chip x={cx[1] + 20} y={110} start={tAddT} end={tMinus - 14} color={VIO} size={42} soft>+ 36</Chip>
      <Chip x={cx[2] - 40} y={110} start={tMinus} end={p1 - 16} color={VIO} size={42} soft>72 − rectangle</Chip>
      {[['A', '18', '54', '18', '972', r1, b1, p1], ['B', '21', '57', '15', '855', r2, b2, p2], ['D', '27', '63', '9', '567', r3, b3, p3]].map(([ch, v, rect, box, prod, tr, tb, tp], i) => (
        <div key={i}>
          <Label x={cx[0]} y={rows[i]} start={tCh + 4 + i * 6} size={60} weight={900} center={false}>
            <span style={{ color: C.muted, fontSize: 44, marginRight: 10 }}>{ch as string}</span>{v as string}
          </Label>
          <Label x={cx[1]} y={rows[i]} start={tr as number} size={60} weight={900} center={false}>{rect as string}</Label>
          <Label x={cx[2]} y={rows[i]} start={tb as number} size={60} weight={900} center={false}>{box as string}</Label>
          <Label x={cx[3]} y={rows[i]} start={tp as number} size={60} weight={900} center={false} color={RED}>{prod as string}</Label>
          <Strike x={cx[0] - 20} y={rows[i] + 38} w={1000} start={(tp as number) + 10} />
        </div>
      ))}
      <Chip x={cx[1]} y={680} start={tNone} color={GRN} size={56}>we need 720</Chip>
    </>
  );
};

// ---------- Variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const t8 = wf(scene, 0, 'a b e is eight', 0);
  const t9 = wf(scene, 0, 'a d f is nine', 0);
  const t5 = wf(scene, 0, 'e c f is five', 0);
  const tQ = at(scene, 1);
  return (
    <>
      <Fig g={GV} draw={0} tint={{ abe: t8 + 20, adf: t9 + 20, ecf: t5 + 20, aef: tQ }} />
      <Verts g={GV} start={6} />
      <NumLabel at={NUMV.abe} start={t8 + 10} color={GRN} pulse={t8 + 10}>8</NumLabel>
      <NumLabel at={NUMV.adf} start={t9 + 10} color={VIO} pulse={t9 + 10}>9</NumLabel>
      <NumLabel at={NUMV.ecf} start={t5 + 10} color="#d98b0a" pulse={t5 + 10}>5</NumLabel>
      <NumLabel at={NUMV.aef} start={tQ} color="#8a91a0" pulse={tQ}>?</NumLabel>
      <Card x={PX + 60} y={300} w={860} start={tQ} size={58} border={VIO}>
        Area of triangle <b>AEF</b>?
      </Card>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const t16 = wf(scene, 0, 'sixteen', 0);
  const t18 = wf(scene, 0, 'eighteen', 0);
  const t10 = wf(scene, 0, 'and ten', 8);
  const t44 = wf(scene, 0, 'forty-four', 0);
  const tRP = wf(scene, 0, 'the rectangle plus', 0);
  const tRT = wf(scene, 1, 'rectangle times', 0);
  const t288 = wf(scene, 1, 'two hundred', 0);
  const t36 = wf(scene, 1, 'thirty-six and eight', 0);
  const tCor = wf(scene, 2, 'the corners take', 0);
  const t22 = wf(scene, 2, 'twenty-two', 0);
  const tSo = wf(scene, 2, 'so the rectangle', 0);
  const tNot = wf(scene, 2, 'not eight', 0);
  const tMin = wf(scene, 3, 'thirty-six minus', 0);
  const t14 = wf(scene, 4, 'fourteen', 0);
  return (
    <>
      <Fig g={GV} tint={{ abe: -1, adf: -1, ecf: -1, aef: -1 }} />
      <Verts g={GV} />
      <NumLabel at={NUMV.abe} start={-1} color={GRN}>8</NumLabel>
      <NumLabel at={NUMV.adf} start={-1} color={VIO}>9</NumLabel>
      <NumLabel at={NUMV.ecf} start={-1} color="#d98b0a">5</NumLabel>
      <NumLabel at={NUMV.aef} start={-1} end={t14} color="#8a91a0">?</NumLabel>
      <NumLabel at={NUMV.aef} start={t14} color={INK} size={60}>14</NumLabel>
      {/* L0 */}
      <Eq x={PX + 40} y={160} start={t16 - 12} end={L(1)} tex={T`8 \times 2 = 16`} size={64} />
      <Eq x={PX + 40} y={250} start={t18 - 12} end={L(1)} tex={T`9 \times 2 = 18`} size={64} />
      <Eq x={PX + 40} y={340} start={t10 - 12} end={L(1)} tex={T`5 \times 2 = 10`} size={64} />
      <Eq x={PX + 40} y={470} start={t44 - 20} end={L(1)} tex={T`16 + 18 + 10 = 44`} size={66} />
      <Eq x={PX + 40} y={580} start={tRP} end={L(1)} tex={T`\text{rectangle} + \text{box} = 44`} size={64} />
      {/* L1 */}
      <Eq x={PX + 40} y={180} start={tRT} end={L(2)} tex={T`\text{rectangle} \times \text{box}`} size={64} />
      <Eq x={PX + 40} y={280} start={t288 - 40} end={L(2)} tex={T`= 16 \times 18 = 288`} size={70} />
      <Eq x={PX + 40} y={420} start={t36} end={L(2)} tex={T`${col(GRN, '36')} + ${col(GRN, '8')} = 44`} size={72} />
      <Eq x={PX + 40} y={540} start={t36 + 12} end={L(2)} tex={T`${col(GRN, '36')} \times ${col(GRN, '8')} = 288`} size={72} />
      {/* L2 */}
      <Eq x={PX + 40} y={190} start={tCor} tex={T`8 + 9 + 5 = 22`} size={72} />
      <Build x={PX + 40} y={320} size={60} gap={12} parts={[[T`\text{rectangle} > 22 \Rightarrow`, t22], [col(GRN, '36'), tSo + 6], [T`(\text{not}\ \cancel{8})`, tNot - 4]]} />
      {/* L3 */}
      <Build x={PX + 40} y={500} size={92} gap={14} parts={[[T`36 - 22 =`, tMin], [col(GRN, '14'), t14]]} />
      <Confetti x={1600} y={790} start={lineEnd(scene, 4) - 14} seed={41} />
      <Badge x={1600} y={790} value="14" start={t14 + 4} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- Recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const tDbl = wf(scene, 0, 'double each', 0);
  const tStrip = wf(scene, 0, 'a strip', 0);
  const tBox = wf(scene, 0, 'or a box', 0);
  const tPlus = wf(scene, 1, 'the rectangle plus', 0);
  const tTimes = wf(scene, 1, 'the rectangle times', 0);
  return (
    <>
      <Doubling fast t={{ abe: tDbl + 4, adf: tDbl + 22, ecf: tStrip + 10 }} hatch={tBox + 24} />
      <Fig2Verts g={G6} start={-1} />
      <Card x={PX + 20} y={190} w={960} start={tPlus} size={54} border={GRN}>
        <Tex tex={T`\text{rectangle} + \text{overlap box}`} size={54} />
        <div><Tex tex={T`= 2 \times (\text{all three corners})`} size={54} /></div>
      </Card>
      <Card x={PX + 20} y={440} w={960} start={tTimes} size={54} border={VIO}>
        <Tex tex={T`\text{rectangle} \times \text{overlap box}`} size={54} />
        <div><Tex tex={T`= (2 \times ABE) \times (2 \times ADF)`} size={54} /></div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Happy puzzling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  'sol1-try': Sol1Try,
  'sol1-area': Sol1Area,
  sol2: Sol2,
  'sol2-product': Sol2Product,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale question figure with the three corner areas. No 24, no 60.
export const Thumb: React.FC = () => {
  const W = 640, H = 384, s = W / 572;
  const X = (x: number) => 20 + (x - 160) * s;
  const Y = (y: number) => 20 + (y - 220) * s;
  const g: Geo = { A: [X(160), Y(563)], B: [X(732), Y(563)], C: [X(732), Y(220)], D: [X(160), Y(220)], E: [X(732), Y(340)], F: [X(475), Y(220)] };
  const lab = (p: Pt, t: string, c: string, size = 64) => <text x={X(p[0])} y={Y(p[1])} fontSize={size} fontWeight={900} fill={c} textAnchor="middle" dominantBaseline="central" fontFamily="Nunito, sans-serif">{t}</text>;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Middle', <span key="n" style={{ color: RED }}>triangle?</span>]}>
      <svg width={W + 40} height={H + 40} viewBox={`0 0 ${W + 40} ${H + 40}`}>
        <polygon points={ps([g.A, g.B, g.C, g.D])} fill="#fff" />
        <polygon points={ps(triOf(g, 'aef'))} fill={GREY} />
        <polygon points={ps(triOf(g, 'abe'))} fill={TINT.abe} />
        <polygon points={ps(triOf(g, 'adf'))} fill={TINT.adf} />
        <polygon points={ps(triOf(g, 'ecf'))} fill={TINT.ecf} />
        <polygon points={ps([g.A, g.B, g.C, g.D])} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <polygon points={ps(triOf(g, 'aef'))} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        {lab(NUM1.abe, '15', '#0a9a68')}
        {lab(NUM1.adf, '12', '#5b43e0')}
        {lab(NUM1.ecf, '9', '#d98b0a', 56)}
        {lab(NUM1.aef, '?', '#6b7385', 100)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
