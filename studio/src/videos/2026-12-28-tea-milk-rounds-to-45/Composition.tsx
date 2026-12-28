import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-tea-milk-rounds-to-45';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase is not spoken. */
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

const c01 = (x: number) => Math.max(0, Math.min(1, x));
const TEAC = '#8a5a2b';
const PURPLE = C.violet;
const TEA = [138, 90, 43];
const MILK = [255, 241, 214];
const CREAM = '#fff1d6';

// ---------- cup figure (straight-sided glass, interior 260 wide, 3.6 px per mL, floor y = 780) ----------
const FLOOR = 780;
const AX = 310;
const BX = 750;

/** Straight blend from tea brown (0 % milk) to milk cream (100 % milk). */
const mixCol = (fr: number) => `rgb(${TEA.map((v, i) => Math.round(v + (MILK[i] - v) * fr)).join(',')})`;

type Layer = { L: number; frac: number }; // L in mL, frac = milk fraction

const Cup: React.FC<{ id: string; cx: number; layers: Layer[]; px: number; top: number; label?: string; labelSize?: number; scoop?: number; numbered?: boolean; glow?: number }> = ({
  id, cx, layers, px, top, label, labelSize = 56, scoop, numbered, glow = 0,
}) => {
  let y = FLOOR;
  const total = layers.reduce((s, l) => s + l.L, 0);
  const n = scoop ? Math.floor(total / scoop + 1e-6) : 0;
  const d = `M${cx - 130},${top} V${FLOOR} H${cx + 130} V${top}`;
  return (
    <g>
      <clipPath id={`clip-${id}`}>
        <rect x={cx - 130} y={top} width={260} height={FLOOR - top} />
      </clipPath>
      {glow > 0 && <path d={d} fill="none" stroke={PURPLE} strokeWidth={30} strokeLinejoin="round" opacity={0.35 * glow} />}
      <rect x={cx - 130} y={top} width={260} height={FLOOR - top} fill="#ffffff" fillOpacity={0.6} />
      <g clipPath={`url(#clip-${id})`}>
        {layers.map((l, i) => {
          const h = l.L * px;
          y -= h;
          return <rect key={i} x={cx - 131} y={y} width={262} height={h + 0.5} fill={mixCol(l.frac)} />;
        })}
        {scoop &&
          Array.from({ length: n }, (_, k) => {
            const yy = FLOOR - (k + 1) * scoop * px;
            return <line key={k} x1={cx - 130} x2={cx + 130} y1={yy} y2={yy} stroke="#fff" strokeWidth={5} strokeDasharray="16 10" />;
          })}
        {scoop && numbered &&
          Array.from({ length: n }, (_, k) => (
            <text key={k} x={cx} y={FLOOR - (k + 0.5) * scoop * px} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={60} textAnchor="middle" dominantBaseline="central" stroke="rgba(30,40,80,0.55)" strokeWidth={8} paintOrder="stroke">
              {k + 1}
            </text>
          ))}
      </g>
      <path d={d} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      {label && (
        <text x={cx} y={790 + labelSize * 0.45} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={labelSize} textAnchor="middle" dominantBaseline="central">
          {label}
        </text>
      )}
    </g>
  );
};

type Pour = { dir: 'AB' | 'BA'; s: number; d: number };
type Bs = { a: [number, number]; b: [number, number] }; // [mL, milk fraction]
type Sim = { A: Layer[]; B: Layer[]; cup: null | { x: number; y: number; frac: number } };

/** Exact pour-by-pour state at frame f: a scoop lifts out, travels over an arc, lands, then the target blends. */
const sim = (init: Bs, pours: Pour[], c: number, f: number): Sim => {
  const a = { L: init.a[0], fr: init.a[1] };
  const b = { L: init.b[0], fr: init.b[1] };
  let cup: Sim['cup'] = null;
  for (const p of pours) {
    if (f < p.s) break;
    const src = p.dir === 'AB' ? a : b;
    const dst = p.dir === 'AB' ? b : a;
    const mixed = (dst.L * dst.fr + c * src.fr) / (dst.L + c);
    const t = Math.min(1, (f - p.s) / p.d);
    if (t >= 1) {
      src.L -= c;
      dst.fr = mixed;
      dst.L += c;
      continue;
    }
    src.L -= c * c01(t / 0.3);
    dst.L += c * c01((t - 0.75) / 0.25);
    dst.fr += (mixed - dst.fr) * c01((t - 0.85) / 0.15);
    if (t > 0.3 && t < 0.78) {
      const u = (t - 0.3) / 0.45;
      const x0 = p.dir === 'AB' ? AX : BX;
      const x1 = p.dir === 'AB' ? BX : AX;
      cup = { x: x0 + (x1 - x0) * u, y: (1 - u) * (1 - u) * 185 + 2 * u * (1 - u) * 20 + u * u * 185, frac: src.fr };
    }
    break;
  }
  return { A: [{ L: a.L, frac: a.fr }], B: [{ L: b.L, frac: b.fr }], cup };
};

/** Both cups (and the travelling scoop) in one group; `s` scales the figure around the origin (ox, oy). */
const Cups: React.FC<{
  st: Sim; ox?: number; oy?: number; s?: number; c?: number; px?: number; scoop?: number; numA?: boolean; numB?: boolean; glowA?: number; labelSize?: number; only?: 'A' | 'B'; children?: React.ReactNode;
}> = ({ st, ox = 0, oy = 0, s = 1, c = 20, px = 3.6, scoop, numA, numB, glowA, labelSize, only, children }) => {
  const fz = (d: number) => Math.max(d, 50 / s);
  const top = px === 3.6 ? 310 : 330;
  return (
    <Stage>
      <g transform={`translate(${ox} ${oy}) scale(${s})`}>
        {only !== 'B' && <Cup id="a" cx={AX} layers={st.A} px={px} top={top} label="Cup A" scoop={scoop} numbered={numA} glow={glowA} labelSize={labelSize} />}
        {only !== 'A' && <Cup id="b" cx={BX} layers={st.B} px={px} top={top} label="Cup B" scoop={scoop} numbered={numB} labelSize={labelSize} />}
        {st.cup && (
          <g>
            <rect x={st.cup.x - 55} y={st.cup.y - (c * px) / 2} width={110} height={c * px} rx={14} fill={mixCol(st.cup.frac)} stroke={C.ink} strokeWidth={6} />
            <text x={st.cup.x} y={st.cup.y - (c * px) / 2 - fz(50) * 0.7} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={fz(50)} textAnchor="middle" dominantBaseline="central" stroke={C.bg} strokeWidth={9} paintOrder="stroke">
              {c} mL
            </text>
          </g>
        )}
        {children}
      </g>
    </Stage>
  );
};

