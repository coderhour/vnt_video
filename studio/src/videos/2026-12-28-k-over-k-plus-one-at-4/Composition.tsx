import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-k-over-k-plus-one-at-4';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; throws when it is not there. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- maths (same formulas as verify.py) ----------
const Pf = (x: number) => (x ** 3 - 7 * x ** 2 + 18 * x) / 24;
const Patt = (x: number) => x / (x + 1);

// graph pixel map: X = 140 + 190 x, Y = 700 - 420 y; window x in [0, 4.4], y in [0, 1.2]
const GX = (x: number) => 140 + 190 * x;
const GY = (y: number) => 700 - 420 * y;
const mkPath = (fn: (x: number) => number, a: number, b: number, step = 0.02) => {
  const n = Math.ceil((b - a) / step);
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = a + ((b - a) * i) / n;
    return `${i ? 'L' : 'M'} ${GX(x).toFixed(1)} ${GY(fn(x)).toFixed(1)}`;
  }).join(' ');
};
const PATH_PAT = mkPath(Patt, 0, 4.4);
const PATH_P = mkPath(Pf, 0, 4);
const FRAC = ['0', '\\dfrac{1}{2}', '\\dfrac{2}{3}', '\\dfrac{3}{4}'];

const pulseAt = (f: number, a: number, dur = 16) => ((f - a) / dur > 0 && (f - a) / dur < 1 ? Math.sin((Math.PI * (f - a)) / dur) : 0);

type GP = {
  pulses?: (number | undefined)[]; // frame at which dot i pulses
  qGlow?: number; // frame of a glow pulse on the "?"
  qOut?: number; // frame the "?" leaves
  tag?: number; // red dot + "4/5" tag on the dashed curve
  band?: number; // "promised" band over x 0..3
  real?: { start: number; dur: number }; // the real P(x) curve
  line1?: number; // the line y = 1
  ghost?: number; // faint grey dot at (4, 4/5) once the real curve is shown
  end?: number; // (4, 1) dot
  opacity?: number;
};

const Graph: React.FC<GP> = ({ pulses, qGlow, qOut, tag, band, real, line1, ghost, end, opacity = 1 }) => {
  const f = useCurrentFrame();
  const qo = qOut === undefined ? 1 : 1 - ease(f, qOut, 10);
  const qg = qGlow === undefined ? 0 : pulseAt(f, qGlow, 24);
  const rp = real ? ease(f, real.start, real.dur) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity }}>
      <Stage>
        {band !== undefined && <rect x={GX(0)} y={170} width={GX(3) - GX(0)} height={600} rx={18} fill="rgba(12,194,129,0.10)" stroke={C.primary} strokeWidth={4} strokeDasharray="12 10" opacity={ease(f, band, 12)} />}
        {[0, 1, 2, 3, 4].map((t) => (
          <g key={t}>
            <line x1={GX(t)} y1={170} x2={GX(t)} y2={790} stroke={C.line} strokeWidth={3} />
            <text x={GX(t)} y={826} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={48} textAnchor="middle">{t}</text>
          </g>
        ))}
        <line x1={GX(0)} y1={GY(0)} x2={GX(4.4)} y2={GY(0)} stroke={C.muted} strokeWidth={4} />
        <line x1={GX(0)} y1={170} x2={GX(0)} y2={790} stroke={C.muted} strokeWidth={4} />
        <text x={GX(0) - 24} y={GY(1) + 16} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={48} textAnchor="end">1</text>
        {line1 !== undefined && <line x1={GX(0)} y1={GY(1)} x2={GX(4.4)} y2={GY(1)} stroke={C.green} strokeWidth={5} strokeDasharray="14 10" opacity={ease(f, line1, 12)} />}
        <path d={PATH_PAT} fill="none" stroke="#a3a9b8" strokeWidth={6} strokeDasharray="16 12" strokeLinecap="round" />
        {real && rp > 0 && <path d={PATH_P} fill="none" stroke={C.violet} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - rp} />}
        <g opacity={qo}>
          <line x1={GX(4)} y1={170} x2={GX(4)} y2={790} stroke={C.violet} strokeWidth={5} strokeDasharray="4 14" strokeLinecap="round" opacity={0.6} />
          <circle cx={GX(4)} cy={322} r={30 + 5 * qg} fill={C.card} stroke={C.violet} strokeWidth={6 + 3 * qg} />
          <text x={GX(4)} y={324} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={60} textAnchor="middle" dominantBaseline="central">?</text>
        </g>
        {tag !== undefined && <circle cx={GX(4)} cy={GY(4 / 5)} r={14 * pop(f, tag)} fill={C.red} stroke="#fff" strokeWidth={4} />}
        {ghost !== undefined && <circle cx={GX(4)} cy={GY(4 / 5)} r={13 * pop(f, ghost)} fill="#c9cdd8" stroke="#fff" strokeWidth={4} />}
        {end !== undefined && <circle cx={GX(4)} cy={GY(1)} r={18 * pop(f, end)} fill={C.violet} stroke="#fff" strokeWidth={4} />}
        {FRAC.map((_, k) => {
          const pu = pulses && pulses[k] !== undefined ? pulseAt(f, pulses[k] as number, 18) : 0;
          return (
            <g key={k}>
              {pu > 0 && <circle cx={GX(k)} cy={GY(Patt(k))} r={22 + 34 * pu} fill="none" stroke={C.primary} strokeWidth={7} opacity={1 - pu * 0.5} />}
              <circle cx={GX(k)} cy={GY(Patt(k))} r={15 + 8 * pu} fill={C.primary} stroke="#fff" strokeWidth={4} />
            </g>
          );
        })}
      </Stage>
      {FRAC.map((t, k) => (
        <div key={k} style={{ position: 'absolute', left: GX(k) + 18, top: k === 0 ? GY(0) + 6 : GY(Patt(k)) + 14, color: C.primary, whiteSpace: 'nowrap' }}>
          <Tex tex={t} size={48} color="#0a9a66" />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 445, top: 565, whiteSpace: 'nowrap' }}>
        <Tex tex="y = \dfrac{x}{x+1}" size={48} color="#8a91a0" />
      </div>
      {tag !== undefined && (
        <div style={{ position: 'absolute', left: GX(4) + 24, top: GY(4 / 5) + 12, whiteSpace: 'nowrap', opacity: ease(f, tag, 10) }}>
          <Tex tex="\dfrac{4}{5}" size={56} color={C.red} />
        </div>
      )}
      {band !== undefined && (
        <div style={{ position: 'absolute', left: GX(0) + 20, top: 175, fontSize: 48, fontWeight: 900, color: C.primary, opacity: ease(f, band, 12) }}>promised</div>
      )}
    </div>
  );
};

