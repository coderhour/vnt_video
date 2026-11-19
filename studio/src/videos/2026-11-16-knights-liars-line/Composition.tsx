import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-16-knights-liars-line';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREY = '#c9cfdb';
const KNIGHT = C.green;
const LIAR = C.violet;
const AMB = C.amber;
const MUT = C.muted;

// ---------- numbers (same as verify.py) ----------
/** persons k..n say "at most k": true sentences when there are K knights */
const trueAtMost = (K: number) => range(11).filter((i) => K <= i + 1).length;

// ---------- figure pieces ----------
type St = 'n' | 'K' | 'L';
type Mode = 'n' | 'T' | 'F';

/** One person: grey "?" (unknown), green shield (knight), purple "L" (liar). `t` = frame the state began (ring flash). */
const Person: React.FC<{ x: number; y: number; st?: St; r?: number; num?: number | string; numSize?: number; o?: number; t?: number; dashed?: boolean; ring?: number }> = ({
  x, y, st = 'n', r = 44, num, numSize = 48, o = 1, t = -999, dashed = false, ring = 0,
}) => {
  const f = useCurrentFrame();
  const p = f >= t ? Math.min(1, (f - t) / 14) : 1;
  const sc = f >= t && f < t + 14 ? 1 + 0.2 * Math.sin(Math.PI * p) : 1;
  const col = st === 'K' ? KNIGHT : st === 'L' ? LIAR : GREY;
  const glyph = dashed ? col : '#fff';
  return (
    <g opacity={o}>
      {f >= t && p < 1 && st !== 'n' && <circle cx={x} cy={y} r={r * (1 + 0.9 * p)} fill="none" stroke={col} strokeWidth={6} opacity={1 - p} />}
      {ring > 0 && <circle cx={x} cy={y} r={r + 16} fill="none" stroke={C.ink} strokeWidth={6} strokeDasharray="14 10" opacity={ring} />}
      <g transform={`translate(${x} ${y}) scale(${sc})`}>
        <circle r={r} fill={dashed ? '#e6f7ec' : col} stroke={dashed ? col : 'none'} strokeWidth={dashed ? 6 : 0} strokeDasharray={dashed ? '12 8' : undefined} />
        {st === 'n' && (
          <text fill={glyph} fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.15} textAnchor="middle" dominantBaseline="central" y={r * 0.05}>
            ?
          </text>
        )}
        {st === 'K' && (
          <path
            transform={`scale(${r * 0.8})`}
            d="M0 -0.62 L0.52 -0.4 V0.05 C0.52 0.4 0.22 0.6 0 0.7 C-0.22 0.6 -0.52 0.4 -0.52 0.05 V-0.4 Z"
            fill={glyph}
          />
        )}
        {st === 'L' && (
          <text fill={glyph} fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.1} textAnchor="middle" dominantBaseline="central" y={r * 0.05}>
            L
          </text>
        )}
      </g>
      {num !== undefined && (
        <text x={x} y={y + r + 40} fill={C.ink} fontFamily={NUNITO} fontWeight={800} fontSize={numSize} textAnchor="middle" dominantBaseline="central">
          {num}
        </text>
      )}
    </g>
  );
};

/** A row of n people. */
const Crowd: React.FC<{ n?: number; x0?: number; dx?: number; y: number; r?: number; st?: (k: number) => St; since?: (k: number) => number; numSize?: number; o?: number; dashed?: (k: number) => boolean; ring?: (k: number) => number }> = ({
  n = 11, x0 = 150, dx = 160, y, r = 44, st, since, numSize = 48, o = 1, dashed, ring,
}) => (
  <>
    {range(n).map((i) => (
      <Person key={i} x={x0 + dx * i} y={y} r={r} st={st ? st(i + 1) : 'n'} t={since ? since(i + 1) : -999} num={i + 1} numSize={numSize} o={o} dashed={dashed?.(i + 1)} ring={ring?.(i + 1)} />
    ))}
  </>
);