const FULL: Bs = { a: [100, 0], b: [100, 1] };
/** Milk in cup A after n full rounds of 20 mL pours (exact). */
const roundsMilk = (n: number): number => {
  let ma = 0;
  for (let k = 0; k < n; k++) {
    const kept = (ma * 4) / 5;
    ma = kept + ((100 - kept) / 6);
  }
  return ma;
};
const after = (n: number): Bs => ({ a: [100, roundsMilk(n) / 100], b: [100, 1 - roundsMilk(n) / 100] });

// ---------- small helpers ----------
const Eq: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; o?: number }> = ({ x, y, start, tex, size = 56, color = C.ink, o = 1 }) => {
  const f = useCurrentFrame();
  const u = fadeUp(f, start);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...u, opacity: (u.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** An equation that grows: the latest step whose start has passed is shown. */
const EqS: React.FC<{ x: number; y: number; steps: { tex: string; start: number }[]; size?: number; color?: string; o?: number }> = ({ x, y, steps, size = 56, color = C.ink, o = 1 }) => {
  const f = useCurrentFrame();
  const live = [...steps].reverse().find((s) => f >= s.start);
  if (!live || o <= 0) return null;
  const first = live === steps[0];
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, live.start, first ? 14 : 8) * o, transform: first ? `translateY(${(1 - ease(f, live.start, 14)) * 24}px)` : undefined }}>
      <Tex tex={live.tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; color?: string; o?: number; children: React.ReactNode }> = ({ x, y, w, h, start, color = C.line, o = 1, children }) => {
  const f = useCurrentFrame();
  const u = fadeUp(f, start);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `5px solid ${color}`, borderRadius: 24, padding: '14px 28px', display: 'flex', alignItems: 'center', gap: 22, fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...u, opacity: (u.opacity as number) * o }}>
      {children}
    </div>
  );
};

const SvgText: React.FC<{ x: number; y: number; size?: number; color?: string; o?: number; anchor?: 'start' | 'middle' | 'end'; halo?: boolean; children: React.ReactNode }> = ({ x, y, size = 48, color = C.ink, o = 1, anchor = 'middle', halo = true, children }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" stroke={C.bg} strokeWidth={halo ? 9 : 0} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );

const Bracket: React.FC<{ x1: number; x2: number; y: number; color: string; o?: number }> = ({ x1, x2, y, color, o = 1 }) =>
  o <= 0 ? null : <path d={`M${x1},${y + 18} V${y} H${x2} V${y + 18}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

const Marker: React.FC<{ x: number; y: number; fill: string; stroke?: string; o?: number; r?: number }> = ({ x, y, fill, stroke = '#fff', o = 1, r = 26 }) => (
  <circle cx={x} cy={y} r={r} fill={fill} stroke={stroke} strokeWidth={7} opacity={o} />
);
const MarkerA: React.FC<{ x: number; y: number; o?: number; r?: number }> = (p) => <Marker {...p} fill={TEAC} />;
const MarkerB: React.FC<{ x: number; y: number; o?: number; r?: number }> = (p) => <Marker {...p} fill={CREAM} stroke={PURPLE} />;

/** A curved arrow from p0 to p1 bending through control point c, with a chevron head. */
const ArrowArc: React.FC<{ p0: [number, number]; c: [number, number]; p1: [number, number]; color: string; o?: number; w?: number }> = ({ p0, c, p1, color, o = 1, w = 10 }) => {
  const ang = Math.atan2(p1[1] - c[1], p1[0] - c[0]);
  const h = (da: number): string => `${p1[0] + Math.cos(ang + da) * 40},${p1[1] + Math.sin(ang + da) * 40}`;
  return (
    <g opacity={o} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${p0[0]},${p0[1]} Q${c[0]},${c[1]} ${p1[0]},${p1[1]}`} />
      <path d={`M${h(Math.PI - 0.5)} L${p1[0]},${p1[1]} L${h(Math.PI + 0.5)}`} />
    </g>
  );
};
/** Two arrows between the cups (A to B over the rims, B to A through the gap), each labelled with the pour. */
const TwoArrows: React.FC<{ o: number; label: string }> = ({ o, label }) => (
  <g opacity={o}>
    <ArrowArc p0={[350, 270]} c={[530, 150]} p1={[710, 270]} color={TEAC} />
    <SvgText x={530} y={178} size={52}>{label}</SvgText>
    <ArrowArc p0={[600, 560]} c={[530, 620]} p1={[460, 560]} color={C.blue} />
    <SvgText x={530} y={676} size={48}>{label}</SvgText>
  </g>
);

// ---------- question card + choices ----------
const QS = ['Cup A holds 100 mL of tea and cup B holds 100 mL of milk.', 'One round means: pour 20 mL from A into B and stir, then', 'pour 20 mL from B back into A and stir.', 'After how many rounds does cup A first contain at least 45 mL of milk?'];
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[]; start?: number }> = ({ x, y, w, size = 48, marks = [99999, 99999, 99999, 99999], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {QS.map((q, i) => (
        <span key={i}>
          <Mark on={marks[i]}>{q}</Mark>{' '}
        </span>
      ))}
    </div>
  );
};