// ---------- helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; center?: boolean; op?: number; res?: string; resAt?: number }> = ({ y, tex, start, res = '', resAt = 0, x = 120, size = 52, color = C.ink, out, center = false, op = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const o = p * op * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - p) * 24}px)` }}>
      <Tex tex={f >= resAt ? tex + res : tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = C.green }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; border?: string; children: React.ReactNode }> = ({ x, y, start, color = C.ink, border = C.line, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `5px solid ${border}`, borderRadius: 24, padding: '8px 30px', fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const CHOICES = ['\\dfrac{3}{5}', '\\dfrac{4}{5}', '1', '\\dfrac{6}{5}', '\\dfrac{5}{4}'];
const ChoiceChip: React.FC<{ i: number; x: number; y: number; start: number; w?: number; hl?: number }> = ({ i, x, y, start, w = 266, hl }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 144, boxSizing: 'border-box', border: `5px solid ${C.violet}${hl === undefined ? '00' : Math.round(255 * pulseAt(f, hl, 40)).toString(16).padStart(2, '0')}`, ...fadeUp(f, start, 10), background: C.card, borderRadius: 18, padding: '0 24px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <span style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
      <Tex tex={CHOICES[i]} size={48} />
    </div>
  );
};

const QROWS = ['\\text{Polynomial } P(x),\\; \\text{degree} \\le 3', 'P(k) = \\dfrac{k}{k+1},\\;\\; k = 0, 1, 2, 3', 'P(4) = \\,?'];
const VROWS = ['\\text{Polynomial } P(x),\\; \\text{degree} \\le 4', 'P(k) = \\dfrac{k}{k+1},\\;\\; k = 0, 1, \\dots, 4', 'P(5) = \\,?'];
const QCard: React.FC<{ x: number; y: number; w: number; rows: string[]; starts: number[]; size?: number; h?: number; hl?: number[] }> = ({ x, y, w, rows, starts, size = 52, h, hl }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '14px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', flexDirection: 'column', gap: 4 }}>
      {rows.map((r, i) => (
        <div key={i} style={{ whiteSpace: 'nowrap', minHeight: size * 1.6, display: 'flex', alignItems: 'center', margin: '0 -18px', padding: '0 18px', borderRadius: 18, background: hl ? `rgba(123,97,255,${0.16 * ease(f, hl[i], 10)})` : undefined, ...fadeUp(f, starts[i]) }}>
          <Tex tex={r} size={size} color={i === rows.length - 1 ? C.violet : C.ink} />
        </div>
      ))}
    </div>
  );
};

