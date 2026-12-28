import { useCurrentFrame, staticFile } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-six-kids-pointing-no-match';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;

// ---------- word timing (words.json) ----------
const WS = (s: Scene, i: number): [string, number][] => {
  const row = Object.entries(WORDS).find(([k]) => k === `${s.id}:${i}`);
  if (!row) throw new Error(`no words for ${s.id}:${i}`);
  return row[1].flatMap((p) => String(p[0]).split('-').map((w): [string, number] => [w, Number(p[1])]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (skip = word of the phrase, nth = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

// ---------- the ring of six ----------
const P6: Pt[] = [[560, 190], [785, 320], [785, 580], [560, 710], [335, 580], [335, 320]];
const NAMES = ['Ava', 'Ben', 'Cal', 'Dot', 'Eli', 'Fay'];
const FC = [C.violet, C.blue, C.amber, '#e056a0', C.primary, '#14a3b8'];
const GREY = '#7d8597';
const MATCH = C.green;
const R0 = 54;

const O_NONE = [2, 0, 4, 1, 5, 3];
const O_ONE = [1, 0, 4, 2, 5, 3];
const O_TWO = [1, 0, 3, 2, 0, 2];
const O_THREE = [1, 0, 3, 2, 5, 4];
const O_CW = [1, 2, 3, 4, 5, 0];
const O_CCW = [5, 0, 1, 2, 3, 4];

const pairsOf = (n: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) out.push([i, j]);
  return out;
};
const PAIR_NAMES = pairsOf(6).map(([i, j]) => 'ABCDEF'[i] + 'ABCDEF'[j]);

const arc = (a: Pt, b: Pt, curv: number, r: number) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const m: Pt = [(a[0] + b[0]) / 2 - (dy / L) * curv, (a[1] + b[1]) / 2 + (dx / L) * curv];
  const dir = (p: Pt, q: Pt) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  };
  const d0 = dir(a, m);
  const d1 = dir(b, m);
  const s: Pt = [a[0] + d0[0] * r, a[1] + d0[1] * r];
  const e: Pt = [b[0] + d1[0] * (r + 3), b[1] + d1[1] * (r + 3)];
  return { s, m, e };
};

/** A pointing arrow: curved, from child a to child b (disc centres). */
const Arrow: React.FC<{ a: Pt; b: Pt; color?: string; p?: number; dash?: boolean; o?: number; w?: number; curv?: number; r?: number; shake?: number }> = ({
  a, b, color = GREY, p = 1, dash = false, o = 1, w = 8, curv = 56, r = R0, shake = 0,
}) => {
  if (p <= 0 || o <= 0) return null;
  const { s, m, e } = arc(a, b, curv, r);
  const ang = Math.atan2(e[1] - m[1], e[0] - m[0]);
  const hs = w * 3 + 6;
  const hp = (k: number): string => [e[0] - hs * Math.cos(ang + k), e[1] - hs * Math.sin(ang + k)].join(' ');
  const headO = dash ? 1 : Math.max(0, Math.min(1, (p - 0.8) / 0.2));
  return (
    <g opacity={dash ? o * p : o} transform={`translate(${shake} 0)`}>
      <path d={`M ${s.join(' ')} Q ${m.join(' ')} ${e.join(' ')}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={dash ? undefined : 1} strokeDasharray={dash ? '14 11' : 1} strokeDashoffset={dash ? 0 : 1 - p} />
      <path d={`M ${hp(0.5)} L ${e.join(' ')} L ${hp(-0.5)} Z`} fill={color} stroke={color} strokeWidth={3} strokeLinejoin="round" opacity={headO} />
    </g>
  );
};

const arcMid = (a: Pt, b: Pt, curv = 56, r = R0): Pt => {
  const { s, m, e } = arc(a, b, curv, r);
  return [(s[0] + 2 * m[0] + e[0]) / 4, (s[1] + 2 * m[1] + e[1]) / 4];
};

const Chord: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; o?: number; p?: number }> = ({ a, b, color = GREY, w = 6, o = 1, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;

/** One arrow per child (out[i] = who i points at, -1 = none). A match (both ways) is green. */
const Outcome: React.FC<{ out: number[]; p?: number | number[]; o?: number; w?: number; dim?: number[]; skip?: number[]; base?: string; r?: number; curv?: number }> = ({
  out, p = 1, o = 1, w = 8, dim = [], skip = [], base = GREY, r = R0, curv = 56,
}) => (
  <>
    {out.map((t, i) => {
      if (t < 0 || skip.includes(i)) return null;
      const match = out[t] === i;
      const faded = dim.includes(i) || dim.includes(t);
      return <Arrow key={i} a={P6[i]} b={P6[t]} color={match ? MATCH : base} p={Array.isArray(p) ? p[i] : p} o={o * (faded ? 0.22 : 1)} w={match ? w + 2 : w} r={r} curv={curv} />;
    })}
  </>
);

const Friend: React.FC<{ p: Pt; name: string; color: string; o?: number; hl?: boolean; r?: number; size?: number }> = ({ p, name, color, o = 1, hl = false, r = R0, size = 48 }) => (
  <g opacity={o}>
    {hl && <circle cx={p[0]} cy={p[1]} r={r + 12} fill="none" stroke={color} strokeWidth={6} opacity={0.5} />}
    <circle cx={p[0]} cy={p[1]} r={r} fill={C.card} stroke={color} strokeWidth={7} />
    <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={0.16} />
    <text x={p[0]} y={p[1] + 2} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">
      {name}
    </text>
  </g>
);

const Discs: React.FC<{ dim?: number[]; dimO?: number; hl?: number[] }> = ({ dim = [], dimO = 0.3, hl = [] }) => (
  <>
    {P6.map((p, i) => <Friend key={i} p={p} name={NAMES[i]} color={FC[i]} o={dim.includes(i) ? dimO : 1} hl={hl.includes(i)} />)}
  </>
);

/** Dashed "could point here" options of child `from`. */
const Opts: React.FC<{ from: number; tos: number[]; color?: string; o?: number; w?: number }> = ({ from, tos, color = FC[from], o = 1, w = 6 }) => (
  <>{tos.map((t) => <Arrow key={`${from}-${t}`} a={P6[from]} b={P6[t]} color={color} dash o={o} w={w} curv={36} />)}</>
);
const others = (i: number) => [0, 1, 2, 3, 4, 5].filter((j) => j !== i);

/** A match drawn as two green arrows. */
const Match: React.FC<{ i: number; j: number; color?: string; p?: number }> = ({ i, j, color = MATCH, p = 1 }) => (
  <>
    <Arrow a={P6[i]} b={P6[j]} color={color} w={10} p={p} />
    <Arrow a={P6[j]} b={P6[i]} color={color} w={10} p={p} />
  </>
);

/** Small number badge outside child i. */
const Badge: React.FC<{ i: number; text: string; o: number; color?: string }> = ({ i, text, o, color = C.amber }) => {
  const p = P6[i];
  const d = [(560 - p[0]) / 260, (450 - p[1]) / 260];
  const bx = i % 3 === 0 ? p[0] + 100 : p[0] - d[0] * 108; // top and bottom ones would touch the chapter pill / caption
  const by = i % 3 === 0 ? p[1] + 10 : p[1] - d[1] * 108;
  return (
    <g opacity={o}>
      <circle cx={bx} cy={by} r={32} fill={color} />
      <text x={bx} y={by + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

// ---------- panel helpers ----------
const G: React.FC<{ start: number; end?: number; children: React.ReactNode; rise?: boolean }> = ({ start, end = INF, children, rise = true }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, transform: rise ? `translateY(${(1 - ease(f, start, 12)) * 20}px)` : undefined, pointerEvents: 'none' }}>{children}</div>;
};

const Eq: React.FC<{ x?: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x = 1100, y, start, end, tex, size = 56, color }) => (
  <G start={start} end={end}>
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  </G>
);

/** Several KaTeX parts on one row, each appearing at its own frame (a result shows only when said). */
const EqS: React.FC<{ x?: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ x = 1100, y, parts, size = 56, color, end = INF }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, end, 10);
  if (f < parts[0][1] || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', opacity: o }}>
      {parts.map(([t, s], k) => (
        <span key={k} style={{ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 8)) * 12}px)` }}>
          <Tex tex={k ? t.replace(/^(\\times|[-+]) ?/, '$1\\;') : t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode; align?: 'left' | 'center' }> = ({ x, y, w = 780, start, end, color = C.ink, size = 56, children, align = 'left' }) => (
  <G start={start} end={end}>
    <Text x={x} y={y} w={w} size={size} weight={900} color={color} align={align}>{children}</Text>
  </G>
);

const Chip: React.FC<{ x: number; y: number; w?: number; tex: string; letter?: string; lit?: number; green?: boolean; start?: number }> = ({ x, y, w = 270, tex, letter, lit = 0, green = false, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: green ? C.green : lit > 0 ? C.violetSoft : C.card, border: `5px solid ${green ? C.green : lit > 0 ? C.violet : C.line}`, borderRadius: 20, padding: '8px 4px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', color: green ? '#fff' : C.ink, opacity: 0.6 + 0.4 * Math.max(lit, ease(f, start, 8)), transform: `scale(${1 + 0.06 * Math.sin(Math.PI * Math.min(1, lit))})` }}>
      {letter && <span style={{ fontSize: 48, fontWeight: 900, color: green ? '#fff' : C.muted }}>{letter}</span>}
      <Tex tex={tex} size={48} />
    </div>
  );
};