const CH = ['3', '4', '5', '6', '7'];
const Chip: React.FC<{ x: number; y: number; w: number; i: number; start: number; state?: 'neutral' | 'red' | 'green'; o?: number }> = ({ x, y, w, i, start, state = 'neutral', o = 1 }) => {
  const f = useCurrentFrame();
  const u = fadeUp(f, start, 10);
  const col = state === 'red' ? C.red : state === 'green' ? C.green : C.line;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 150, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, background: state === 'green' ? 'rgba(33,196,93,0.14)' : state === 'red' ? 'rgba(239,67,67,0.10)' : C.card, border: `5px solid ${col}`, borderRadius: 20, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...u, opacity: (u.opacity as number) * o }}>
      <span style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
      <span style={{ color: state === 'red' ? C.red : state === 'green' ? C.green : C.ink, fontSize: 64, fontWeight: 900 }}>{CH[i]}</span>
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = ease(f, at(scene, 1, 0), 14);
  return (
    <>
      <Cups st={sim(FULL, [], 20, 0)} ox={300} glowA={glow}>
        <TwoArrows o={ease(f, at(scene, 0, 0.3), 14)} label="20 mL" />
      </Cups>
      <Text x={1260} y={400} w={600} size={64} weight={900} color={PURPLE} style={fadeUp(f, at(scene, 1, 0.05))}>
        almost half milk?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const m = [at(scene, 0, 0.1), at(scene, 1, 0.1), at(scene, 2, 0.1), at(scene, 3, 0.1)];
  const f = useCurrentFrame();
  const pours: Pour[] = [
    { dir: 'AB', s: at(scene, 1, 0.45), d: 70 },
    { dir: 'BA', s: at(scene, 2, 0.4), d: 70 },
  ];
  return (
    <>
      <Cups st={sim(FULL, pours, 20, f)} ox={79.5} oy={110} s={0.85} labelSize={60} />
      <QCard x={980} y={110} w={880} marks={m} start={-30} />
      {CH.map((_, i) => (
        <Chip key={i} x={980 + i * 179} y={660} w={166} i={i} start={-30} />
      ))}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = ease(f, wf(scene, 1, 'cup'), 14);
  return (
    <>
      <Cups st={sim(FULL, [], 20, 0)} ox={79.5} oy={110} s={0.85} labelSize={60} glowA={glow} />
      <Text x={60} y={140} w={900} size={56} weight={900} color={PURPLE} style={fadeUp(f, wf(scene, 1, 'forty five'))}>
        milk in cup A: 45 mL or more, first time
      </Text>
      <QCard x={980} y={110} w={880} start={-30} />
      {CH.map((_, i) => (
        <Chip key={i} x={980 + i * 179} y={660} w={166} i={i} start={-30} />
      ))}
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1100} />
    {CH.map((_, i) => (
      <Chip key={i} x={60 + i * 222} y={690} w={206} i={i} start={0} />
    ))}
    <Countdown scene={scene} seconds={5} x={1530} y={470} tick={TICK} />
  </>
);

// --- Solution 1 ---
const Rules: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pours: Pour[] = [
    { dir: 'AB', s: wf(scene, 1, 'when one leaves', 0, -8), d: 70 },
    { dir: 'BA', s: wf(scene, 2, 'when one goes back', 0, -8), d: 70 },
  ];
  const st = sim(FULL, pours, 20, f);
  const strip = ease(f, wf(scene, 3, 'in total'), 20);
  return (
    <>
      <Cups st={st} ox={79.5} oy={110} s={0.85} labelSize={60} scoop={20} numA={f >= at(scene, 1, 0.1) && f < at(scene, 2, 0)} numB={f >= at(scene, 2, 0.1) && f < at(scene, 3, 0)} />
      <Card x={980} y={130} w={880} h={170} start={wf(scene, 1, 'keeps')} color={TEAC}>
        <span>A keeps</span><Tex tex={'\\dfrac45'} size={56} /><span>of its milk</span>
      </Card>
      <Card x={980} y={330} w={880} h={170} start={wf(scene, 2, 'gives up')} color={C.blue}>
        <span>B gives back</span><Tex tex={'\\dfrac16'} size={56} /><span>of its milk</span>
      </Card>
      <Card x={980} y={530} w={880} h={260} start={wf(scene, 3, 'always')} color={PURPLE}>
        <div style={{ width: '100%' }}>
          <div style={{ fontSize: 48 }}>milk in A + milk in B = 100 mL</div>
          <svg width={800} height={110} style={{ marginTop: 18 }}>
            <rect x={0} y={20} width={800 * strip} height={70} rx={14} fill="none" stroke={C.ink} strokeWidth={5} />
            <rect x={0} y={20} width={240 * strip} height={70} rx={14} fill={TEAC} />
            <rect x={240 * strip} y={20} width={560 * strip} height={70} rx={14} fill={CREAM} />
            <line x1={240 * strip} x2={240 * strip} y1={20} y2={90} stroke={C.ink} strokeWidth={5} />
            <text x={120 * strip} y={56} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central" opacity={strip}>in A</text>
            <text x={520 * strip} y={56} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central" opacity={strip}>in B</text>
          </svg>
        </div>
      </Card>
    </>
  );
};