// ---------- difference table (staggered cells) ----------
type TCell = { r: number; j: number; v: number; s: number; color?: string; conn?: number };
const fmt = (v: number) => (v < 0 ? `−${-v}` : `${v}`);

const Tab: React.FC<{ cells: TCell[]; ox: number; oy: number; cw: number; rh: number; size?: number; rings?: { r: number; j: number; color: string; start: number }[] }> = ({ cells, ox, oy, cw, rh, size = 64, rings = [] }) => {
  const f = useCurrentFrame();
  const X = (r: number, j: number) => ox + (j + r / 2) * cw;
  const Y = (r: number) => oy + r * rh;
  return (
    <Stage>
      {cells.map((c, i) => {
        const o = ease(f, c.s, 12);
        const oc = ease(f, c.conn ?? c.s, 12);
        return (
          <g key={i}>
            {c.r > 0 && oc > 0 && (
              <g stroke={C.muted} strokeWidth={3} opacity={0.65 * oc}>
                <line x1={X(c.r - 1, c.j) + 8} y1={Y(c.r - 1) + size * 0.5} x2={X(c.r, c.j) - 14} y2={Y(c.r) - size * 0.58} />
                <line x1={X(c.r - 1, c.j + 1) - 8} y1={Y(c.r - 1) + size * 0.5} x2={X(c.r, c.j) + 14} y2={Y(c.r) - size * 0.58} />
              </g>
            )}
            {o > 0 && (
              <text x={X(c.r, c.j)} y={Y(c.r)} opacity={o} fill={c.color ?? C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">
                {fmt(c.v)}
              </text>
            )}
          </g>
        );
      })}
      {rings.map((g, i) => (
        <ellipse key={i} cx={X(g.r, g.j)} cy={Y(g.r)} rx={size * 0.95} ry={size * 0.72} fill="none" stroke={g.color} strokeWidth={8} opacity={ease(f, g.start, 10)} />
      ))}
    </Stage>
  );
};

// the main table geometry (sol1-table / sol1-extend): columns k = 0..4
const OX = 420, CW = 200, OY = 240, RH = 105;
const TX = (r: number, j: number) => OX + (j + r / 2) * CW;
const TY = (r: number) => OY + r * RH;
const ROWS = [[0, 6, 8, 9], [6, 2, 1], [-4, -1], [3]];

const Sum: React.FC<{ r: number; j: number; tex: string; start: number; out?: number; color?: string }> = ({ r, j, tex, start, out, color = C.muted }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: TX(r, j) + 76, top: TY(r) - 33, whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={tex} size={52} color={color} />
    </div>
  );
};

const Header: React.FC<{ xs: { x: number; s: number }[] }> = ({ xs }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: TY(0) - 95, fontSize: 48, fontWeight: 800, color: C.muted }}>k</div>
      {xs.map(({ x, s }) => (
        <div key={x} style={{ position: 'absolute', left: TX(0, x) - 30, width: 60, textAlign: 'center', top: TY(0) - 95, fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, s, 10) }}>{x}</div>
      ))}
    </>
  );
};

const RowLabel = () => (
  <div style={{ position: 'absolute', left: 90, top: TY(0) - 34 }}>
    <Tex tex="12P(k)" size={52} color={C.violet} />
  </div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tag = wf(scene, 0, 'four over five');
  const sp = pop(f, wf(scene, 0, 'trap'));
  return (
    <>
      <Graph pulses={[undefined, undefined, undefined, wf(scene, 0, 'three over four')]} qGlow={wf(scene, 0, 'then')} tag={tag} />
      {sp > 0 && (
        <div style={{ position: 'absolute', left: 1230, top: 330, background: C.red, color: '#fff', borderRadius: 999, padding: '10px 54px', fontSize: 96, fontWeight: 900, transform: `scale(${sp}) rotate(-8deg)`, boxShadow: '0 10px 30px rgba(239,67,67,0.3)' }}>
          trap
        </div>
      )}
    </>
  );
};

// question card and choices: all there from the first frame, lit as they are read
const Panel: React.FC<{ hl: number[]; choices?: number[] }> = ({ hl, choices = [] }) => (
  <>
    <QCard x={1040} y={125} w={830} size={48} rows={QROWS} starts={[-20, -20, -20]} hl={hl} />
    {CHOICES.map((_, i) => <ChoiceChip key={i} i={i} x={1040 + (i % 3) * 282} y={510 + Math.floor(i / 3) * 160} start={-20} hl={choices[i]} />)}
  </>
);