/** The speech tag above a person: neutral, true (green, check) or false (grey, struck, cross). */
const Tag: React.FC<{ x: number; y: number; label: string; mode?: Mode; w?: number; h?: number; fs?: number; o?: number; t?: number }> = ({
  x, y, label, mode = 'n', w = 140, h = 60, fs = 46, o = 1, t = -999,
}) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  const sc = f >= t && f < t + 10 ? 1 + 0.18 * Math.sin((Math.PI * (f - t)) / 10) : 1;
  const fill = mode === 'T' ? 'rgba(33,196,93,0.2)' : mode === 'F' ? '#eceef4' : '#fff';
  const stroke = mode === 'T' ? KNIGHT : mode === 'F' ? MUT : GREY;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${sc})`}>
      <polygon points={`-12,${h / 2 - 2} 12,${h / 2 - 2} 0,${h / 2 + 16}`} fill={stroke} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill={fill} stroke={stroke} strokeWidth={mode === 'n' ? 4 : 6} strokeDasharray={mode === 'F' ? '10 7' : undefined} />
      <text fill={mode === 'F' ? MUT : C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={fs} textAnchor="middle" dominantBaseline="central" y={2}>
        {label}
      </text>
      {mode === 'F' && <line x1={-w / 2 + 14} y1={0} x2={w / 2 - 14} y2={0} stroke={MUT} strokeWidth={4} opacity={0.55} />}
      {mode === 'T' && (
        <g transform={`translate(${w / 2 - 4} ${-h / 2 - 2})`}>
          <circle r={19} fill={KNIGHT} />
          <path d="M-9 1 L-3 8 L10 -7" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {mode === 'F' && (
        <g transform={`translate(${w / 2 - 4} ${-h / 2 - 2})`}>
          <circle r={19} fill={MUT} />
          <path d="M-8 -8 L8 8 M8 -8 L-8 8" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

const Tags: React.FC<{ n?: number; x0?: number; dx?: number; y: number; mode?: (k: number) => Mode; since?: (k: number) => number; o?: number; sym?: string; w?: number; fs?: number; only?: (k: number) => boolean }> = ({
  n = 11, x0 = 150, dx = 160, y, mode, since, o = 1, sym = '≤', w = 140, fs = 46, only,
}) => (
  <>
    {range(n).map((i) => (only && !only(i + 1) ? null : <Tag key={i} x={x0 + dx * i} y={y} label={`${sym}${i + 1}`} mode={mode ? mode(i + 1) : 'n'} t={since ? since(i + 1) : -999} o={o} w={w} fs={fs} />))}
  </>
);

/** A horizontal bracket under (or over) a stretch of the line. */
const Brace: React.FC<{ x1: number; x2: number; y: number; color: string; p?: number; up?: boolean }> = ({ x1, x2, y, color, p = 1, up = false }) => {
  if (p <= 0) return null;
  const d = up ? -1 : 1;
  const mid = (x1 + x2) / 2;
  const half = ((x2 - x1) / 2) * p;
  return <path d={`M ${mid - half} ${y - 16 * d} V ${y} H ${mid + half} V ${y - 16 * d} M ${mid} ${y} V ${y + 16 * d}`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
};

// ---------- HTML pieces ----------
const Eq: React.FC<{ x: number; y: number; parts: { tex: string; start: number; color?: string }[]; size?: number; end?: number }> = ({ x, y, parts, size = 56, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          <Tex tex={p.tex} size={size} color={p.color} />
        </span>
      ))}
    </div>
  );
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x, y, tex, start, size = 56, color, end }) => (
  <Eq x={x} y={y} parts={[{ tex, start, color }]} size={size} end={end} />
);

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({
  x, y, start, size = 48, color = C.ink, weight = 800, end, w, align = 'left', children,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, ...fadeUp(f, start), ...(end !== undefined && { opacity: ease(f, start, 14) * fadeTo(f, end, 0, 10) }) }}>
      {children}
    </div>
  );
};

/** Fades its children out from frame `end`. */
const Fade: React.FC<{ end: number; children: React.ReactNode }> = ({ end, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: fadeTo(f, end, 0, 10) }}>{children}</div>;
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; pad?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 48, pad = 30, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: bg, border: `5px solid ${color}`, color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), ...(end !== undefined && { opacity: ease(f, start, 10) * fadeTo(f, end, 0, 10) }) }}>
      {children}
    </div>
  );
};

/** Big speech bubble with a tail on the left. */
const Bubble: React.FC<{ x: number; y: number; w: number; start: number; mode?: Mode; size?: number; children: React.ReactNode }> = ({ x, y, w, start, mode = 'n', size = 54, children }) => {
  const f = useCurrentFrame();
  const bc = mode === 'T' ? KNIGHT : mode === 'F' ? MUT : GREY;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, ...fadeUp(f, start, 10) }}>
      <div style={{ position: 'relative', background: mode === 'T' ? 'rgba(33,196,93,0.12)' : '#fff', border: `5px solid ${bc}`, borderRadius: 28, padding: '8px 30px', fontSize: size, fontWeight: 900, color: mode === 'F' ? MUT : C.ink, textDecoration: mode === 'F' ? 'line-through' : 'none', whiteSpace: 'nowrap' }}>
        {children}
        <div style={{ position: 'absolute', left: -26, top: 24, width: 0, height: 0, borderTop: '14px solid transparent', borderBottom: '14px solid transparent', borderRight: `26px solid ${bc}` }} />
      </div>
    </div>
  );
};

/** "Guess" and "True sentences" boxes with a sign between them. */
const Counter: React.FC<{ start: number; guess: string | number; truth: string | number; sign?: '' | '=' | '≠'; x?: number; y?: number; end?: number }> = ({ start, guess, truth, sign = '', x = 980, y = 150, end }) => {
  const f = useCurrentFrame();
  const box = (label: string, v: string | number, w: number) => (
    <div style={{ width: w, background: C.card, borderRadius: 24, padding: '8px 0 6px', textAlign: 'center', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 40, fontWeight: 800, color: MUT, lineHeight: 1.1 }}>{label}</div>
      <div style={{ fontSize: 84, fontWeight: 900, lineHeight: 1.1 }}>{v}</div>
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 12), ...(end !== undefined && { opacity: ease(f, start, 12) * fadeTo(f, end, 0, 10) }) }}>
      {box('Guess', guess, 300)}
      <div style={{ width: 90, textAlign: 'center', fontSize: 84, fontWeight: 900, color: sign === '=' ? KNIGHT : AMB }}>{sign}</div>
      {box('True sentences', truth, 400)}
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; lit?: { i: number; t: number }; size?: number }> = ({ x, y, start, pulse, lit, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {[4, 5, 6, 7, 11].map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26))) : 0;
        const l = lit && lit.i === i ? ease(f, lit.t, 8) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: l > 0 ? KNIGHT : C.card, color: l > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 22px', display: 'flex', alignItems: 'center', fontSize: size, fontWeight: 900, boxShadow: on > 0.05 ? `0 0 0 ${5 * on}px ${LIAR}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on + 0.1 * l})` }}>
            <span style={{ color: l > 0 ? '#fff' : MUT, fontSize: 36, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; size?: number }> = ({ x, y, w, children, size = 42 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '22px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};

const Quote: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontWeight: 800 }}>“{children}”</span>;

// ---------- scenes ----------
const X = (k: number) => 150 + 160 * (k - 1);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const a = s(0, 0.3);
  const dur = Math.round(scene.lines[0].frames * 0.55);
  const p = Math.min(1, Math.max(0, (f - a) / dur));
  const sx = 150 + 1000 * ease(f, a, dur);
  return (
    <>
      <Stage>
        <defs>
          <radialGradient id="spot">
            <stop offset="0%" stopColor={LIAR} stopOpacity={0.5} />
            <stop offset="100%" stopColor={LIAR} stopOpacity={0} />
          </radialGradient>
        </defs>
        {p > 0 && p < 1 && <circle cx={sx} cy={520} r={150} fill="url(#spot)" opacity={Math.sin(Math.PI * p)} />}
        <Crowd y={520} r={52} />
      </Stage>
      <TextRow x={960} y={200} w={1700} align="center" start={s(0, 0.45)} size={92} weight={900}>
        1 of these 11 can’t be a <span style={{ color: LIAR }}>liar</span>.
      </TextRow>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const mode = (k: number): Mode => 'n';
  return (
    <>
      <Stage>
        <Tags y={218} w={116} fs={44} o={ease(f, s(3, 0.5), 8) > 0 ? 1 : 0} mode={mode} since={(k) => s(3, 0.35) + (k - 1) * 4} only={(k) => f >= s(3, 0.35) + (k - 1) * 4} />
        <Crowd y={290} r={34} numSize={48} />
      </Stage>
      <Chip x={180} y={408} start={s(2, 0.15)} color={KNIGHT} size={40} pad={22}>
        knight = always true
      </Chip>
      <Chip x={720} y={408} start={s(2, 0.55)} color={LIAR} size={40} pad={22}>
        liar = always false
      </Chip>
      <QCard x={180} y={500} w={1560} size={42}>
        Eleven people stand in a line, numbered <Tex tex="1" size={44} /> to <Tex tex="11" size={44} />. Each is either a knight, who always tells the truth, or a liar, who always lies. For each <i>k</i>, person <i>k</i> says,{' '}
        <Quote>At most <i>k</i> of us eleven are knights.</Quote>{' '}
        <Mark on={s(4, 0.0)}>How many liars are there?</Mark>
      </QCard>
      <ChoiceRow x={180} y={780} start={(i) => s(4, 0.1) + i * 3} pulse={(i) => s(4, 0.42 + i * 0.1)} size={44} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const dim = 1 - 0.7 * ease(f, s(1, 0), 10);
  const y1 = 190;
  const y2 = 365;
  const y11 = 650;
  const kn = f >= s(2, 0.12);
  return (
    <>
      <Stage>
        <g opacity={ease(f, s(0, 0.02), 10) * dim}>
          <Person x={200} y={y1} r={52} num={1} />
        </g>
        <g opacity={ease(f, s(0, 0.4), 10) * dim}>
          <Person x={200} y={y2} r={52} num={2} />
        </g>
        <text x={200} y={560} fill={MUT} fontFamily={NUNITO} fontWeight={900} fontSize={70} textAnchor="middle" opacity={ease(f, s(0, 0.7), 10) * dim}>
          ⋮
        </text>
        <g opacity={ease(f, s(0, 0.78), 10)}>
          <Person x={200} y={y11} r={52} num={11} st={kn ? 'K' : 'n'} t={s(2, 0.12)} />
        </g>
      </Stage>
      <div style={{ opacity: dim }}>
        <Bubble x={330} y={y1 - 38} w={640} start={s(0, 0.06)}>At most 1 knight</Bubble>
        <Bubble x={330} y={y2 - 38} w={640} start={s(0, 0.44)}>At most 2 knights</Bubble>
      </div>
      <Bubble x={330} y={y11 - 38} w={700} start={s(0, 0.82)} mode={f >= s(1, 0.3) ? 'T' : 'n'}>At most 11 knights</Bubble>
      <TextRow x={1130} y={y11 - 50} start={s(1, 0.5)} size={46} color={KNIGHT} weight={900}>
        <span>
          only 11 people in all,
          <br />
          so it is always true
        </span>
      </TextRow>
      <Chip x={1060} y={250} start={s(2, 0.55)} color={LIAR} size={52}>
        Find: the number of liars
      </Chip>
    </>
  );
};

const LineGrey: React.FC<{ y: number; r?: number; dx?: number; x0?: number; n?: number; numSize?: number }> = ({ y, r = 36, dx = 160, x0 = 150, n = 11, numSize = 48 }) => (
  <Stage>
    <Crowd y={y} r={r} dx={dx} x0={x0} n={n} numSize={numSize} />
  </Stage>
);

const Pause: React.FC<{ scene: Scene; lines: React.ReactNode[]; head: string; children: React.ReactNode }> = ({ scene, lines, head, children }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 180, width: 1020, background: C.card, borderRadius: 32, padding: '30px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 44, fontWeight: 700, marginBottom: 12 }}>{head}</div>
        {lines.map((l, i) => (
          <div key={i} style={{ marginBottom: 8, fontSize: 50, fontWeight: 900 }}>{l}</div>
        ))}
      </div>
      {children}
      <Countdown scene={scene} seconds={5} x={1530} y={470} tick={TICK} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <Pause scene={scene} head="Knights and liars" lines={['11 people, person k says:', '“At most k of us eleven are knights.”', 'How many liars?']}>
    <Stage>
      <Crowd y={640} r={34} dx={96} x0={130} />
    </Stage>
    <ChoiceRow x={100} y={765} start={() => 10} size={44} />
  </Pause>
);

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Tags y={560} />
        <Crowd y={650} r={40} />
      </Stage>
      <TextRow x={100} y={190} start={s(0, 0.25)} size={84} weight={900} color={LIAR}>Guess and check</TextRow>
      <Counter start={s(1, 0.5)} guess="?" truth="?" />
      <div style={{ position: 'absolute', left: 140, top: 335, width: 1260, background: C.card, borderRadius: 28, padding: '22px 40px', borderLeft: `14px solid ${LIAR}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 52, fontWeight: 900, lineHeight: 1.3, ...fadeUp(f, s(2, 0.35)) }}>
        knights tell the truth
        <br />
        <span style={{ color: MUT }}>so</span> true sentences <span style={{ color: LIAR }}>=</span> knights we guess
      </div>
    </>
  );
};