type Cell = { tex: string; start: number }[];
type Row = { cells: Cell[]; dim: boolean };
const TX = 555;
const CW = 328;
const PITCH = 70;
const slash = (t: string) => t.replace(/\\dfrac\{(\d+)\}\{(\d+)\}/g, '$1/$2').replace(/\\dfrac(\d)(\d)/g, '$1/$2');
const Table: React.FC<{ rows: Row[]; flat?: boolean; last?: string }> = ({ rows, flat, last }) => {
  const f = useCurrentFrame();
  const cols = [['A keeps', '× 4/5'], ['B has', '100 − that'], ['B gives back', '× 1/6'], ['A now has', last ?? '']];
  const rowY = (r: number, dim: boolean) => 240 + r * PITCH + (dim || flat ? 0 : 30);
  return (
    <>
      {cols.map((h, c) => (
        <div key={c} style={{ position: 'absolute', left: TX + c * CW, top: 100, width: CW, textAlign: 'center', fontSize: 48, fontWeight: 800, lineHeight: 1.08, color: C.muted, whiteSpace: 'nowrap' }}>
          <div>{h[0]}</div>
          <div>{h[1] || '\u00a0'}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 495, top: 226, width: 1375, height: 4, background: C.line }} />
      {rows.map((row, r) => (
        <div key={r}>
          {row.cells.some((c) => c.some((x) => f >= x.start)) && (
            <div style={{ position: 'absolute', left: 495, top: rowY(r, row.dim) + (row.dim || flat ? 2 : 32), width: 60, fontSize: 48, fontWeight: 900, color: C.muted, opacity: row.dim ? 0.5 : 1 }}>{r + 1}</div>
          )}
          {row.cells.map((cell, c) => {
            const live = [...cell].reverse().find((x) => f >= x.start);
            if (!live) return null;
            const u = fadeUp(f, live.start);
            return (
              <div key={c} style={{ position: 'absolute', left: TX + c * CW, top: rowY(r, row.dim), width: CW, textAlign: 'center', whiteSpace: 'nowrap', ...u, opacity: (u.opacity as number) * (row.dim ? 0.5 : 1) }}>
                <Tex tex={row.dim ? slash(live.tex) : flat ? live.tex : `${live.tex}\\vphantom{\\dfrac23}`} size={56} color={c === 3 ? TEAC : C.ink} />
              </div>
            );
          })}
        </div>
      ))}
    </>
  );
};
const D = {
  1: [['0'], ['100'], ['16\\,\\dfrac23'], ['16\\,\\dfrac23']],
  2: [['13\\,\\dfrac13'], ['86\\,\\dfrac23'], ['14\\,\\dfrac49'], ['27\\,\\dfrac79']],
} as const;
const done = (k: 1 | 2): Row => ({ cells: D[k].map((a) => [{ tex: a[0], start: -999 }]), dim: true });

const SA = 510;
const SB = 675;
const WX = 560;

const roundScene = (n: 1 | 2): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const init = n === 1 ? FULL : after(1);
  const pours: Pour[] = [
    { dir: 'AB', s: at(scene, 0, 0.3), d: 60 },
    { dir: 'BA', s: at(scene, 1, n === 1 ? 0.12 : 0.55), d: 60 },
  ];
  const st = sim(init, pours, 20, f);
  const fo = (k: number) => 1 - ease(f, at(scene, k, 0), 10);
  let cells: Cell[];
  let w: React.ReactNode;
  if (n === 1) {
    cells = [
      [{ tex: '0', start: wf(scene, 0, 'pure tea') }],
      [{ tex: '100', start: wf(scene, 0, 'one hundred') }],
      [{ tex: '16\\,\\dfrac23', start: wf(scene, 1, 'sixteen') }],
      [{ tex: '16\\,\\dfrac23', start: wf(scene, 2, 'sixteen') }],
    ];
    w = (
      <>
        <Eq x={WX} y={SA} start={wf(scene, 0, 'pure tea')} tex={'\\dfrac45 \\times 0 = 0'} o={fo(2)} />
        <Eq x={WX + 560} y={SA} start={wf(scene, 0, 'one hundred')} tex={'100 - 0 = 100\\vphantom{\\dfrac23}'} o={fo(2)} />
        <EqS x={WX} y={SB} o={fo(2)} steps={[
          { tex: '\\dfrac16 \\times 100 = \\dfrac{100}{6}', start: wf(scene, 1, 'one hundred over six', 3) },
          { tex: '\\dfrac16 \\times 100 = \\dfrac{100}{6} = 16\\,\\dfrac23', start: wf(scene, 1, 'sixteen') },
        ]} />
        <Eq x={WX} y={SA} start={wf(scene, 2, 'sixteen')} tex={'0 + 16\\,\\dfrac23 = 16\\,\\dfrac23 \\text{ mL}'} />
      </>
    );
  } else {
    cells = [
      [{ tex: '13\\,\\dfrac13', start: wf(scene, 0, 'thirteen') }],
      [{ tex: '86\\,\\dfrac23', start: wf(scene, 1, 'eighty') }],
      [{ tex: '14\\,\\dfrac49', start: wf(scene, 1, 'fourteen') }],
      [{ tex: '27\\,\\dfrac79', start: wf(scene, 2, 'twenty') }],
    ];
    const g1 = ease(f, wf(scene, 3, 'gained'), 20);
    const g2 = ease(f, wf(scene, 3, 'shrinking', 0, -40), 20);
    w = (
      <>
        <EqS x={WX} y={SA} o={fo(1)} steps={[
          { tex: '\\dfrac45 \\times 16\\,\\dfrac23 = \\dfrac45 \\times \\dfrac{50}{3}', start: wf(scene, 0, 'four fifths') },
          { tex: '\\dfrac45 \\times 16\\,\\dfrac23 = \\dfrac45 \\times \\dfrac{50}{3} = \\dfrac{40}{3} = 13\\,\\dfrac13', start: wf(scene, 0, 'thirteen') },
        ]} />
        <EqS x={WX} y={SA} o={fo(2)} steps={[{ tex: '100 - 13\\,\\dfrac13 = 86\\,\\dfrac23', start: wf(scene, 1, 'eighty') }]} />
        <EqS x={WX} y={SB} o={fo(2)} steps={[
          { tex: '\\dfrac16 \\times \\dfrac{260}{3} = \\dfrac{130}{9}', start: wf(scene, 1, 'a sixth of that') },
          { tex: '\\dfrac16 \\times \\dfrac{260}{3} = \\dfrac{130}{9} = 14\\,\\dfrac49', start: wf(scene, 1, 'fourteen') },
        ]} />
        <EqS x={WX} y={SA} o={fo(3)} steps={[
          { tex: '13\\,\\dfrac13 + 14\\,\\dfrac49 = 13\\,\\dfrac39 + 14\\,\\dfrac49', start: wf(scene, 2, 'add') },
          { tex: '13\\,\\dfrac13 + 14\\,\\dfrac49 = 13\\,\\dfrac39 + 14\\,\\dfrac49 = 27\\,\\dfrac79', start: wf(scene, 2, 'twenty') },
        ]} />
        {[{ k: 0, g: g1, t: '+16\\,\\dfrac23', len: 400 }, { k: 1, g: g2, t: '+11\\,\\dfrac19', len: 266.7 }].map((b) => (
          <div key={b.k} style={{ opacity: b.g }}>
            <Text x={WX} y={SA + b.k * 150 + 50} w={220} size={48} weight={800} color={C.muted}>round {b.k + 1}</Text>
            <div style={{ position: 'absolute', left: WX + 230, top: SA + b.k * 150 + 48, width: b.len * b.g, height: 64, borderRadius: 14, background: TEAC }} />
            <Eq x={WX + 230 + b.len + 24} y={SA + b.k * 150 + 10} start={-999} tex={b.t} color={TEAC} />
          </div>
        ))}
      </>
    );
  }
  const rows: Row[] = [...(n === 1 ? [] : [done(1)]), { cells, dim: false }];
  return (
    <>
      <Cups st={st} ox={-70} oy={140} s={0.62} labelSize={80} scoop={20} />
      <Table rows={rows} />
      {w}
    </>
  );
};