const Question: SceneComponent = ({ scene }) => (
  <>
    <Graph />
    <Panel
      hl={[wf(scene, 0, 'p of x'), wf(scene, 1, 'p of k'), wf(scene, 2, 'what is')]}
      choices={[wf(scene, 3, 'choice a'), wf(scene, 3, 'choice b'), wf(scene, 3, 'choice c'), wf(scene, 4, 'choice d'), wf(scene, 4, 'choice e')]}
    />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const t = [wf(scene, 0, 'p zero', 1), wf(scene, 0, 'one over two'), wf(scene, 0, 'two over three'), wf(scene, 0, 'three over four')];
  return (
    <>
      <Graph pulses={t} band={wf(scene, 1, 'promised')} qGlow={wf(scene, 1, 'what p does')} />
      <Panel hl={[wf(scene, 1, 'degree'), t[0], wf(scene, 1, 'what p does')]} />
    </>
  );
};

const makePause = (hint?: string, variant = false): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? (
        <QCard x={80} y={150} w={1100} size={56} rows={VROWS} starts={[0, 0, 0]} />
      ) : (
        <>
          <QCard x={80} y={130} w={1100} size={56} rows={QROWS} starts={[0, 0, 0]} />
          {[0, 1, 2, 3, 4].map((i) => <ChoiceChip key={i} i={i} x={80 + (i % 3) * 370} y={520 + Math.floor(i / 3) * 160} start={0} w={350} />)}
        </>
      )}
      {hint && (
        <div style={{ position: 'absolute', left: 80, top: 560, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 26, padding: '14px 36px', fontSize: 56, fontWeight: 900, color: C.violet, ...fadeUp(f, 20) }}>
          {hint}
        </div>
      )}
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

// ---- solution 1 ----
const Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sqs = [1, 4, 9, 16, 25];
  const d1 = [3, 5, 7, 9];
  const t1 = sq(scene, 1, 'one four nine sixteen twenty');
  const t2 = sq(scene, 2, 'three five seven nine');
  const t3 = sq(scene, 3, 'two two two');
  const cells: TCell[] = [
    ...sqs.map((v, j) => ({ r: 0, j, v, s: t1[j] })),
    ...d1.map((v, j) => ({ r: 1, j, v, s: t2[j] })),
    ...[2, 2, 2].map((v, j) => ({ r: 2, j, v, s: t3[j], color: C.green })),
  ];
  return (
    <>
      <Text x={120} y={120} w={1500} size={60} weight={900} color={C.violet} style={fadeUp(f, 4)}>A difference table: subtract, row by row</Text>
      <Tab cells={cells} ox={330} oy={285} cw={200} rh={115} size={64} rings={[0, 1, 2].map((j) => ({ r: 2, j, color: C.green, start: t3[2] + 6 }))} />
      <Text x={1380} y={232} w={500} size={48} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 1, 'squares'))}>squares</Text>
      <Text x={1380} y={347} w={500} size={48} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 2, 'subtract'))}>subtract neighbors</Text>
      <Text x={1380} y={462} w={500} size={48} weight={800} color={C.green} style={fadeUp(f, wf(scene, 3, 'constant'))}>constant!</Text>
      <Chip x={120} y={600} start={wf(scene, 4, 'each subtraction')} color={C.violet} border={C.violet}>degree 2 {'→'} row 2 constant</Chip>
      <Chip x={120} y={710} start={wf(scene, 4, 'degree three')} color={C.violet} border={C.violet}>degree 3 {'→'} row 3 constant</Chip>
      <Text x={1000} y={725} w={880} size={48} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 4, 'gives a constant'))}>degree at most 3: still constant</Text>
    </>
  );
};

const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tw = pop(f, wf(scene, 0, 'twelve'));
  const r0 = sq(scene, 1, 'zero six eight nine', 'equal');
  const r1 = sq(scene, 2, 'six two one');
  const r2 = sq(scene, 3, 'four one');
  const tMinus = wf(scene, 4, 'minus');
  const tThree = wf(scene, 4, 'is three', 1);
  const tCons = wf(scene, 4, 'constant');
  const cells: TCell[] = [
    ...ROWS[0].map((v, j) => ({ r: 0, j, v, s: r0[j] })),
    ...ROWS[1].map((v, j) => ({ r: 1, j, v, s: r1[j] })),
    ...ROWS[2].map((v, j) => ({ r: 2, j, v, s: r2[j] })),
    { r: 3, j: 0, v: 3, s: tThree, color: ease(f, tCons, 10) > 0.5 ? C.green : C.ink },
  ];
  return (
    <>
      <Header xs={[0, 1, 2, 3, 4].map((x) => ({ x, s: -20 }))} />
      <div style={{ opacity: ease(f, wf(scene, 1, 'twelve times'), 10) }}><RowLabel /></div>
      {tw > 0 && (
        <div style={{ position: 'absolute', left: 1430, top: 180, background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 84, fontWeight: 900, transform: `scale(${tw})`, boxShadow: '0 10px 30px rgba(123,97,255,0.3)' }}>
          {'×'} 12
        </div>
      )}
      <Tab cells={cells} ox={OX} oy={OY} cw={CW} rh={RH} rings={[{ r: 3, j: 0, color: C.green, start: tCons }]} />
      {[1, 2, 3].map((j) => (
        <div key={j}>
          <Eq x={1390} y={185 + j * 145} start={4} tex={FRAC[j]} />
          <Eq x={1450} y={218 + j * 145} start={wf(scene, 0, 'twelve')} tex="\times 12" res={` = ${ROWS[0][j]}`} resAt={r0[j]} />
        </div>
      ))}
      <Eq x={120} y={690} start={tMinus} size={56} tex="-1 - (-4)" res=" = 3" resAt={tThree} />
      <Text x={TX(3, 0) + 90} y={TY(3) - 32} w={600} size={48} weight={900} color={C.green} style={fadeUp(f, tCons)}>constant</Text>
    </>
  );
};