const SolGuesses: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const L = scene.lines;
  const step = (i: number, d: number) => Math.round(L[i].frames * d);
  const evals = [
    { G: 5, from: 0, falseAt: s(1, 0.04), trueAt: (j: number) => s(1, 0.07) + j * step(1, 0.055), signAt: s(2, 0.3), sign: '≠' as const },
    { G: 7, from: s(3, 0.55), falseAt: s(4, 0.08), trueAt: (j: number) => s(4, 0.14) + j * step(4, 0.075), signAt: s(5, 0.1), sign: '≠' as const },
    { G: 6, from: s(5, 0.65), falseAt: s(6, 0.04), trueAt: (j: number) => s(6, 0.08) + j * step(6, 0.07), signAt: s(6, 0.72), sign: '=' as const },
  ];
  const cur = [...evals].reverse().find((e) => f >= e.from)!;
  const mode = (k: number): Mode => (k >= cur.G ? (f >= cur.trueAt(k - cur.G) ? 'T' : 'n') : f >= cur.falseAt ? 'F' : 'n');
  const since = (k: number) => (k >= cur.G ? cur.trueAt(k - cur.G) : cur.falseAt);
  const count = range(12 - cur.G).filter((j) => f >= cur.trueAt(j)).length;
  const gShow = f >= s(0, 0.12);
  const tAll = fadeTo(f, s(8, 0), 0, 10);
  const lineSplit = f >= s(6, 0.82);
  const st = (k: number): St => (lineSplit ? (k >= 6 ? 'K' : 'L') : 'n');
  const countFade = fadeTo(f, s(7, 0), 0, 10);
  const ruleOn = s(0, 0.55);
  return (
    <>
      <Stage>
        <g opacity={tAll}>
          <Tags y={375} mode={mode} since={since} />
          <Crowd y={470} r={42} st={st} since={() => s(6, 0.82)} ring={(k) => (k === 5 ? ease(f, s(7, 0.05), 10) * fadeTo(f, s(8, 0), 0, 8) : 0)} />
          {range(11).map((i) => {
            const k = i + 1;
            const j = k - cur.G;
            const show = j >= 0 && f >= cur.trueAt(j);
            return show ? (
              <g key={k} opacity={countFade * ease(f, cur.trueAt(j), 8)}>
                <circle cx={X(k)} cy={640} r={32} fill={KNIGHT} />
                <text x={X(k)} y={642} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={42} textAnchor="middle" dominantBaseline="central">
                  {j + 1}
                </text>
              </g>
            ) : null;
          })}
        </g>
      </Stage>
      <div style={{ opacity: tAll }}>
        <Counter start={0} guess={gShow ? cur.G : '?'} truth={count > 0 ? count : '?'} sign={f >= cur.signAt ? cur.sign : ''} end={s(7, 0)} />
      </div>
      <TexRow x={150} y={715} start={ruleOn} end={s(3, 0)} tex={'\\text{at most } k \\text{ is true when } k \\ge 5'} size={54} />
      <TextRow x={150} y={715} start={s(3, 0.05)} end={s(3, 0.55)} size={48} color={AMB} weight={900}>too few knights, too many true sentences</TextRow>
      <TextRow x={150} y={715} start={s(5, 0.1)} end={s(5, 0.6)} size={48} color={AMB} weight={900}>5 is too few</TextRow>
      <TexRow x={150} y={715} start={s(5, 0.68)} end={s(6, 0)} tex={'5 < 6 < 7'} size={56} />
      <div style={{ position: 'absolute', left: 150, top: 715, width: 900, whiteSpace: 'nowrap', opacity: countFade }}>
        <Check x={0} y={0} start={s(6, 0.78)}>It matches!</Check>
      </div>
      <div style={{ opacity: tAll }}>
        <TextRow x={150} y={690} start={s(7, 0.2)} size={50} weight={900}>Person 5 says “at most 5 knights”</TextRow>
        <TextRow x={150} y={760} start={s(7, 0.5)} size={50} weight={900} color={LIAR}>There are 6 knights, so it’s a lie</TextRow>
      </div>
      <GuessTable scene={scene} />
    </>
  );
};