const Rounds3to6: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = (a: number, b: number, d = 45): Pour[] => [{ dir: 'AB', s: a, d }, { dir: 'BA', s: b, d }];
  const pours: Pour[] = [
    ...P(at(scene, 0, 0.12), at(scene, 0, 0.12) + 50),
    ...P(at(scene, 1, 0), at(scene, 1, 0) + 50),
    ...P(wf(scene, 1, 'after round five', 0, -3), wf(scene, 1, 'after round five', 0, 47)),
    ...P(at(scene, 2, 0), at(scene, 2, 0) + 50),
  ];
  const st = sim(after(2), pours, 20, f);
  const r = (i: number, ph: string, nth = 0) => wf(scene, i, ph, 0, 0, nth);
  const rows: Row[] = [
    done(1),
    done(2),
    { dim: false, cells: [[{ tex: '22.2', start: r(0, 'round three') }], [{ tex: '77.8', start: r(0, 'round three', 0) + 10 }], [{ tex: '13.0', start: r(0, 'round three', 0) + 20 }], [{ tex: '35.2', start: r(0, 'thirty') }]] },
    { dim: false, cells: [[{ tex: '28.1', start: r(1, 'round four') }], [{ tex: '71.9', start: r(1, 'round four') + 10 }], [{ tex: '12.0', start: r(1, 'round four') + 20 }], [{ tex: '40.1', start: r(1, 'forty') }]] },
    { dim: false, cells: [[{ tex: '32.1', start: r(1, 'round five') }], [{ tex: '67.9', start: r(1, 'round five') + 10 }], [{ tex: '11.3', start: r(1, 'round five') + 20 }], [{ tex: '43.4', start: r(1, 'forty', 1) }]] },
    { dim: false, cells: [[{ tex: '34.7', start: r(2, 'round six') }], [{ tex: '65.3', start: r(2, 'round six') + 10 }], [{ tex: '10.9', start: r(2, 'round six') + 20 }], [{ tex: '45.6', start: r(2, 'forty') }]] },
  ];
  const o5 = 1 - ease(f, at(scene, 2, 0), 10);
  const end = lineEnd(scene, 3);
  return (
    <>
      <Cups st={st} ox={-70} oy={140} s={0.62} labelSize={80} scoop={20} />
      <Table rows={rows} flat last="(rounded)" />
      <Eq x={600} y={680} start={r(1, 'not there yet')} tex={'43.4 < 45'} size={64} color={C.red} o={o5} />
      <Eq x={600} y={680} start={r(2, 'passes')} tex={'45.6 > 45'} size={64} color={C.green} />
      <Text x={600} y={768} w={600} size={56} weight={900} color={C.green} style={fadeUp(f, r(3, 'six'))}>after 6 rounds</Text>
      <Chip x={1130} y={670} w={300} i={3} start={r(3, 'choice')} state={f >= r(3, 'choice') ? 'green' : 'neutral'} o={f >= r(3, 'choice') ? 1 : 0} />
      <Answer x={1700} y={740} value="D" start={end} chime={CHIME} />
      <Confetti x={1400} y={580} start={end} seed={11} />
    </>
  );
};

// --- Solution 2 ---
const LX0 = 260;
const X = (p: number) => LX0 + 14 * p; // percent of milk -> x
const Line: React.FC<{ y: number; o?: number }> = ({ y, o = 1 }) => <line x1={X(0)} x2={X(100)} y1={y} y2={y} stroke={C.ink} strokeWidth={8} strokeLinecap="round" opacity={o} />;

const Sol2Line: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 560;
  const m = ease(f, wf(scene, 1, 'zero'), 14);
  const mB = ease(f, wf(scene, 1, 'b starts'), 14);
  const br = ease(f, wf(scene, 2, 'gap'), 16);
  const num = ease(f, wf(scene, 1, 'zero'), 10);
  return (
    <>
      <Text x={LX0} y={250} w={700} size={56} weight={900} color={C.muted} style={fadeUp(f, 4)}>percent milk</Text>
      <Stage>
        <Line y={y} />
        <SvgText x={X(0)} y={y + 52} o={num}>0</SvgText>
        <SvgText x={X(100)} y={y + 52} o={ease(f, wf(scene, 1, 'one hundred'), 10)}>100</SvgText>
        <MarkerA x={X(0)} y={y} o={m} />
        <MarkerB x={X(100)} y={y} o={mB} />
        <SvgText x={X(0)} y={y - 70} color={TEAC} o={m}>Cup A</SvgText>
        <SvgText x={X(100)} y={y + 118} color={PURPLE} o={mB}>Cup B</SvgText>
        <Bracket x1={X(0)} x2={X(0) + (X(100) - X(0)) * br} y={y - 140} color={PURPLE} o={br} />
        <SvgText x={960} y={y - 195} color={PURPLE} size={56} o={ease(f, wf(scene, 2, 'one hundred'), 10)}>gap = 100</SvgText>
      </Stage>
    </>
  );
};