const Extend: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const base: TCell[] = ROWS.flatMap((row, r) => row.map((v, j) => ({ r, j, v, s: -20, color: r === 3 ? C.green : C.ink })));
  const t0 = wf(scene, 0, 'another three');
  const t1 = sq(scene, 1, 'two three');
  const tPlus = sq(scene, 1, 'plus plus');
  const t2 = wf(scene, 2, 'twelve', 0, 0, 0);
  const g = (r: number, j: number, v: number, s: number, color = C.violet, conn?: number): TCell => ({ r, j, v, s, color, conn });
  const nw: TCell[] = [
    g(3, 1, 3, t0 + 6, C.green),
    g(2, 2, 2, t1[0], C.violet, tPlus[0]),
    g(1, 3, 3, t1[1], C.violet, tPlus[1]),
    g(0, 4, 12, t2, C.violet, t2 - 10),
  ];
  const tG = wf(scene, 5, 'below one');
  const gv = ease(f, tG - 6, 10);
  const tv = 1 - gv;
  const tAns = wf(scene, 4, 'answer is c', 2);
  const tReal = wf(scene, 5, 'but p climbs');
  const tOne = wf(scene, 5, 'all the way');
  return (
    <>
      <div style={{ opacity: tv }}>
        <Header xs={[0, 1, 2, 3, 4].map((x) => ({ x, s: -20 }))} />
        <RowLabel />
        <Tab cells={[...base, ...nw]} ox={OX} oy={OY} cw={CW} rh={RH} />
        <Sum r={2} j={2} tex="-1 + 3 = 2" start={tPlus[0] - 4} />
        <Sum r={1} j={3} tex="1 + 2 = 3" start={tPlus[1] - 4} />
        <Sum r={0} j={4} tex="9 + 3 = 12" start={t2 - 6} />
        <Eq x={120} y={695} start={wf(scene, 2, 'so twelve')} size={60} color={C.violet} tex="12\,P(4) = 12" />
        <Eq x={700} y={665} start={wf(scene, 3, 'divide')} size={60} color={C.violet} tex="P(4) = \dfrac{12}{12}" res=" = 1" resAt={wf(scene, 3, 'is one')} />
      </div>
      <Graph opacity={gv} line1={tG} ghost={tReal} real={{ start: tReal, dur: 50 }} qOut={tG - 16} end={tOne + 10} />
      <div style={{ opacity: gv }}>
        <Eq x={1075} y={250} start={tG} size={60} color="#8a91a0" tex="\dfrac{k}{k+1} < 1" />
        <Eq x={1075} y={440} start={tOne} size={72} color={C.violet} tex="P(4) = 1" />
      </div>
      <Answer x={1700} y={700} value="C" start={tAns} chime={CHIME} />
    </>
  );
};