const GuessTable: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const cx = (g: number) => 500 + 110 * g;
  const vals = range(12).map((g) => trueAtMost(g === 0 ? 0 : g));
  return (
    <>
      <Stage>
        <g opacity={ease(f, s(8, 0), 10)}>
          {range(12).map((g) => {
            const v = vals[g];
            const fill = g < 6 ? 'rgba(245,159,10,0.2)' : g > 6 ? LIAR + '22' : 'rgba(33,196,93,0.25)';
            const o = ease(f, s(8, 0.04 + g * 0.035), 8);
            return (
              <g key={g} opacity={o}>
                <rect x={cx(g) - 50} y={400} width={100} height={76} rx={16} fill="#fff" stroke={GREY} strokeWidth={3} />
                <text x={cx(g)} y={440} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={54} textAnchor="middle" dominantBaseline="central">{g}</text>
                <rect x={cx(g) - 50} y={500} width={100} height={76} rx={16} fill={fill} stroke={g === 6 ? KNIGHT : GREY} strokeWidth={g === 6 ? 6 : 3} />
                <text x={cx(g)} y={540} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={54} textAnchor="middle" dominantBaseline="central">{v}</text>
              </g>
            );
          })}
          <text x={60} y={440} fill={C.ink} fontFamily={NUNITO} fontWeight={800} fontSize={46} dominantBaseline="central">Guess</text>
          <text x={60} y={540} fill={C.ink} fontFamily={NUNITO} fontWeight={800} fontSize={46} dominantBaseline="central">True</text>
          <g opacity={ease(f, s(8, 0.6), 10)}>
            <Brace x1={cx(0) - 50} x2={cx(5) + 50} y={625} color={AMB} />
            <Brace x1={cx(7) - 50} x2={cx(11) + 50} y={625} color={LIAR} />
            <circle cx={cx(6)} cy={540} r={0} />
          </g>
        </g>
      </Stage>
      <TextRow x={cx(2.5)} y={650} w={700} align="center" start={s(8, 0.6)} size={48} color={AMB} weight={900}>too many true</TextRow>
      <TextRow x={cx(9)} y={650} w={600} align="center" start={s(8, 0.75)} size={48} color={LIAR} weight={900}>too few true</TextRow>
      <TextRow x={cx(6)} y={330} w={400} align="center" start={s(8, 0.45)} size={48} color={KNIGHT} weight={900}>just right</TextRow>
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const end = s(0, 0.93);
  return (
    <>
      <Stage>
        <Crowd y={290} r={42} st={(k) => (k >= 6 ? 'K' : 'L')} since={() => -999} />
        <Brace x1={X(6) - 60} x2={X(11) + 60} y={430} color={KNIGHT} p={ease(f, s(0, 0.2), 14)} />
        <Brace x1={X(1) - 60} x2={X(5) + 60} y={430} color={LIAR} p={ease(f, s(0, 0.68), 14)} />
      </Stage>
      <TextRow x={X(8.5)} y={460} w={700} align="center" start={s(0, 0.22)} size={52} color={KNIGHT} weight={900}>6 knights</TextRow>
      <TextRow x={X(3)} y={460} w={700} align="center" start={s(0, 0.7)} size={52} color={LIAR} weight={900}>5 liars</TextRow>
      <Eq x={200} y={575} size={72} parts={[{ tex: '11', start: s(0, 0.32) }, { tex: '\\; {-} \\; 6', start: s(0, 0.42) }, { tex: '\\; = \\; 5', start: s(0, 0.66), color: LIAR }]} />
      <ChoiceRow x={150} y={730} start={() => 4} lit={{ i: 1, t: end }} />
      <Confetti x={1600} y={700} start={end} seed={7} />
      <Answer x={1600} y={700} value="B" start={end} chime={CHIME} />
    </>
  );
};