const GAP5 = 100 / 6; // B moves 1/6 of the gap
const Shrink: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 700;
  const s0 = at(scene, 0, 0.12);
  const l2 = at(scene, 2, 0.1);
  const unmix = ease(f, wf(scene, 0, 'one scoop', 0, 10), 24); // blend only after the voice named the extra scoop
  const mix2 = ease(f, wf(scene, 2, 'one scoop', 0, 10), 24);
  let A: Layer[];
  let B: Layer[];
  if (f < s0) {
    A = [{ L: 100, frac: 0 }];
    B = [{ L: 100, frac: 1 }];
  } else if (f < l2) {
    A = [{ L: 80, frac: 0 }];
    B = [{ L: 100, frac: 1 - (1 - 5 / 6) * unmix }, { L: 20, frac: 0 + (5 / 6) * unmix }];
  } else {
    B = [{ L: 100, frac: 5 / 6 }];
    A = [{ L: 80, frac: 0 + (1 / 6) * mix2 }, { L: 20, frac: 5 / 6 + (1 / 6 - 5 / 6) * mix2 }];
  }
  const bMove = ease(f, wf(scene, 1, 'moves'), 30);
  const aMove = ease(f, wf(scene, 3, 'moves'), 30);
  const pB = 100 - GAP5 * bMove;
  const pA = ((100 - GAP5) / 5) * aMove;
  const t1 = ease(f, wf(scene, 1, 'one sixth'), 12) * (1 - ease(f, at(scene, 2, 0.3), 10));
  const t3 = ease(f, wf(scene, 3, 'one fifth'), 12);
  const gapDone = (100 - GAP5) / 5;
  return (
    <>
      <Cups st={{ A, B, cup: null }} ox={19} oy={55} s={0.5} scoop={20} labelSize={100} />
      <Text x={470} y={300} w={420} size={48} color={C.muted} style={{ opacity: f >= s0 && f < l2 ? 1 - unmix : 0 }}>before mixing</Text>
      <Text x={470} y={300} w={420} size={48} color={C.muted} style={{ opacity: f >= l2 ? 1 - mix2 : 0 }}>before mixing</Text>
      <Text x={560} y={100} w={420} size={60} weight={900} color={C.green} style={fadeUp(f, wf(scene, 1, 'five sixths'))}>gap × <Tex tex={'\\dfrac56'} size={64} color={C.green} /></Text>
      <Text x={1040} y={100} w={420} size={60} weight={900} color={C.green} style={fadeUp(f, wf(scene, 3, 'four fifths'))}>gap × <Tex tex={'\\dfrac45'} size={64} color={C.green} /></Text>
      <Card x={560} y={275} w={660} h={180} start={wf(scene, 4, 'four fifths')} color={PURPLE}>
        <Tex tex={'\\dfrac45 \\times \\dfrac56 = \\dfrac{20}{30}'} size={56} />
        <span style={{ opacity: ease(f, wf(scene, 4, 'two thirds'), 10) }}><Tex tex={'= \\dfrac23'} size={56} color={PURPLE} /></span>
      </Card>
      <Card x={1240} y={275} w={620} h={180} start={wf(scene, 4, 'every round')} color={PURPLE}>
        <span style={{ color: PURPLE }}>each round: gap ×</span><Tex tex={'\\dfrac23'} size={56} color={PURPLE} />
      </Card>
      <Stage>
        <Line y={y} />
        {[1, 2, 3, 4, 5].map((k) => (
          <line key={k} x1={X((100 * k) / 6)} x2={X((100 * k) / 6)} y1={y - 26} y2={y + 26} stroke={C.muted} strokeWidth={5} opacity={t1} />
        ))}
        {[1, 2, 3, 4].map((k) => (
          <line key={k} x1={X(gapDone * k)} x2={X(gapDone * k)} y1={y - 26} y2={y + 26} stroke={C.muted} strokeWidth={5} opacity={t3} />
        ))}
        <line x1={X(100 - GAP5)} x2={X(100)} y1={y} y2={y} stroke={C.green} strokeWidth={16} strokeLinecap="round" opacity={t1} />
        <line x1={X(0)} x2={X(gapDone)} y1={y} y2={y} stroke={C.green} strokeWidth={16} strokeLinecap="round" opacity={t3} />
        <Bracket x1={X(pA)} x2={X(pB)} y={y - 80} color={PURPLE} />
        <MarkerA x={X(pA)} y={y} />
        <MarkerB x={X(pB)} y={y} />
        <SvgText x={X(pA)} y={y - 130} color={TEAC}>Cup A</SvgText>
        <SvgText x={X(pB)} y={y + 100} color={PURPLE}>Cup B</SvgText>
      </Stage>
    </>
  );
};

const Goal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 500;
  const cupsO = 1 - ease(f, at(scene, 1, 0), 10);
  const line = ease(f, at(scene, 1, 0.05), 14);
  const n = ease(f, wf(scene, 2, 'ten or less', 0, -10), 40);
  const pA = 45 + 2 * n;
  const pB = 55 - 2 * n;
  const gap = ease(f, wf(scene, 1, 'gap'), 14);
  return (
    <>
      <div style={{ opacity: cupsO }}>
        <Cups st={sim(FULL, [], 20, 0)} ox={79.5} oy={110} s={0.85} labelSize={60} />
        <Stage>
          <g transform="translate(79.5 110) scale(0.85)">
            <line x1={150} x2={930} y1={420} y2={420} stroke={C.muted} strokeWidth={4} strokeDasharray="14 12" />
            <SvgText x={940} y={420} size={60} color={C.muted} anchor="start">100 mL</SvgText>
          </g>
        </Stage>
        <Eq x={980} y={330} start={wf(scene, 0, 'each percent')} tex={'1\\% \\text{ of } 100 \\text{ mL} = 1 \\text{ mL}'} size={64} color={PURPLE} />
      </div>
      <Text x={LX0} y={150} w={700} size={56} weight={900} color={C.muted} style={{ opacity: line }}>percent milk</Text>
      <Stage>
        <g opacity={line}>
          <Line y={y} />
          <Bracket x1={X(pA)} x2={X(pB)} y={y - 160} color={PURPLE} o={gap} />
          <SvgText x={(X(pA) + X(pB)) / 2} y={y - 215} size={56} color={PURPLE} o={gap}>{n < 0.01 ? '55 − 45 = 10' : 'gap ≤ 10'}</SvgText>
          <MarkerA x={X(pA)} y={y} />
          <MarkerB x={X(pB)} y={y} />
          <SvgText x={X(pA)} y={y - 70} color={TEAC}>Cup A</SvgText>
          <SvgText x={X(pB)} y={y + 118} color={PURPLE}>Cup B</SvgText>
          <SvgText x={X(45)} y={y + 52} o={1 - n}>45</SvgText>
          <SvgText x={X(55)} y={y + 52} o={1 - n}>55</SvgText>
        </g>
      </Stage>
      <Eq x={260} y={680} start={wf(scene, 2, 'ten or less')} tex={'\\text{gap} \\le 10\\vphantom{\\dfrac23}'} />
      <Eq x={760} y={680} start={wf(scene, 2, 'one tenth')} tex={'10 = \\dfrac{1}{10} \\times 100'} />
    </>
  );
};