// ---- solution 2 ----
const SLOT_X = (i: number) => 480 + i * 330;
const FACTORS = ['x', '(x-1)', '(x-2)', '(x-3)'];
const SolQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tR = wf(scene, 4, 'each root');
  const tCoef = wf(scene, 5, 'number c', 1);
  const tFac = [wf(scene, 5, 'times x', 1), wf(scene, 5, 'x minus one'), wf(scene, 5, 'x minus two'), wf(scene, 5, 'x minus three')];
  return (
    <>
      <Eq y={105} start={wf(scene, 0, 'at each')} size={56} tex="(k+1)\,P(k) = (k+1)\cdot\dfrac{k}{k+1}" />
      <Eq y={235} start={wf(scene, 0, 'just k')} size={56} color={C.green} tex="\dfrac{\cancel{(k+1)}\,k}{\cancel{k+1}} = k" />
      <Eq y={410} start={wf(scene, 1, 'q of x')} size={56} color={C.violet} tex="Q(x) = (x+1)\,P(x) - x" />
      <Eq y={515} start={wf(scene, 2, 'q is zero')} size={56} tex="Q(k) = k - k = 0 \text{ for } k = 0, 1, 2, 3" />
      <Chip x={1180} y={405} start={wf(scene, 3, 'degree')} color={C.violet} border={C.violet}><Tex tex="\text{degree} \le 3 + 1 = 4" size={52} color={C.violet} /></Chip>
      <div style={{ position: 'absolute', left: 120, top: 640, whiteSpace: 'nowrap', opacity: ease(f, wf(scene, 4, 'each root'), 12) }}>
        <Tex tex="Q(x) =" size={56} color={C.violet} />
      </div>
      <div style={{ position: 'absolute', left: 375, top: 640, whiteSpace: 'nowrap', opacity: ease(f, tCoef, 12) }}>
        <Tex tex="c" size={56} color={C.violet} />
      </div>
      {[0, 1, 2, 3].map((i) => {
        const pr = ease(f, tR + 14 + i * 14, 10);
        const fl = ease(f, tFac[i], 10);
        return (
          <div key={i} style={{ position: 'absolute', left: SLOT_X(i), top: 630, width: 290, height: 100, boxSizing: 'border-box', border: `5px dashed ${C.violet}`, borderRadius: 24, opacity: ease(f, wf(scene, 4, 'each root'), 12), display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>
            <div style={{ position: 'absolute', opacity: pr * (1 - fl), transform: `translateY(${(1 - pr) * -30}px)` }}><Tex tex={`x = ${i}`} size={56} color={C.violet} /></div>
            <div style={{ position: 'absolute', opacity: fl }}><Tex tex={FACTORS[i]} size={56} /></div>
          </div>
        );
      })}
    </>
  );
};

const SolC: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sg = pop(f, wf(scene, 2, 'multiply'));
  return (
    <>
      <Eq y={140} start={wf(scene, 0, 'put in')} size={56} tex="Q(-1) = (-1+1)\,P(-1) - (-1)" />
      <Eq y={245} start={wf(scene, 0, 'drops out')} size={56} color={C.violet} tex="(-1+1)\,P(-1) = 0\cdot P(-1) = 0" />
      <Eq y={350} start={wf(scene, 1, 'zero minus')} size={56} tex="0 - (-1)" res=" = 1" resAt={wf(scene, 1, 'is one')} />
      <Eq y={455} start={wf(scene, 1, 'so q')} size={56} tex="Q(-1) = 1" />
      <Eq y={560} start={wf(scene, 2, 'negative one')} size={56} color={C.violet} tex="Q(-1) = c\,(-1)(-2)(-3)(-4)" />
      <Eq y={665} start={wf(scene, 2, 'multiply')} size={56} tex="(-1)(-2)(-3)(-4) = 24" />
      {sg > 0 && (
        <div style={{ position: 'absolute', left: 1000, top: 670, background: C.green, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 52, fontWeight: 900, transform: `scale(${sg})`, transformOrigin: 'left center' }}>
          4 negatives {'→'} +
        </div>
      )}
      <Eq x={1250} y={140} start={wf(scene, 3, 'twenty-four c')} size={60} tex="24c = 1" />
      <Eq x={1260} y={277} start={wf(scene, 3, 'and c is', 2)} size={72} color={C.green} tex="c = \dfrac{1}{24}" />
      <Boxed x={1230} y={255} w={330} h={222} start={wf(scene, 3, 'and c is', 2) + 6} />
    </>
  );
};

const SolFour: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = wf(scene, 3, 'so p of four', 3);
  const tEnd = lineEnd(scene, 3);
  return (
    <>
      <Eq y={135} start={wf(scene, 0, 'put in')} size={56} tex="Q(4) = c\,(4)(3)(2)(1)" color={C.violet} />
      <Eq y={235} start={wf(scene, 0, 'four times three')} size={56} tex="4\cdot3\cdot2\cdot1" res=" = 24" resAt={wf(scene, 0, 'is twenty')} />
      <Eq y={335} start={wf(scene, 1, 'twenty-four over')} size={60} tex="Q(4) = \dfrac{24}{24}" res=" = 1" resAt={wf(scene, 1, 'is one')} />
      <Eq y={505} start={wf(scene, 2, 'that means')} size={56} tex="(4+1)\,P(4) - 4 = 1" />
      <Eq y={605} start={wf(scene, 2, 'five times')} size={56} tex="5\,P(4) - 4 = 1" />
      <Eq y={700} start={wf(scene, 3, 'five times')} size={56} tex="5\,P(4) = 5" />
      <Eq x={760} y={700} start={t3} size={64} color={C.green} tex="P(4) = 1" />
      <Sequence from={tEnd} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <div style={{ position: 'absolute', left: 1130, top: 190, width: 740, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 28, padding: '14px 36px', boxSizing: 'border-box', ...fadeUp(f, wf(scene, 4, 'pick this')) }}>
        <div style={{ fontSize: 48, fontWeight: 900, color: C.violet, lineHeight: 1.3 }}>Tip: one multiplier clears the fraction</div>
        <div style={{ marginTop: 14, opacity: ease(f, wf(scene, 4, 'clears'), 12) }}>
          <Tex tex="P(k) = \dfrac{k}{k+1}" size={52} />
          <div style={{ marginTop: 10 }}><Tex tex="\Rightarrow \text{ multiply by } k+1" size={52} /></div>
        </div>
      </div>
    </>
  );
};