const CH = ['\\dfrac{2}{5}', '\\dfrac{1472}{3125}', '\\dfrac{59}{125}', '\\dfrac{1}{2}', '\\dfrac{3}{5}'];

/** All five choices in one row (asked and pause cards). */
const ChoiceRow: React.FC<{ y: number; start?: number }> = ({ y, start = 0 }) => (
  <>
    {CH.map((c, i) => <Chip key={i} x={888 + i * 198} y={y} w={194} tex={c} letter={'ABCDE'[i]} start={start} />)}
  </>
);

/** Pair tiles AB … EF (5 columns × 3 rows) from (x, y). */
const Tiles: React.FC<{ x: number; y: number; start: (i: number) => number; ticks?: Record<string, number> }> = ({ x, y, start, ticks = {} }) => {
  const f = useCurrentFrame();
  return (
    <>
      {PAIR_NAMES.map((n, i) => {
        const tx = x + (i % 5) * 160;
        const ty = y + Math.floor(i / 5) * 96;
        const tk = ticks[n] !== undefined ? ease(f, ticks[n], 8) : 0;
        return (
          <div key={n} style={{ position: 'absolute', left: tx, top: ty, width: 148, height: 80, boxSizing: 'border-box', borderRadius: 18, background: C.card, border: `4px solid ${tk > 0 ? C.green : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.ink, opacity: ease(f, start(i), 8), boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            {n}
            {tk > 0 && (
              <svg width={40} height={40} viewBox="0 0 54 54" style={{ position: 'absolute', right: -10, top: -14, transform: `scale(${tk})` }}>
                <circle cx={27} cy={27} r={27} fill={C.green} />
                <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; color: string; children: React.ReactNode; size?: number; bg?: string; pad?: string }> = ({ x, y, w, color, children, size = 52, bg = C.card, pad = '14px 26px' }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, border: `6px solid ${color}`, borderRadius: 26, padding: pad, fontSize: size, fontWeight: 900, color, textAlign: 'center', whiteSpace: 'nowrap' }}>{children}</div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Outcome out={O_NONE} />
        <Discs />
      </Stage>
      <Text x={1000} y={250} w={880} size={76} weight={900} style={fadeUp(f, 4)}>
        Six children, one arrow each.
      </Text>
      <Text x={1000} y={470} w={880} size={68} weight={900} color={C.violet} style={fadeUp(f, wf(scene, 0, 'will'))}>
        Will any two point at <span style={{ color: C.green }}>each other</span>?
      </Text>
      <G start={4}>
        <Pill x={1000} y={670} color={C.violet} style={{ fontSize: 88, padding: '8px 44px' }}>Guess now!</Pill>
      </G>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cs = [wf(scene, 4, 'two over five'), wf(scene, 4, 'seventy-two'), wf(scene, 4, 'fifty-nine'), wf(scene, 4, 'one over two'), wf(scene, 4, 'three over five')];
  const lit = cs.map((s) => Math.max(0, Math.min(1, (f - s) / 8)) * (1 - ease(f, s + 40, 10)));
  const tOpts = wf(scene, 2, 'one of the other');
  const tNone = wf(scene, 3, 'point', 0, 0);
  const optO = ease(f, tOpts, 10) * (1 - ease(f, tNone, 10));
  return (
    <>
      <Stage>
        <Outcome out={O_NONE} p={ease(f, tNone, 30)} />
        <Opts from={0} tos={[1, 2, 3, 4, 5]} o={optO} w={7} />
        <Discs hl={f >= wf(scene, 1, 'six') && f < tOpts ? [0, 1, 2, 3, 4, 5] : f >= tOpts && f < tNone ? [0] : []} />
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 110, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '24px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <Mark on={wf(scene, 1, 'six')}>Six children stand in a circle.</Mark> <Mark on={wf(scene, 2, 'each')}>Each child points at one of the other five children, chosen at random,</Mark> with all choices independent. What is the{' '}
        <Mark on={wf(scene, 3, 'no two')}>probability that no two children point at each other</Mark>?
      </div>
      {CH.map((c, i) => (
        <Chip key={i} x={888 + i * 198} y={600} w={194} tex={c} letter={'ABCDE'[i]} lit={lit[i]} start={4} />
      ))}
    </>
  );
};

const QLine: React.FC<{ y: number }> = ({ y }) => {
  const f = useCurrentFrame();
  return (
    <Text x={900} y={y} w={980} size={48} weight={800} color={C.ink} style={fadeUp(f, 6)}>
      Chance that no two children point at each other?
    </Text>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'draw');
  const t1 = wf(scene, 0, 'every');
  const arrowP = P6.map((_, i) => ease(f, t0 + ((t1 - t0) * i) / 6, 16));
  const l1 = at(scene, 1, 0);
  const one = f >= l1;
  const tMatch = wf(scene, 1, 'a match');
  return (
    <>
      <Stage>
        {!one && <Outcome out={O_NONE} p={arrowP} />}
        {one && (
          <>
            <Outcome out={O_ONE} p={[ease(f, wf(scene, 1, 'point'), 14), ease(f, wf(scene, 1, 'each other'), 14), 1, 1, 1, 1]} />
          </>
        )}
        <Discs hl={one && f >= wf(scene, 1, 'each other') ? [0, 1] : []} />
      </Stage>
      <Label x={900} y={120} start={wf(scene, 0, 'draw')} end={l1} size={60}>Each choice is an arrow</Label>
      <Label x={900} y={250} start={wf(scene, 0, 'exactly')} end={l1} color={C.violet} size={72}>1 arrow each</Label>
      <Label x={900} y={120} start={wf(scene, 1, 'two children')} size={60} color={C.green}>
        Two point at each other
      </Label>
      <G start={tMatch}>
        <Pill x={900} y={240} color={C.green} style={{ fontSize: 64 }}>a match</Pill>
      </G>
      <G start={wf(scene, 1, 'we want')}>
        <Pill x={900} y={380} color={C.violet} style={{ fontSize: 56 }}>P(no match) = ?</Pill>
      </G>
      <QLine y={510} />
      <ChoiceRow y={650} />
    </>
  );
};

const makePause = (out: number[], prompt: string, choices: boolean, variant = false): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {variant
          ? P6.map((_, i) => <Opts key={i} from={i} tos={[(i + 1) % 6, (i + 5) % 6]} o={0.8} w={6} />)
          : <Outcome out={out} />}
        <Discs />
      </Stage>
      <Text x={900} y={120} w={490} size={48} weight={900} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      {choices && <ChoiceRow y={670} />}
      <Countdown scene={scene} seconds={5} x={1640} y={400} tick={TICK} />
    </>
  );
};

const SolPair: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const L = (i: number, t = 0) => at(scene, i, t);
  const L2 = L(2), L3 = L(3), L4 = L(4);
  const tBen = W(2, 'one over five', 0, 0, 1);
  const dim = f >= L(1) && f < L3 ? [2, 3, 4, 5] : [];
  const fan0 = W(3, 'times');
  const fan1 = W(3, 'thirty');
  const merge = ease(f, W(3, 'but'), 14);
  const fanO = (i: number) => ease(f, fan0 + ((fan1 - fan0) * i) / 6, 10);
  return (
    <>
      <Stage>
        {f >= L3 && P6.map((p, i) => P6.map((q, j) => (j === i ? null : <Chord key={`${i}-${j}`} a={p} b={q} color={FC[i]} w={5} o={fanO(i) * (1 - merge)} p={fanO(i)} />)))}
        {merge > 0 && pairsOf(6).map(([i, j]) => <Chord key={`${i}${j}`} a={P6[i]} b={P6[j]} color={GREY} w={7} o={merge * 0.75} />)}
        {f >= L(1) && f < L2 && (
          <>
            <Arrow a={P6[0]} b={P6[1]} color={C.violet} p={ease(f, W(1, 'points at ben', 0, 0), 14)} w={10} />
            <Arrow a={P6[1]} b={P6[0]} color={C.blue} p={ease(f, W(1, 'points at ava', 0, 0), 14)} w={10} />
          </>
        )}
        {f >= L2 && f < L3 && (
          <>
            <Opts from={0} tos={[2, 3, 4, 5]} color={C.violet} o={ease(f, W(2, 'one over five'), 8) * (f < tBen ? 1 : 0.2)} w={6} />
            <Arrow a={P6[0]} b={P6[1]} color={C.violet} w={10} />
            {f >= tBen && (
              <>
                <Opts from={1} tos={[2, 3, 4, 5]} color={C.blue} o={ease(f, tBen, 8)} w={6} />
                <Arrow a={P6[1]} b={P6[0]} color={C.blue} w={10} />
              </>
            )}
          </>
        )}
        <Discs dim={dim} dimO={0.28} hl={f >= L(1) && f < L3 ? [0, 1] : []} />
      </Stage>
      {/* L0 plan */}
      <G start={W(0, 'at least')} end={L(1)}>
        <Card x={900} y={190} w={760} color={C.violet}>at least one match</Card>
        <Text x={1240} y={310} w={80} size={64} weight={900} color={C.muted} align="center">↓</Text>
      </G>
      <G start={W(0, 'flip')} end={L(1)}>
        <Card x={900} y={400} w={760} color={C.green}>then flip it</Card>
      </G>
      <G start={W(1, 'and ben points')} end={L2}>
        <Card x={1000} y={260} w={800} color={C.green} size={56}>match = both arrows</Card>
      </G>
      <Eq y={190} start={W(2, 'one over five')} end={L3} tex={'P(\\text{Ava} \\to \\text{Ben}) = \\dfrac{1}{5}'} />
      <Eq y={350} start={tBen} end={L3} tex={'P(\\text{Ben} \\to \\text{Ava}) = \\dfrac{1}{5}'} />
      <EqS y={520} end={L3} parts={[['\\dfrac{1}{5} \\times \\dfrac{1}{5}', W(2, 'times')], ['= \\dfrac{1}{25}', W(2, 'is one over twenty-five')]]} size={72} color={C.green} />
      <Eq y={150} start={W(3, 'thirty')} tex={'6 \\times 5 = 30'} size={60} />
      <Eq y={270} start={W(3, 'fifteen')} tex={'30 \\div 2 = 15 \\text{ pairs}'} size={60} />
      <Tiles x={1076} y={390} start={(i) => W(3, 'fifteen') + 3 + i * 3} />
      <EqS y={715} parts={[['15 \\times \\dfrac{1}{25}', W(4, 'fifteen times')], ['= \\dfrac{15}{25}', W(4, 'fifteen over twenty-five')]]} size={60} color={C.violet} />
    </>
  );
};

const SolDouble: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const L = (i: number, t = 0) => at(scene, i, t);
  const shk = Math.sin((f - W(2, 'cal')) * 1.2) * 9 * (1 - ease(f, W(2, 'cal'), 24));
  const tImp = W(2, 'impossible');
  const four = [2, 3, 4, 5];
  const chordPairs = pairsOf(4).map(([i, j]): [number, number] => [four[i], four[j]]);
  const c0 = W(4, 'six pairs');
  const c1 = W(4, 'fifteen');
  const dbl = f >= L(5);
  return (
    <>
      <Stage>
        {f < L(2) && <Outcome out={O_TWO} p={ease(f, 8, 16)} />}
        {f >= L(2) && f < L(3) && (
          <>
            <Match i={0} j={1} />
            <Arrow a={P6[0]} b={P6[2]} color={C.red} dash o={ease(f, W(2, 'cal'), 8)} w={10} curv={30} shake={shk} />
            <XMark at={arcMid(P6[0], P6[2], 30)} size={60} opacity={ease(f, tImp, 8)} />
          </>
        )}
        {f >= L(3) && f < L(5) && (
          <>
            <Match i={0} j={1} />
            {f >= L(4) && chordPairs.map(([i, j], k) => <Chord key={k} a={P6[i]} b={P6[j]} color={C.violet} w={7} o={0.8} p={ease(f, c0 + (k * (c1 - c0)) / 6, 10)} />)}
          </>
        )}
        {dbl && (
          <>
            <Match i={0} j={1} />
            <Match i={2} j={3} />
          </>
        )}
        <Discs
          dim={f >= L(3) && f < L(4) ? [2, 3, 4, 5] : f >= L(4) && f < L(5) ? [0, 1] : []}
          dimO={0.28}
          hl={f >= L(2) && f < L(3) ? [0] : f >= L(5) ? [0, 1, 2, 3] : []}
        />
      </Stage>
      {/* L0-L1: the same outcome sits under two tiles */}
      <G start={L(0, 0.2)} end={L(2)}>
        <Tiles x={1076} y={190} start={() => 0} ticks={f >= W(1, 'match') ? { AB: W(1, 'match'), CD: W(1, 'dot match', 1) } : {}} />
        {f >= W(1, 'each pair') && (
          <div style={{ position: 'absolute', left: 1100, top: 510, background: C.red, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 56, fontWeight: 900, transform: `scale(${ease(f, W(1, 'each pair'), 8)})`, transformOrigin: 'left center' }}>
            ×2 counted twice
          </div>
        )}
      </G>
      <G start={W(2, 'she would')} end={L(3)}>
        <Card x={1000} y={260} w={800} color={C.red} size={60}>Ava has only 1 arrow</Card>
      </G>
      {/* L3 */}
      <G start={L(3, 0.05)} end={L(4)}>
        <Tiles x={1076} y={190} start={() => 0} ticks={{ AB: W(3, 'choose') }} />
      </G>
      <Label x={1090} y={510} start={W(3, 'fifteen')} end={L(4)} color={C.violet} size={72}>15 ways</Label>
      {/* L4 */}
      <EqS y={190} end={L(5)} parts={[['15 \\times 6', W(4, 'fifteen')], ['= 90', W(4, 'ninety')]]} size={72} />
      <Label x={1090} y={340} start={W(4, 'four children')} end={L(5)} color={C.violet} size={56}>Cal, Dot, Eli, Fay: 6 pairs</Label>
      {/* L5 */}
      <G start={W(5, 'either pair')} end={L(6)}>
        <Card x={1070} y={190} w={360} color={C.violet} size={48} pad="14px 6px">AB, then CD</Card>
      </G>
      <G start={W(5, 'that\'s')} end={L(6)}>
        <Text x={1465} y={196} w={70} size={64} weight={900} color={C.green} align="center">=</Text>
        <Card x={1500} y={190} w={360} color={C.blue} size={48} pad="14px 6px">CD, then AB</Card>
      </G>
      <EqS y={360} end={L(6)} parts={[['90 \\div 2', W(5, 'half')], ['= 45', W(5, 'forty-five')]]} size={72} color={C.green} />
      {/* L6 */}
      <EqS y={190} parts={[['\\dfrac{1}{25} \\times \\dfrac{1}{25}', W(6, 'one over twenty-five')], ['= \\dfrac{1}{625}', W(6, 'six hundred')]]} size={64} />
      <EqS y={380} parts={[['-\\, 45', W(6, 'forty-five')], ['\\times \\dfrac{1}{625}', W(6, 'six hundred')], ['= -\\dfrac{45}{625}', W(6, 'six hundred', 0, 16)]]} size={64} color={C.red} />
    </>
  );
};

const SolTriple: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const L = (i: number, t = 0) => at(scene, i, t);
  const tAva = W(3, 'ava');
  const tThree = W(3, 'then');
  const tLast = W(3, 'fifteen');
  const mini = (n: string, x: number, y: number, s: number, color = C.ink) => (
    <G start={s} end={tAva}>
      <Text x={x} y={y} w={200} size={48} weight={900} color={color} align="center">{n}</Text>
    </G>
  );
  return (
    <>
      <Stage>
        {f < L(3) && <Outcome out={O_THREE} p={ease(f, W(0, 'three matches'), 26)} />}
        {f >= L(3) && f < L(4) && (
          <>
            {f < tThree && <Opts from={0} tos={[2, 3, 4, 5]} color={C.violet} o={ease(f, W(3, 'partners'), 10)} w={6} />}
            {f >= W(3, 'partners') && <Match i={0} j={1} p={ease(f, W(3, 'partners'), 14)} />}
            {f >= tThree && f < tLast && <Opts from={2} tos={[3, 4, 5]} color={C.amber} o={ease(f, tThree, 10)} w={6} />}
            {f >= tThree && <Match i={2} j={3} p={ease(f, tThree + 10, 14)} />}
            {f >= tLast && <Match i={4} j={5} p={ease(f, tLast, 14)} />}
          </>
        )}
        {f >= L(4) && <Outcome out={O_THREE} />}
        <Discs hl={f >= L(3) && f < tThree ? [0] : f >= tThree && f < tLast ? [2] : []} />
      </Stage>
      <Label x={1090} y={190} start={W(0, 'three matches')} end={L(1)} size={64} color={C.green}>3 matches at once</Label>
      {/* tally */}
      <EqS y={170} end={tAva} parts={[['+\\, 3', W(1, 'three times')]]} size={72} color={C.green} />
      {mini('AB', 1390, 190, W(1, 'once'))}
      {mini('CD', 1590, 190, W(1, 'once', 0, 12))}
      {mini('EF', 1790, 190, W(1, 'once', 0, 24))}
      <EqS y={330} end={tAva} parts={[['-\\, 3', W(2, 'three double')]]} size={72} color={C.red} />
      {mini('AB+CD', 1350, 350, W(2, 'double matches'))}
      {mini('AB+EF', 1550, 350, W(2, 'double matches', 0, 12))}
      {mini('CD+EF', 1750, 350, W(2, 'double matches', 0, 24))}
      <EqS y={490} end={tAva} parts={[['3 - 3', W(2, 'now')], ['= 0', W(2, 'zero')]]} size={72} color={C.red} />
      <EqS y={620} end={tAva} parts={[['0 + 1 = 1', W(3, 'once')]]} size={72} color={C.green} />
      {/* L3: how many ways */}
      <EqS y={190} end={L(4)} parts={[['5', W(3, 'five')], ['\\times 3', W(3, 'three')], ['= 15', W(3, 'fifteen')]]} size={72} color={C.violet} />
      <Label x={1090} y={340} start={W(3, 'five')} end={L(4)} size={52} color={C.muted}>Ava picks a partner: 5</Label>
      <Label x={1090} y={420} start={tThree} end={L(4)} size={52} color={C.muted}>next child picks: 3</Label>
      <Label x={1090} y={500} start={tLast} end={L(4)} size={52} color={C.muted}>the last two pair up</Label>
      {/* L4 */}
      <Label x={1090} y={610} start={W(4, 'add')} size={48} color={C.muted}>4 matches would need 8 children</Label>
      <EqS x={1090} y={190} parts={[['\\dfrac{1}{25} \\times \\dfrac{1}{25} \\times \\dfrac{1}{25}', W(4, 'all')], ['= \\dfrac{1}{15625}', W(4, 'thousand')]]} size={56} />
      <EqS x={1090} y={390} parts={[['+\\, 15', W(4, 'fifteen')], ['\\times \\dfrac{1}{15625}', W(4, 'thousand')], ['= \\dfrac{15}{15625}', W(4, 'thousand', 0, 14)]]} size={56} color={C.violet} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const L = (i: number, t = 0) => at(scene, i, t);
  const t0 = W(0, 'three thousand');
  const tB = W(3, 'b');
  const tThat = W(2, 'that\'s');
  return (
    <>
      <Eq y={100} start={t0} end={L(1)} tex={'\\dfrac{15}{25} = \\dfrac{1875}{3125}'} size={56} />
      <Eq y={280} start={t0 + 22} end={L(1)} tex={'\\dfrac{45}{625} = \\dfrac{225}{3125}'} size={56} />
      <Eq y={460} start={t0 + 44} end={L(1)} tex={'\\dfrac{15}{15625} = \\dfrac{3}{3125}'} size={56} />
      <EqS y={200} end={tThat} parts={[['\\dfrac{1875}{3125}', W(1, 'one thousand')], ['- \\dfrac{225}{3125}', W(1, 'minus')], ['+ \\dfrac{3}{3125}', W(1, 'plus')]]} size={56} />
      <EqS y={390} end={tThat} parts={[['= \\dfrac{1653}{3125}', W(1, 'fifty-three')]]} size={64} color={C.violet} />
      <Label x={1450} y={430} w={430} start={W(1, 'fifty-three', 0, 10)} end={tThat} size={48} color={C.violet}>at least one match</Label>
      <EqS y={110} parts={[['1 - \\dfrac{1653}{3125} = \\,?', W(2, 'take it away')]]} size={72} />
      <Label x={1100} y={312} start={tThat} size={48} color={C.violet}>chance of at least one match</Label>
      <EqS y={400} parts={[['= \\dfrac{3125 - 1653}{3125}', W(2, 'from one')]]} size={64} color={C.muted} />
      <Eq y={615} start={W(3, 'over')} tex={'= \\dfrac{1472}{3125}'} size={72} color={C.green} />
      <Answer x={1640} y={640} value="B" start={tB} chime={CHIME} />
      <Confetti x={1640} y={480} start={tB} seed={7} />
      <Stage>
        {f < W(2, 'we want') ? <Outcome out={O_ONE} /> : <Outcome out={O_NONE} p={ease(f, W(2, 'we want'), 20)} />}
        <Discs />
      </Stage>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const L = (i: number, t = 0) => at(scene, i, t);
  const six = f >= L(6) && f < L(7);
  const tSets = W(6, 'three double');
  const sets: [number, number][][] = [[[2, 3], [4, 5]], [[2, 4], [3, 5]], [[2, 5], [3, 4]]];
  const si = f < tSets + 30 ? 0 : f < tSets + 60 ? 1 : 2;
  const chordIdx = pairsOf(4).map(([i, j]): [number, number] => [[2, 3, 4, 5][i], [2, 3, 4, 5][j]]);
  const c0 = W(5, 'six pairs');
  const bp = (i: number, s: number) => ease(f, s + i * 6, 8);
  return (
    <>
      <Stage>
        {f < L(1) && P6.map((_, i) => <Badge key={i} i={i} text="5" o={bp(i, W(0, 'six children'))} />)}
        {f >= L(1) && f < L(2) && <Outcome out={O_THREE} p={ease(f, W(1, 'three matches'), 20)} />}
        {f >= L(2) && f < L(3) && (
          <>
            <Match i={0} j={1} color={C.violet} />
            <Match i={2} j={3} color={C.violet} />
            <Opts from={4} tos={[0, 1, 2, 3, 5]} o={ease(f, W(2, 'last two'), 10)} w={6} />
            <Opts from={5} tos={[0, 1, 2, 3, 4]} o={ease(f, W(2, 'last two', 0, 10), 10)} w={6} />
          </>
        )}
        {f >= L(3) && f < L(4) && (
          <>
            <Match i={0} j={1} color={C.violet} />
            <Match i={2} j={3} color={C.violet} />
            <Match i={4} j={5} color={C.red} />
            <XMark at={[(P6[4][0] + P6[5][0]) / 2, (P6[4][1] + P6[5][1]) / 2]} size={70} opacity={ease(f, W(3, 'third'), 8)} />
          </>
        )}
        {f >= L(4) && f < L(5) && (
          <>
            <Match i={0} j={1} color={C.violet} />
            {[2, 3, 4, 5].map((i, k) => <Badge key={i} i={i} text="5" o={bp(k, W(4, 'five choices'))} />)}
          </>
        )}
        {f >= L(5) && f < L(6) && (
          <>
            <Match i={0} j={1} color={C.violet} />
            {chordIdx.map(([i, j], k) => <Chord key={k} a={P6[i]} b={P6[j]} color={C.red} w={7} o={0.85} p={ease(f, c0 + k * 8, 10)} />)}
            {f >= W(5, 'times') && <Match i={2} j={3} color={C.red} />}
            {[4, 5].map((i, k) => <Badge key={i} i={i} text="5" o={bp(k, W(5, 'other two'))} />)}
          </>
        )}
        {six && (
          <>
            <Match i={0} j={1} color={C.violet} />
            {sets[si].map(([i, j]) => <Match key={`${i}${j}`} i={i} j={j} color={C.green} p={ease(f, tSets + si * 30, 12)} />)}
          </>
        )}
        {f >= L(7) && f < L(8) && <Match i={0} j={1} color={C.violet} />}
        <Discs hl={f >= L(4) && f < L(8) ? [0, 1] : []} />
      </Stage>
      <EqS y={130} end={L(9)} parts={[['5^6', W(0, 'five to the sixth')], ['= 15625', W(0, 'fifteen')]]} size={64} />
      {/* case workings */}
      <Label x={1090} y={250} start={W(1, 'fifteen ways')} end={L(2)} size={56} color={C.violet}>15 ways to pair up</Label>
      <EqS y={250} end={L(4)} parts={[['45 \\text{ ways}', W(2, 'forty-five')]]} size={64} color={C.violet} />
      <EqS y={360} end={L(4)} parts={[['5 \\times 5', W(2, 'last two')], ['= 25', W(2, 'twenty-five')]]} size={64} />
      <EqS y={470} end={L(4)} parts={[['25 - 1', W(3, 'makes')], ['= 24', W(3, 'twenty-four')]]} size={64} color={C.red} />
      <EqS y={250} end={L(7)} parts={[['5^4', W(4, 'five choices')], ['= 625', W(4, 'six hundred')]]} size={64} />
      <EqS y={360} end={L(7)} parts={[['6', W(5, 'six')], ['\\times 25', W(5, 'times')], ['= 150', W(5, 'one hundred')]]} size={64} color={C.red} />
      <EqS y={470} end={L(7)} parts={[['625 - 150', W(6, 'throws')], ['+ 3', W(6, 'put three', 1)], ['= 478', W(6, 'four hundred')]]} size={64} color={C.violet} />
      {/* table */}
      <Label x={1090} y={586} w={260} start={W(1, 'fifteen outcomes')} end={L(9)} size={48} color={C.violet}>3 matches</Label>
      <EqS x={1350} y={580} end={L(9)} parts={[['15', W(1, 'fifteen outcomes')]]} size={56} color={C.violet} />
      <Label x={1090} y={666} w={260} start={W(3, 'forty-five times')} end={L(9)} size={48} color={C.green}>2 matches</Label>
      <EqS x={1350} y={660} end={L(9)} parts={[['45 \\times 24', W(3, 'forty-five times')], ['= 1080', W(3, 'one thousand')]]} size={56} color={C.green} />
      <Label x={1090} y={746} w={260} start={W(7, 'fifteen', 0, 0, 0)} end={L(9)} size={48} color={C.blue}>1 match</Label>
      <EqS x={1350} y={740} end={L(9)} parts={[['15', W(7, 'fifteen', 0, 0, 0)], ['\\times 478', W(7, 'times')], ['= 7170', W(7, 'seven thousand')]]} size={56} color={C.blue} />
      {/* L8-L9 */}
      <EqS y={250} end={L(9)} parts={[['15 + 1080 + 7170', W(8, 'in total')], ['= 8265', W(8, 'eight thousand')]]} size={56} />
      <EqS y={380} end={L(9)} parts={[['15625 - 8265', W(8, 'leaves')], ['= 7360', W(8, 'seven thousand')]]} size={64} color={C.green} />
      <EqS y={190} end={L(10)} parts={[['\\dfrac{7360}{15625}', W(9, 'divide')]]} size={72} />
      <G start={W(9, 'by five')} end={L(10)}>
        <Pill x={1480} y={250} color={C.red} style={{ fontSize: 56 }}>÷ 5 both</Pill>
      </G>
      <EqS y={430} end={L(10)} parts={[['= \\dfrac{1472}{3125}', W(9, 'one thousand')]]} size={80} color={C.green} />
      <G start={W(9, 'same')} end={L(10)}>
        <Pill x={1100} y={690} color={C.green} style={{ fontSize: 56 }}>Same answer!</Pill>
      </G>
      <G start={L(10, 0.05)}>
        <div style={{ position: 'absolute', left: 1070, top: 300, width: 380, height: 200, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.violet}`, borderRadius: 26, padding: '22px 24px', textAlign: 'center' }}>
          <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>Solution 1</div>
          <div style={{ fontSize: 56, fontWeight: 900, color: C.violet, marginTop: 8, whiteSpace: 'nowrap' }}>add, fix, flip</div>
        </div>
      </G>
      <G start={W(10, 'few')}>
        <div style={{ position: 'absolute', left: 1480, top: 300, width: 380, height: 200, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.green}`, borderRadius: 26, padding: '22px 24px', textAlign: 'center' }}>
          <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>Solution 2</div>
          <div style={{ fontSize: 56, fontWeight: 900, color: '#16923f', marginTop: 8 }}>cases</div>
        </div>
      </G>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; h: number; start: number; head: string; note: string; rows: { tex: string; start: number }[]; foot?: { text: string; start: number } }> = ({ x, y, h, start, head, note, rows, foot }) => (
  <G start={start}>
    <div style={{ position: 'absolute', left: x, top: y, width: 850, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, padding: '14px 28px', boxShadow: '0 8px 30px rgba(239,67,67,0.12)' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 20, whiteSpace: 'nowrap' }}>
        <div style={{ fontSize: 50, fontWeight: 900, color: C.red }}>{head}</div>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{note}</div>
      </div>
    </div>
  </G>
);

const Traps: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const bar = 730;
  const split = (7360 / 15625) * bar;
  const tBar = W(4, 'equally');
  const xl = 90, xr = 980, yt = 125, yb = 397;
  return (
    <>
      <TrapCard x={xl} y={yt} h={256} start={W(0, 'choice')} head="Choice E: 3/5" note="no fix, no flip" rows={[]} />
      <Eq x={xl + 28} y={yt + 96} start={W(0, 'fifteen over twenty-five')} tex={'\\dfrac{15}{25} = \\dfrac{3}{5}'} />
      <Label x={xl + 430} y={yt + 100} w={380} start={W(1, 'never fixes')} size={48} color={C.red}>overlaps never fixed</Label>
      <TrapCard x={xr} y={yt} h={256} start={W(2, 'choice')} head="Choice A: 2/5" note="flips, no fix" rows={[]} />
      <Eq x={xr + 28} y={yt + 96} start={W(2, 'one minus')} tex={'1 - \\dfrac{3}{5} = \\dfrac{2}{5}'} />
      <Label x={xr + 430} y={yt + 100} w={380} start={W(2, 'never fixes')} size={48} color={C.red}>overlaps never fixed</Label>
      <TrapCard x={xl} y={yb} h={433} start={W(3, 'choice')} head="Choice C: 59/125" note="no triples" rows={[]} />
      <Eq x={xl + 28} y={yb + 92} start={W(3, 'fifty-nine')} tex={'1 - \\dfrac{15}{25} + \\dfrac{45}{625}'} />
      <Eq x={xl + 28} y={yb + 252} start={W(3, 'fifty-nine', 0, 10)} tex={'= \\dfrac{1475}{3125} = \\dfrac{59}{125}'} />
      <Label x={xl + 520} y={yb + 150} w={310} start={W(3, 'forgets')} size={48} color={C.red}>missing:<br />− 3/3125<br />for triples</Label>
      <TrapCard x={xr} y={yb} h={433} start={W(4, 'choice')} head="Choice D: 1/2" note="a 50-50 guess" rows={[]} />
      <Eq x={xr + 28} y={yb + 92} start={W(4, 'one over two')} tex={'\\dfrac{1}{2}'} />
      <Label x={xr + 28} y={yb + 252} w={340} start={tBar} size={48} color={C.green}>no match</Label>
      <Label x={xr + 28 + split} y={yb + 252} w={300} start={tBar} size={48} color={C.violet}>match</Label>
      <G start={tBar}>
        <div style={{ position: 'absolute', left: xr + 28, top: yb + 314, width: split, height: 90, background: C.green, borderRadius: '16px 0 0 16px', color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>7360</div>
        <div style={{ position: 'absolute', left: xr + 28 + split, top: yb + 314, width: bar - split, height: 90, background: C.violet, borderRadius: '0 16px 16px 0', color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>8265</div>
      </G>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {P6.map((_, i) => <Opts key={i} from={i} tos={[(i + 1) % 6, (i + 5) % 6]} o={ease(f, wf(scene, 0, 'right beside') + i * 3, 10) * 0.8} w={6} />)}
        <Discs />
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 150, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '28px 38px', fontSize: 48, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <Mark on={wf(scene, 0, 'each child')}>Each child points at one of the two children right beside them</Mark>, at random. What is the{' '}
        <Mark on={wf(scene, 1, 'no two')}>probability that no two of the six point at each other</Mark>?
      </div>
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const L = (i: number, t = 0) => at(scene, i, t);
  const SIDES: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]];
  const s0 = W(0, 'six pairs');
  const SETA: [number, number][] = [[0, 1], [2, 3], [4, 5]];
  const SETB: [number, number][] = [[1, 2], [3, 4], [5, 0]];
  const tTwo = W(3, 'two ways');
  const shk = Math.sin((f - W(2, 'share')) * 1.2) * 9 * (1 - ease(f, W(2, 'share'), 24));
  const tCw = W(5, 'everyone');
  const tCcw = W(5, 'two outcomes');
  return (
    <>
      <Stage>
        {f < L(2) && SIDES.map(([i, j], k) => <Chord key={k} a={P6[i]} b={P6[j]} color={GREY} w={9} o={0.85} p={ease(f, s0 + k * 6, 10)} />)}
        {f >= L(2) && f < L(3) && (
          <>
            <Match i={0} j={1} />
            <Arrow a={P6[1]} b={P6[2]} color={C.red} dash o={ease(f, W(2, 'share'), 8)} w={10} curv={30} shake={shk} />
            <XMark at={arcMid(P6[1], P6[2], 30)} size={50} opacity={ease(f, W(2, 'share', 0, 10), 8)} />
          </>
        )}
        {f >= L(3) && f < L(4) && (
          <>
            {(f < tTwo ? SETA : SETB).map(([i, j]) => <Match key={`${i}${j}`} i={i} j={j} p={ease(f, f < tTwo ? W(3, 'three matches') : tTwo, 14)} />)}
          </>
        )}
        {f >= L(5) && f < tCcw && <Outcome out={O_CW} p={ease(f, tCw, 20)} base={C.violet} />}
        {f >= tCcw && <Outcome out={O_CCW} p={ease(f, tCcw, 20)} base={C.blue} />}
        <Discs hl={f >= L(2) && f < L(3) ? [1] : []} />
      </Stage>
      {/* L0 */}
      <EqS y={110} end={L(2)} parts={[['\\dfrac{1}{2} \\times \\dfrac{1}{2}', W(0, 'each with')], ['= \\dfrac{1}{4}', W(0, 'one over four')]]} size={64} />
      <EqS y={290} end={L(2)} parts={[['6 \\times \\dfrac{1}{4}', W(0, 'six times')], ['= \\dfrac{6}{4}', W(0, 'six over four')]]} size={64} />
      {/* L1 */}
      <G start={W(1, 'more than')} end={L(2)}>
        <Pill x={1100} y={485} color={C.red} style={{ fontSize: 56 }}>more than 1: overlaps!</Pill>
      </G>
      <EqS y={620} end={L(2)} parts={[['6 \\times 5 \\div 2', W(1, 'two of')], ['= 15', W(1, 'fifteen')]]} size={64} />
      {/* L2 */}
      <Label x={1100} y={150} start={W(2, 'six of')} end={L(3)} size={52} color={C.red}>6 share a child: one overlap at each child</Label>
      <EqS y={320} end={L(3)} parts={[['15 - 6', W(2, 'nine')], ['= 9', W(2, 'nine are left') ]]} size={72} />
      <EqS y={460} end={L(3)} parts={[['-\\, 9 \\times \\dfrac{1}{16}', W(2, 'nine over')], ['= -\\dfrac{9}{16}', W(2, 'sixteen')]]} size={72} color={C.red} />
      {/* L3 */}
      <EqS y={120} end={L(4)} parts={[['\\{AB,\\, CD,\\, EF\\}', W(3, 'three matches')]]} size={56} />
      <EqS y={205} end={L(4)} parts={[['\\{BC,\\, DE,\\, FA\\}', tTwo]]} size={56} />
      <EqS y={295} end={L(4)} parts={[['+\\, 2 \\times \\dfrac{1}{64}', W(3, 'two over')], ['= \\dfrac{2}{64}', W(3, 'sixty-four')]]} size={56} color={C.violet} />
      <EqS y={465} end={L(4)} parts={[['\\dfrac{6}{4} - \\dfrac{9}{16} + \\dfrac{2}{64}', W(3, 'sixty-four', 0, 14)]]} size={56} />
      <EqS y={635} end={L(4)} parts={[['= \\dfrac{96 - 36 + 2}{64}', W(3, 'that makes')], ['= \\dfrac{62}{64}', W(3, 'sixty-two')]]} size={56} />
      {/* L4 */}
      <EqS y={250} end={L(5)} parts={[['1 - \\dfrac{62}{64}', W(4, 'flip')], ['= \\dfrac{2}{64}', W(4, 'two over')], ['= \\dfrac{1}{32}', W(4, 'one over')]]} size={64} color={C.green} />
      <G start={W(4, 'thirty-two')} end={L(5)}>
        <Pill x={1100} y={500} color={C.green} style={{ fontSize: 60 }}>Answer: 1/32</Pill>
      </G>
      <Confetti x={1600} y={650} start={W(4, 'thirty-two')} seed={9} />
      {/* L5 */}
      <Label x={1100} y={140} start={tCw} end={tCcw} size={56} color={C.violet}>all clockwise</Label>
      <Label x={1100} y={140} start={tCcw} size={56} color={C.blue}>all counterclockwise</Label>
      <Label x={1100} y={270} w={780} start={tCw} end={tCcw} size={48} color={C.muted}>Ava points to Ben, so Ben must point on to Cal, and so on</Label>
      <Label x={1100} y={270} w={780} start={tCcw} size={48} color={C.muted}>Ava points to Fay, so Fay must point on to Eli, and so on</Label>
      <EqS y={500} parts={[['2', W(5, 'two outcomes')], ['\\text{ out of } 2^6 = 64', W(5, 'sixty-four')]]} size={64} color={C.green} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const o = ease(f, W(1, 'check'), 12) * (1 - ease(f, at(scene, 2, 0), 10));
  return (
    <>
      <G start={W(0, 'single')} end={at(scene, 2, 0)}>
        <Pill x={140} y={150} color={C.green} style={{ fontSize: 72 }}>+ singles</Pill>
      </G>
      <G start={W(0, 'doubles')} end={at(scene, 2, 0)}>
        <Pill x={680} y={150} color={C.red} style={{ fontSize: 72 }}>− doubles</Pill>
      </G>
      <G start={W(0, 'triples')} end={at(scene, 2, 0)}>
        <Pill x={1240} y={150} color={C.green} style={{ fontSize: 72 }}>+ triples</Pill>
      </G>
      <Stage>
        <g opacity={o}>
          <Arrow a={[640, 640]} b={[1000, 520]} color={C.red} w={10} curv={0} r={54} />
          <Arrow a={[640, 640]} b={[1000, 760]} color={C.red} w={10} curv={0} r={54} />
          <Friend p={[640, 640]} name="Ava" color={FC[0]} />
          <Friend p={[1000, 520]} name="Ben" color={FC[1]} />
          <Friend p={[1000, 760]} name="Cal" color={FC[2]} />
          <XMark at={[820, 640]} size={150} opacity={ease(f, W(1, 'never'), 8)} />
        </g>
      </Stage>
      <G start={W(1, 'share')} end={at(scene, 2, 0)}>
        <Text x={1130} y={600} w={700} size={56} weight={900} color={C.red}>Ava has only 1 arrow</Text>
      </G>
      <EqS x={476} y={380} end={W(2, 'happy', 0, -10)} parts={[['\\text{none} = 1 - \\text{at least one}', W(2, 'none')]]} size={80} />
      <SignOff start={W(2, 'happy')} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(O_ONE, 'Chance that no two point at each other?', true),
  'sol1-pair': SolPair,
  'sol1-double': SolDouble,
  'sol1-triple': SolTriple,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(O_NONE, 'Only neighbors: chance that no two point at each other?', false, true),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the ring of six with an arrow each, no match drawn, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Any', <span style={{ color: C.red }}>Face-Offs?</span>]}>
    <svg viewBox="225 120 670 660" style={{ width: '100%', height: '100%' }}>
      <Outcome out={O_NONE} w={11} curv={70} />
      <Discs />
    </svg>
  </ThumbFrame>
);

export type { Scene };