const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out2 = 1 - ease(f, at(scene, 2, 0), 10); // L1 items fade when the sixth multiplication starts
  const out4 = 1 - ease(f, at(scene, 4, 0), 10);
  const chipT = [wf(scene, 0, 'multiply'), wf(scene, 0, 'multiply', 0, 12), wf(scene, 0, 'multiply', 0, 24), wf(scene, 0, 'multiply', 0, 36), wf(scene, 0, 'multiply', 0, 48), wf(scene, 2, 'multiply')];
  const end3 = lineEnd(scene, 3);
  const pillT = wf(scene, 3, 'six rounds');
  return (
    <>
      <div style={{ opacity: out4 }}>
        {chipT.map((t, i) => (
          <Card key={i} x={LX0 + i * 200} y={125} w={174} h={170} start={t} color={PURPLE}>
            <Tex tex={'\\times \\dfrac23'} size={56} color={PURPLE} />
          </Card>
        ))}
        <EqS x={LX0} y={326} o={out2} steps={[
          { tex: '\\left(\\dfrac23\\right)^5', start: wf(scene, 0, 'five times') },
          { tex: '\\left(\\dfrac23\\right)^5 = \\dfrac{32}{243}', start: wf(scene, 0, 'thirty') },
        ]} />
        <EqS x={LX0} y={326} o={1 - out2 > 0 ? 1 - out2 : 0} steps={[
          { tex: '\\dfrac{32}{243} \\times \\dfrac23', start: wf(scene, 2, 'multiply') },
          { tex: '\\dfrac{32}{243} \\times \\dfrac23 = \\dfrac{64}{729}', start: wf(scene, 2, 'sixty') },
        ]} />
        <EqS x={LX0} y={520} o={out2} steps={[
          { tex: '\\dfrac{1}{10} \\text{ of } 243', start: wf(scene, 1, 'one tenth') },
          { tex: '\\dfrac{1}{10} \\text{ of } 243 = 24.3', start: wf(scene, 1, 'twenty') },
        ]} />
        <Eq x={LX0} y={690} start={wf(scene, 1, 'thirty')} tex={'32 > 24.3'} o={out2} />
        <Text x={LX0 + 480} y={700} w={400} size={64} weight={900} color={C.red} style={{ ...fadeUp(f, wf(scene, 1, 'too big')), opacity: ease(f, wf(scene, 1, 'too big'), 12) * out2 }}>too big</Text>
        <EqS x={LX0} y={520} o={1 - out2 > 0 ? 1 - out2 : 0} steps={[
          { tex: '\\dfrac{1}{10} \\text{ of } 729', start: wf(scene, 3, 'one tenth') },
          { tex: '\\dfrac{1}{10} \\text{ of } 729 = 72.9', start: wf(scene, 3, 'seventy') },
        ]} />
      </div>
      <Eq x={LX0} y={690} start={wf(scene, 3, 'below')} tex={'64 < 72.9'} color={C.green} o={1 - out2 > 0 ? 1 - out2 : 0} />
      <Pill x={LX0 + 480} y={705} color={C.green} style={{ opacity: ease(f, pillT, 10), fontSize: 48 }}>6 rounds</Pill>
      <Sequence from={end3} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Card x={300} y={230} w={860} h={120} start={wf(scene, 4, 'track')} color={C.blue}>a few rounds: track the milk</Card>
      <Card x={300} y={380} w={860} h={120} start={wf(scene, 4, 'lots')} color={PURPLE}>many rounds: use the gap</Card>
    </>
  );
};

// --- traps ---
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = (k: number) => 1 - ease(f, at(scene, k, 0), 10);
  const states: ('neutral' | 'red' | 'green')[] = [
    f >= wf(scene, 0, 'three') ? 'red' : 'neutral',
    f >= wf(scene, 2, 'four') ? 'red' : 'neutral',
    f >= wf(scene, 3, 'five') ? 'red' : 'neutral',
    'neutral',
    f >= wf(scene, 4, 'seven') ? 'red' : 'neutral',
  ];
  states[3] = 'green';
  const sum = '16\\,\\dfrac23 + 16\\,\\dfrac23 + 16\\,\\dfrac23';
  const u = wf(scene, 4, 'first');
  return (
    <>
      {CH.map((_, i) => (
        <Chip key={i} x={80 + i * 360} y={130} w={320} i={i} start={0} state={states[i]} />
      ))}
      <div style={{ opacity: out(2) }}>
        <EqS x={260} y={330} steps={[{ tex: sum, start: wf(scene, 0, 'sixteen') }, { tex: sum + ' = 50', start: wf(scene, 1, 'fifty') }]} size={64} />
        <Stage>
          <g opacity={ease(f, wf(scene, 1, 'milk leaves'), 14)}>
            <rect x={300} y={520} width={140} height={150} rx={20} fill={mixCol(0.3)} stroke={C.ink} strokeWidth={6} />
            <SvgText x={370} y={720} size={52}>Cup A</SvgText>
            <ArrowArc p0={[470, 590]} c={[635, 560]} p1={[800, 590]} color={C.ink} />
            <circle cx={635} cy={558} r={24} fill={CREAM} stroke={C.ink} strokeWidth={6} />
            <rect x={830} y={520} width={140} height={150} rx={20} fill={mixCol(0.7)} stroke={C.ink} strokeWidth={6} />
            <SvgText x={900} y={720} size={52}>Cup B</SvgText>
          </g>
        </Stage>
        <Text x={1040} y={550} w={800} size={56} weight={900} color={C.red} style={fadeUp(f, wf(scene, 1, 'milk leaves'))}>some milk leaves A too!</Text>
      </div>
      <div style={{ opacity: out(3) * ease(f, at(scene, 2, 0), 6) }}>
        <Text x={260} y={320} w={1000} size={56} weight={900} color={C.red} style={fadeUp(f, wf(scene, 2, 'forgot'))}>nothing leaves A?</Text>
        <Eq x={260} y={410} start={wf(scene, 2, 'forgot', 0, 20)} tex={'16.7 \\to 30.6 \\to 42.1 \\to 51.8'} size={64} color={C.red} />
        <Text x={260} y={560} w={820} size={56} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 2, 'milk'))}>true value after round 4:</Text>
        <Eq x={1100} y={545} start={wf(scene, 2, 'milk')} tex={'40.1'} size={72} color={C.green} />
      </div>
      <div style={{ opacity: out(4) * ease(f, at(scene, 3, 0), 6) }}>
        <Text x={260} y={340} w={700} size={56} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 3, 'rounds'))}>after round 5:</Text>
        <Eq x={760} y={320} start={wf(scene, 3, 'forty')} tex={'43.4 < 45'} size={80} color={C.red} />
      </div>
      <div style={{ opacity: ease(f, at(scene, 4, 0), 6) }}>
        <Eq x={260} y={320} start={wf(scene, 4, 'seven')} tex={'\\text{round 7: } 47.1'} size={64} />
        <Eq x={260} y={440} start={wf(scene, 4, 'six')} tex={'\\text{round 6: } 45.6'} size={64} />
        <Text x={260} y={580} w={1200} size={64} weight={900} color={PURPLE} style={fadeUp(f, u - 20)}>
          6 rounds got there <span style={{ borderBottom: `8px solid ${C.red}`, opacity: 1 }}>first</span>
        </Text>
      </div>
    </>
  );
};