// ---- traps ----
const MiniAxis: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start + 8, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 190, height: 230, opacity: o }}>
      <svg width={60} height={230} viewBox="0 0 60 230">
        <line x1={20} y1={0} x2={20} y2={230} stroke={C.muted} strokeWidth={4} />
        <circle cx={20} cy={150} r={13} fill="#a3a9b8" />
        <circle cx={20} cy={38} r={13} fill={C.violet} />
      </svg>
      <div style={{ position: 'absolute', left: 50, top: 90 }}><Tex tex="\dfrac{4}{5}" size={48} color="#8a91a0" /></div>
      <div style={{ position: 'absolute', left: 50, top: 8 }}><Tex tex="1" size={48} color={C.violet} /></div>
    </div>
  );
};

const TrapCard: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; tag: string; note: string; tex: string; tex2?: string; children?: React.ReactNode }> = ({ x, y, w = 840, h = 335, start, tag, note, tex, tex2, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, boxShadow: '0 8px 24px rgba(239,67,67,0.12)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 24, top: 14, background: C.red, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 48, fontWeight: 900 }}>{tag}</div>
      <div style={{ position: 'absolute', left: 132, top: 14, fontSize: 48, fontWeight: 800, color: C.red, whiteSpace: 'nowrap' }}>{note}</div>
      <div style={{ position: 'absolute', left: 30, top: tex2 ? 80 : 130, whiteSpace: 'nowrap' }}><Tex tex={tex} size={52} /></div>
      {tex2 && <div style={{ position: 'absolute', left: 30, top: 218, whiteSpace: 'nowrap' }}><Tex tex={tex2} size={52} /></div>}
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => (
  <>
    <TrapCard x={80} y={130} h={320} start={wf(scene, 0, 'choice b')} tag="B" note="trusting the pattern" tex="P(4) = \dfrac{4}{5}">
      <MiniAxis x={650} y={74} start={wf(scene, 0, 'trusting')} />
    </TrapCard>
    <TrapCard x={980} y={130} h={320} start={wf(scene, 1, 'choice e')} tag="E" note="the fraction upside down" tex="k = 4:\;\; \dfrac{k+1}{k} = \dfrac{5}{4}" />
    <TrapCard x={80} y={465} h={370} start={wf(scene, 2, 'choice a')} tag="A" note="if c has the wrong sign" tex="c = -\dfrac{1}{24} \Rightarrow Q(4) = -1" tex2="5P(4) = 3 \Rightarrow P(4) = \dfrac{3}{5}" />
    <TrapCard x={980} y={465} h={370} start={wf(scene, 3, 'choice d')} tag="D" note="if you add back 5, not 4" tex="5P(4) = 1 + 5 = 6 \Rightarrow \dfrac{6}{5}" />
  </>
);

// ---- variant ----
const Variant: SceneComponent = ({ scene }) => (
  <QCard x={240} y={190} w={1440} size={84} rows={VROWS} starts={[-20, scene.lines[1].from + 4, wf(scene, 1, 'find p of five')]} />
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flip = pop(f, wf(scene, 1, 'negatives'));
  return (
    <>
      <Eq y={130} start={wf(scene, 0, 'same helper')} size={52} tex="Q(x) = (x+1)P(x) - x = c\,x(x-1)(x-2)(x-3)(x-4)" />
      <Eq y={230} start={wf(scene, 1, 'q of negative one')} size={52} tex="Q(-1) = 1" />
      <Eq y={325} start={wf(scene, 1, 'five negatives')} size={52} tex="(-1)(-2)(-3)(-4)(-5)" res=" = -120" resAt={wf(scene, 1, 'make negative')} />
      {flip > 0 && (
        <div style={{ position: 'absolute', left: 1040, top: 324, background: C.red, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 48, fontWeight: 900, transform: `scale(${flip})`, transformOrigin: 'left center' }}>
          5 negatives {'→'} {'−'}
        </div>
      )}
      <Eq y={425} start={wf(scene, 2, 'so c')} size={52} tex="-120\,c = 1 \Rightarrow c = -\dfrac{1}{120}" color={C.violet} />
      <Eq y={560} start={wf(scene, 3, 'at five')} size={52} tex="5\cdot4\cdot3\cdot2\cdot1" res=" = 120" resAt={wf(scene, 3, 'positive')} />
      <Eq y={665} start={wf(scene, 3, 'q of five')} size={52} tex="Q(5) = 120\cdot\left(-\dfrac{1}{120}\right) = -1" />
      <Eq x={1100} y={435} start={wf(scene, 4, 'six times')} size={52} tex="6P(5) - 5 = -1" />
      <Eq x={1100} y={530} start={wf(scene, 4, 'six times', 0, 0, 1)} size={52} tex="6P(5) = 4" />
      <Eq x={1100} y={635} start={wf(scene, 5, 'four over six')} size={60} color={C.green} tex="P(5) = \dfrac{4}{6}" res=" = \dfrac{2}{3}" resAt={wf(scene, 5, 'two over three')} />
      <AnswerTex x={1720} y={700} start={lineEnd(scene, 5)} />
    </>
  );
};

const AnswerTex: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 130, top: y - 115, width: 260, height: 230, borderRadius: 48, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="\dfrac{2}{3}" size={70} color="#fff" />
        </div>
      )}
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Graph line1={wf(scene, 0, 'matching')} real={{ start: wf(scene, 0, 'matching'), dur: 45 }} end={wf(scene, 0, 'degree') } qOut={0} />
      <Text x={1075} y={150} w={800} size={60} weight={900} color={C.violet} style={fadeUp(f, wf(scene, 0, 'the degree'))}>The degree decides</Text>
      <Eq x={1075} y={300} start={wf(scene, 1, 'build a helper')} size={52} tex="Q(x) = (x+1)P(x) - x" />
      <Boxed x={1050} y={270} w={800} h={150} start={wf(scene, 1, 'build a helper') + 8} color={C.violet} />
      <Eq x={1075} y={470} start={wf(scene, 1, 'zero at every')} size={52} color={C.green} tex="\text{zero at every known input}" />
      <Eq x={1075} y={590} start={wf(scene, 1, 'one extra')} size={52} color={C.green} tex="x = -1 \text{ gives } c" />
      <SignOff start={wf(scene, 2, 'you have')} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(),
  'sol1-idea': Idea,
  'sol1-table': SolTable,
  'sol1-extend': Extend,
  'sol2-q': SolQ,
  'sol2-c': SolC,
  'sol2-four': SolFour,
  traps: Traps,
  variant: Variant,
  try2: makePause('sign of c?', true),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the four labelled dots, the dashed curve up to x = 3 and a big "?" at x = 4. No P curve, no answer.