const Shortcut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Stage>
        <g opacity={ease(f, s(0, 0.45), 12)}>
          <Person x={420} y={250} r={44} num="K" />
          <text x={720} y={256} fill={MUT} fontFamily={NUNITO} fontWeight={900} fontSize={80} textAnchor="middle" dominantBaseline="central">…</text>
          <Person x={1020} y={250} r={44} num={11} />
          <Brace x1={360} x2={1080} y={365} color={KNIGHT} p={ease(f, s(0, 0.6), 16)} />
        </g>
      </Stage>
      <Chip x={1230} y={225} start={s(0, 0.12)} color={LIAR} size={46}>K = number of knights</Chip>
      <TextRow x={720} y={398} w={700} align="center" start={s(0, 0.62)} size={48} color={KNIGHT} weight={900}>true sentences</TextRow>
      <TexRow x={300} y={495} start={s(1, 0.12)} tex={'11 - K + 1 = 12 - K'} size={60} />
      <TextRow x={1200} y={510} start={s(1, 0.2)} size={46} color={LIAR} weight={900}>both ends count</TextRow>
      <TexRow x={300} y={590} start={s(1, 0.55)} tex={'12 - K = K'} size={60} />
      <TexRow x={300} y={690} start={s(1, 0.8)} tex={'K = 6'} size={68} color={KNIGHT} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const T3 = s(3, 0.1);
  const whatIf = (k: number) => f >= T3 + (k - 1) * 3 && f < s(4, 0);
  const st = (k: number): St => {
    if (f >= s(4, 0.5) && k === 11) return 'K';
    if (f >= s(4, 0.15) && k === 1) return 'L';
    if (f >= T3 + (k - 1) * 3 && f < s(4, 0)) return 'K';
    return 'n';
  };
  // the "?" divider wanders: it has no fixed place yet
  const dv = 150 + 160 * (2.5 + 2 * (0.5 + 0.5 * Math.sin((f - s(2, 0.3)) / 18)));
  const dOn = ease(f, s(2, 0.3), 10) * fadeTo(f, s(3, 0), 0, 10);
  const bad = f >= s(3, 0.75) && f < s(4, 0);
  return (
    <>
      <Stage>
        <Tags y={330} mode={(k) => (k === 1 && bad ? 'F' : 'n')} since={() => s(3, 0.75)} />
        <Crowd y={420} r={42} st={st} dashed={(k) => whatIf(k)} since={(k) => (k === 1 ? s(4, 0.15) : k === 11 ? s(4, 0.5) : -999)} />
        <g opacity={dOn}>
          <line x1={dv} y1={360} x2={dv} y2={500} stroke={C.ink} strokeWidth={6} strokeDasharray="12 9" />
          <circle cx={dv} cy={430 - 90} r={0} />
          <circle cx={dv} cy={545} r={30} fill="#fff" stroke={C.ink} strokeWidth={5} />
          <text x={dv} y={548} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={42} textAnchor="middle" dominantBaseline="central">?</text>
        </g>
      </Stage>
      <TextRow x={100} y={185} start={s(0, 0.3)} size={70} weight={900} color={LIAR}>Find the liars directly</TextRow>
      {/* L2: if "at most 4" is true then "at most 5" is true */}
      <Fade end={s(2, 0)}><Bubble x={190} y={620} w={560} start={s(1, 0.35)} mode="T" size={48}>at most 4 knights</Bubble></Fade>
      <Fade end={s(2, 0)}><div style={{ position: 'absolute', left: 800, top: 620, fontSize: 70, fontWeight: 900, color: MUT, ...fadeUp(f, s(1, 0.6), 10) }}>→</div></Fade>
      <Fade end={s(2, 0)}><Bubble x={950} y={620} w={560} start={s(1, 0.7)} mode="T" size={48}>at most 5 knights</Bubble></Fade>
      <TextRow x={1540} y={630} start={s(1, 0.8)} end={s(2, 0)} size={46} color={KNIGHT} weight={900}>both true</TextRow>
      <TextRow x={120} y={640} start={s(2, 0.15)} end={s(3, 0)} size={50} color={LIAR} weight={900}>liars in front</TextRow>
      <TextRow x={1130} y={640} start={s(2, 0.4)} end={s(3, 0)} size={50} color={KNIGHT} weight={900}>knights at the back</TextRow>
      <TextRow x={150} y={640} start={s(3, 0.42)} end={s(4, 0)} size={50} weight={900}>all 11 knights, but person 1 said “at most 1”</TextRow>
      <TextRow x={150} y={640} start={s(4, 0.1)} size={50} weight={900} color={LIAR}>person 1 is a liar,<span style={{ color: KNIGHT }}> person 11 is a knight</span></TextRow>
    </>
  );
};