// --- variant ---
const VQ = 'Cup A: 100 mL of tea. Cup B: 100 mL of milk. One round: pour 50 mL from A into B and stir, then 50 mL from B back into A and stir. After how many rounds does cup A first contain at least 49 mL of milk?';
const VCard: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 34px', fontSize: 48, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {VQ}
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Cups st={sim(FULL, [], 50, 0)} ox={0} labelSize={56}>
        <TwoArrows o={ease(f, at(scene, 1, 0), 14)} label="50 mL" />
      </Cups>
      <VCard x={980} y={150} w={880} start={at(scene, 0, 0.5)} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={130} w={900} start={0} />
    <Cups st={sim(FULL, [], 50, 0)} ox={905} oy={120} s={0.5} labelSize={100} />
    <Countdown scene={scene} seconds={5} x={1620} y={470} tick={TICK} />
  </>
);

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = 50;
  const pours: Pour[] = [
    { dir: 'AB', s: at(scene, 0, 0.5), d: 70 },
    { dir: 'BA', s: at(scene, 2, 0.1), d: 70 },
  ];
  const st = sim(FULL, pours, c, f);
  const nx0 = 1060, nx1 = 1740, ny = 170;
  const NX = (p: number) => nx0 + ((nx1 - nx0) * p) / 100;
  const bM = ease(f, wf(scene, 1, 'one third'), 28);
  const aM = ease(f, wf(scene, 2, 'halfway'), 28);
  const pB = 100 - (100 / 3) * bM;
  const pA = (100 / 3) * aM;
  const o3 = 1 - ease(f, at(scene, 5, 0), 10);
  const o5 = 1 - ease(f, wf(scene, 6, 'eighty', 0, -12), 10);
  const end = lineEnd(scene, 6);
  return (
    <>
      <Cups st={st} ox={79.5} oy={110} s={0.85} c={c} px={2.8} scoop={c} labelSize={60} numB={f >= wf(scene, 0, 'two old') && f < at(scene, 2, 0)} numA={f >= wf(scene, 2, 'one of its own')} />
      <Stage>
        <line x1={nx0} x2={nx1} y1={ny} y2={ny} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        <MarkerA x={NX(pA)} y={ny} />
        <MarkerB x={NX(pB)} y={ny} />
        <SvgText x={NX(pA)} y={ny - 62} color={TEAC}>Cup A</SvgText>
        <SvgText x={NX(pB)} y={ny + 62} color={PURPLE}>Cup B</SvgText>
      </Stage>
      <div style={{ opacity: o3 }}>
        <Text x={1000} y={300} w={420} size={56} weight={900} color={C.green} style={fadeUp(f, wf(scene, 1, 'two thirds'))}>gap × <Tex tex={'\\dfrac23'} size={56} color={C.green} /></Text>
        <Text x={1440} y={300} w={420} size={56} weight={900} color={C.green} style={fadeUp(f, wf(scene, 2, 'one half'))}>gap × <Tex tex={'\\dfrac12'} size={56} color={C.green} /></Text>
        <Eq x={1000} y={455} start={wf(scene, 3, 'one third')} tex={'\\dfrac12 \\times \\dfrac23 = \\dfrac13'} color={PURPLE} />
      </div>
      <Eq x={1000} y={610} start={wf(scene, 4, 'fifty')} tex={'51 - 49 = 2'} />
      <Eq x={1500} y={610} start={wf(scene, 4, 'two or less')} tex={'\\text{gap} \\le 2'} color={PURPLE} />
      <EqS x={1000} y={300} o={(1 - o3) * o5} steps={[
        { tex: '\\dfrac{100}{3 \\times 3 \\times 3}', start: wf(scene, 5, 'one hundred over') },
        { tex: '\\dfrac{100}{3 \\times 3 \\times 3} = \\dfrac{100}{27}', start: wf(scene, 5, 'twenty') },
      ]} />
      <Eq x={1000} y={465} start={wf(scene, 5, 'more than')} tex={'\\approx 3.7 > 2'} color={C.red} o={(1 - o3) * o5} />
      <EqS x={1000} y={300} color={C.green} steps={[
        { tex: '\\dfrac{100}{81} \\approx 1.2', start: wf(scene, 6, 'eighty') },
        { tex: '\\dfrac{100}{81} \\approx 1.2 < 2', start: wf(scene, 6, 'less than') },
      ]} />
      <Pill x={1500} y={335} color={C.green} style={{ opacity: ease(f, wf(scene, 6, 'four rounds', 0, 0, 1), 10), fontSize: 56 }}>4 rounds</Pill>
      <Sequence from={end} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 600;
  const s = 6 * ease(f, 8, at(scene, 0, 0.95) - 8);
  const g = Math.pow(2 / 3, s);
  const pA = 50 - 50 * g;
  const pB = 50 + 50 * g;
  return (
    <>
      <Stage>
        <Line y={y} />
        <line x1={X(50)} x2={X(50)} y1={y - 40} y2={y + 40} stroke={C.ink} strokeWidth={8} />
        <SvgText x={X(50)} y={y + 130} size={52}>50</SvgText>
        <MarkerA x={X(pA)} y={y} />
        <MarkerB x={X(pB)} y={y} />
        <SvgText x={X(pA)} y={y - 62} color={TEAC} anchor="end">Cup A</SvgText>
        <SvgText x={X(pB)} y={y + 62} color={PURPLE} anchor="start">Cup B</SvgText>
      </Stage>
      <Card x={260} y={130} w={900} h={110} start={at(scene, 1, 0.05)} color={PURPLE}>each round: gap × the same number</Card>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rules': Rules,
  'sol1-round1': roundScene(1),
  'sol1-round2': roundScene(2),
  'sol1-rounds3to6': Rounds3to6,
  'sol2-line': Sol2Line,
  'sol2-shrink': Shrink,
  'sol2-goal': Goal,
  'sol2-finish': Finish,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two cups of 100 mL, pour there and back. No round count, no gap, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Pour,', 'Stir,', <span key="r" style={{ color: C.red }}>Repeat</span>]}>
    <svg viewBox="120 90 820 740" style={{ width: '100%', height: '100%' }}>
      <Cup id="ta" cx={AX} layers={[{ L: 100, frac: 0 }]} px={3.6} top={310} />
      <Cup id="tb" cx={BX} layers={[{ L: 100, frac: 1 }]} px={3.6} top={310} />
      <ArrowArc p0={[350, 270]} c={[530, 130]} p1={[710, 270]} color={C.ink} w={16} />
      <text x={530} y={142} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={80} textAnchor="middle" dominantBaseline="central">20 mL</text>
      <ArrowArc p0={[600, 560]} c={[530, 640]} p1={[460, 560]} color={C.ink} w={16} />
      <text x={530} y={700} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={46} textAnchor="middle" dominantBaseline="central">20 mL</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