const TX_ = (x: number) => 50 + 130 * x;
const TY_ = (y: number) => 520 - 360 * y;
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Next in', <span style={{ color: C.red }}>Line?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <line x1={50} y1={TY_(0)} x2={650} y2={TY_(0)} stroke={C.muted} strokeWidth={6} />
      <line x1={50} y1={60} x2={50} y2={560} stroke={C.muted} strokeWidth={6} />
      <path d={Array.from({ length: 60 }, (_, i) => { const x = (i * 3) / 59; return `${i ? 'L' : 'M'} ${TX_(x)} ${TY_(Patt(x))}`; }).join(' ')} fill="none" stroke="#a3a9b8" strokeWidth={9} strokeDasharray="22 16" strokeLinecap="round" />
      <line x1={TX_(4)} y1={170} x2={TX_(4)} y2={560} stroke={C.violet} strokeWidth={7} strokeDasharray="4 18" strokeLinecap="round" opacity={0.6} />
      <circle cx={TX_(4)} cy={170} r={86} fill="#fff" stroke={C.violet} strokeWidth={12} />
      <text x={TX_(4)} y={172} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={140} textAnchor="middle" dominantBaseline="central">?</text>
      {[0, 1, 2, 3].map((k) => (
        <circle key={k} cx={TX_(k)} cy={TY_(Patt(k))} r={24} fill={C.primary} stroke="#fff" strokeWidth={6} />
      ))}
      {[['0', 0], ['1/2', 1], ['2/3', 2], ['3/4', 3]].map(([t, k]) => (
        <text key={t} x={TX_(Number(k)) + 6} y={TY_(Patt(Number(k))) + 72} fill="#0a9a66" fontFamily={NUNITO} fontWeight={900} fontSize={54} textAnchor="middle">{t}</text>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