// ---- algebra on a schematic line: 1, 2, …, L | L+1, …, 11 ----
const SX = [200, 420, 640, 860, 1140, 1360, 1580];
const SLAB = ['1', '2', '', 'L', 'L+1', '', '11'];

const Sol2Algebra: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const schem = fadeTo(f, s(6, 0.45), 0, 10);
  const real = ease(f, s(6, 0.5), 12);
  const stSch = (i: number): St => {
    if (f < s(0, 0.2)) return 'n';
    if (i <= 3 && i !== 2) return 'L';
    if (i >= 4 && f >= s(0, 0.62) && i !== 5) return 'K';
    return 'n';
  };
  const st11 = (k: number): St => (k >= 6 ? 'K' : 'L');
  const colsFade = fadeTo(f, s(6, 0.4), 0, 10);
  const end = s(6, 0.92);
  return (
    <>
      <Stage>
        <g opacity={schem}>
          {SX.map((x, i) =>
            SLAB[i] === '' ? (
              <text key={i} x={x} y={296} fill={MUT} fontFamily={NUNITO} fontWeight={900} fontSize={80} textAnchor="middle" dominantBaseline="central">…</text>
            ) : (
              <Person key={i} x={x} y={290} r={42} st={stSch(i)} t={i === 3 ? s(0, 0.2) : i === 4 ? s(0, 0.62) : -999} num={SLAB[i]} />
            ),
          )}
          <line x1={1000} y1={225} x2={1000} y2={395} stroke={C.ink} strokeWidth={6} strokeDasharray="12 9" opacity={ease(f, s(0, 0.4), 10)} />
          <Brace x1={SX[0] - 50} x2={SX[3] + 50} y={440} color={LIAR} p={ease(f, s(0, 0.3), 14)} />
          <Brace x1={SX[4] - 60} x2={SX[6] + 60} y={440} color={KNIGHT} p={ease(f, s(0, 0.7), 14)} />
          <Tag x={SX[3]} y={190} label="≤L" w={130} mode={f >= s(1, 0.45) ? 'F' : 'n'} t={s(1, 0.45)} o={ease(f, s(1, 0.15), 8)} />
          <Tag x={SX[4]} y={190} label="≤L+1" w={170} mode={f >= s(4, 0.35) ? 'T' : 'n'} t={s(4, 0.35)} o={ease(f, s(4, 0.1), 8)} />
        </g>
        <g opacity={real}>
          <Tags y={190} o={0} />
          <Crowd y={290} r={42} st={st11} since={() => s(6, 0.5)} />
          <Brace x1={X(1) - 60} x2={X(5) + 60} y={440} color={LIAR} p={ease(f, s(6, 0.55), 14)} />
          <Brace x1={X(6) - 60} x2={X(11) + 60} y={440} color={KNIGHT} p={ease(f, s(6, 0.55), 14)} />
          <line x1={X(5.5)} y1={225} x2={X(5.5)} y2={395} stroke={C.ink} strokeWidth={6} />
        </g>
      </Stage>
      <div style={{ opacity: schem }}>
        <TextRow x={SX[1] + 100} y={470} w={760} align="center" start={s(0, 0.34)} size={46} color={LIAR} weight={900}>persons 1 … L: L liars</TextRow>
        <TextRow x={(SX[4] + SX[6]) / 2} y={470} w={760} align="center" start={s(0, 0.72)} size={46} color={KNIGHT} weight={900}>11 − L knights</TextRow>
      </div>
      <div style={{ opacity: real }}>
        <TextRow x={X(3)} y={470} w={760} align="center" start={s(6, 0.6)} size={52} color={LIAR} weight={900}>5 liars</TextRow>
        <TextRow x={X(8.5)} y={470} w={760} align="center" start={s(6, 0.6)} size={52} color={KNIGHT} weight={900}>6 knights</TextRow>
      </div>
      <div style={{ opacity: colsFade }}>
        <TexRow x={130} y={555} start={s(2, 0.45)} tex={'11 - L > L'} size={52} />
        <TexRow x={130} y={645} start={s(3, 0.2)} tex={'11 > 2L'} size={52} />
        <TexRow x={130} y={735} start={s(3, 0.62)} tex={'L \\le 5'} size={56} color={LIAR} />
        <TexRow x={900} y={555} start={s(4, 0.45)} tex={'11 - L \\le L + 1'} size={52} />
        <TexRow x={900} y={645} start={s(5, 0.25)} tex={'10 \\le 2L'} size={52} />
        <TexRow x={900} y={735} start={s(5, 0.65)} tex={'L \\ge 5'} size={56} color={LIAR} />
      </div>
      <TexRow x={150} y={600} start={s(6, 0.15)} tex={'L \\le 5 \\text{ and } L \\ge 5 \\;\\Rightarrow\\; L = 5'} size={60} color={C.ink} end={s(7, 0)} />
      <TexRow x={150} y={600} start={s(7, 0)} tex={'L = 5'} size={64} color={LIAR} />
      <TextRow x={150} y={710} start={s(7, 0.35)} size={50} weight={900}>a long line, like <span style={{ color: LIAR }}>100</span> people</TextRow>
      <Confetti x={1600} y={690} start={end} seed={11} />
      <Answer x={1600} y={690} value="5" start={end} chime={CHIME} />
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; w: number; start: number; children: React.ReactNode }> = ({ x, y, w, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 104, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.red}`, borderRadius: 24, padding: '0 28px', display: 'block', lineHeight: '94px', fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const lineOn = ease(f, s(3, 0.35), 12);
  const allL = f >= s(3, 0.7);
  const tagT = (k: number) => s(4, 0.1) + (k - 1) * 4;
  return (
    <>
      <TrapCard x={100} y={160} w={820} start={s(0, 0.3)}>
        <span style={{ color: MUT }}>C</span> 6 = <span style={{ color: KNIGHT }}>knights</span>, not liars ✗
      </TrapCard>
      <TrapCard x={1000} y={160} w={820} start={s(1, 0.25)}>
        <span style={{ color: MUT }}>D</span> guess 5 → 7 true sentences ✗
      </TrapCard>
      <TrapCard x={100} y={290} w={820} start={s(2, 0.3)}>
        <span style={{ color: MUT }}>A</span> <Tex tex="11 - 7 = 4" size={48} /> ✗
      </TrapCard>
      <TrapCard x={1000} y={290} w={820} start={s(3, 0.25)}>
        <span style={{ color: MUT }}>E</span> all 11 are liars? ✗
      </TrapCard>
      <div style={{ opacity: 1 - ease(f, s(3, 0.2), 10) }}>
        <ChoiceRow x={330} y={560} start={(i) => s(0, 0.1) + i * 3} pulse={(i) => [s(2, 0.3), s(1, 0.25), s(0, 0.3), 1e9, s(3, 0.25)][i]} size={56} />
      </div>
      <Stage>
        <g opacity={lineOn}>
          <Tags y={470} mode={() => (f >= tagT(1) ? 'T' : 'n')} since={tagT} only={() => true} />
          <Crowd y={550} r={36} st={() => (allL ? 'L' : 'n')} since={() => s(3, 0.7)} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', inset: 0 }}>
        <TextRow x={150} y={668} start={s(4, 0.12)} end={s(5, 0)} size={50} weight={900}>0 knights: every “at most” sentence is true</TextRow>
        <TextRow x={150} y={738} start={s(4, 0.6)} end={s(5, 0)} size={50} weight={900} color={C.red}>but liars can’t say true things ✗</TextRow>
        <Chip x={150} y={690} start={s(5, 0.2)} color={LIAR} size={50}>A guess is an answer only when the check matches</Chip>
      </div>
    </>
  );
};

const VX = (k: number) => 150 + 120 * (k - 1);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Crowd n={14} dx={120} y={250} r={36} />
      </Stage>
      <QCard x={180} y={410} w={1560} size={46}>
        <Tex tex="14" size={48} /> people in a line, numbered <Tex tex="1" size={48} /> to <Tex tex="14" size={48} />. Each is a knight or a liar. Person <i>k</i> says,{' '}
        <Quote>
          <span style={{ color: LIAR, fontWeight: 900 }}>Fewer than</span> <i>k</i> of us fourteen are knights.
        </Quote>{' '}
        <Mark on={s(2, 0)}>How many liars are there?</Mark>
      </QCard>
      <div style={{ opacity: ease(f, 3, 3) }} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <Pause scene={scene} head="Your turn" lines={['14 people, person k says:', '“Fewer than k of us fourteen are knights.”', 'How many liars?']}>
    <Stage>
      <Crowd n={14} dx={76} x0={130} y={660} r={28} numSize={44} />
    </Stage>
  </Pause>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const step = (i: number, d: number) => Math.round(scene.lines[i].frames * d);
  const trueAt = (k: number) => s(1, 0.45) + (k - 8) * step(1, 0.05);
  const mode = (k: number): Mode => (k >= 8 ? (f >= trueAt(k) ? 'T' : 'n') : f >= s(1, 0.4) ? 'F' : 'n');
  const split = f >= s(4, 0.3);
  const st = (k: number): St => (split ? (k >= 8 ? 'K' : 'L') : 'n');
  const cnt = range(7).filter((j) => f >= trueAt(8 + j)).length;
  const fade3 = fadeTo(f, s(3, 0), 0, 10);
  const fade5 = fadeTo(f, s(5, 0), 0, 10);
  const end = s(4, 0.93);
  return (
    <>
      <Stage>
        <Tags n={14} dx={120} y={340} sym="<" w={112} fs={42} mode={mode} since={(k) => (k >= 8 ? trueAt(k) : s(1, 0.4))} />
        <Crowd n={14} dx={120} y={430} r={38} st={st} since={() => s(4, 0.3)} ring={(k) => (k === 7 ? ease(f, s(5, 0.05), 10) : 0)} />
      </Stage>
      <Counter start={s(0, 0.2)} guess={f >= s(0, 0.2) ? 7 : '?'} truth={cnt > 0 ? cnt : '?'} sign={f >= s(2, 0.55) ? '=' : ''} />
      <TextRow x={100} y={190} start={s(0, 0.6)} size={52} color={MUT} weight={900}>half of 14</TextRow>
      <div style={{ opacity: fade3 * fade5 }}>
        <TexRow x={150} y={580} start={s(1, 0.1)} tex={'\\text{fewer than } k \\text{ is true when } k > 7'} size={54} />
        <TexRow x={150} y={680} start={s(2, 0.25)} tex={'14 - 7 = 7'} size={60} />
      </div>
      <TextRow x={150} y={580} start={s(3, 0.1)} end={s(4, 0)} size={50} weight={900}>guess 6 → 8 true: <span style={{ color: AMB }}>too many</span></TextRow>
      <TextRow x={150} y={670} start={s(3, 0.5)} end={s(4, 0)} size={50} weight={900}>guess 8 → 6 true: <span style={{ color: LIAR }}>too few</span></TextRow>
      <div style={{ opacity: fade5 }}>
        <TexRow x={150} y={600} start={s(4, 0.25)} tex={'14 - 7 = 7 \\text{ liars}'} size={64} color={LIAR} />
      </div>
      <div style={{ opacity: fade5 }}>
        <Confetti x={1600} y={700} start={end} seed={5} />
        <Answer x={1600} y={700} value="7" start={end} chime={CHIME} />
      </div>
      <TextRow x={150} y={590} start={s(5, 0.2)} size={50} weight={900}>Person 7 says “fewer than 7 knights”</TextRow>
      <TextRow x={150} y={665} start={s(5, 0.55)} size={50} weight={900} color={LIAR}>exactly 7 are knights, so it’s a lie</TextRow>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [
    { text: 'Guess the knights, then count the true sentences', color: LIAR },
    { text: 'Right only when the two numbers match', color: KNIGHT },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 100, top: 220 + i * 250, width: 840, background: C.card, borderRadius: 28, padding: '30px 40px', borderLeft: `14px solid ${r.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 50, fontWeight: 900, color: r.color, lineHeight: 1.25, ...fadeUp(f, at(scene, i, 0.15)) }}>
          {r.text}
        </div>
      ))}
      <Counter start={at(scene, 1, 0.3)} guess={6} truth={6} sign="=" x={1020} y={330} />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  sol1: Sol1,
  'sol1-guesses': SolGuesses,
  'sol1-answer': Sol1Answer,
  'sol1-shortcut': Shortcut,
  sol2: Sol2,
  'sol2-algebra': Sol2Algebra,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): eleven grey "?" people, each with a speech tag. No colouring, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who’s', <span key="b" style={{ color: LIAR }}>lying?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      {range(11).map((i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const cx = 120 + col * 220;
        const cy = 70 + row * 142;
        return (
          <g key={i}>
            <Tag x={cx} y={cy} label={`≤${i + 1}`} w={150} h={64} fs={50} />
            <Person x={cx} y={cy + 80} r={38} />
          </g>
        );
      })}
    </svg>
  </ThumbFrame>
);

export type { Scene };
