import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-15-exactly-two-of-2-3-5';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // counted regions
const BLUE = C.blue; // circle 2
const VIO = C.violet; // circle 3
const AMB = C.amber; // circle 5
const RED = C.red; // traps / taken out
const OK = C.green; // the answer
const INK = C.ink;
const GREY = '#8a91a0';
const MINUS = '−';

// ---------- numbers (same as verify.py) ----------
// 1..1000, exactly two of 2,3,5: (166-33)+(100-33)+(66-33) = 233. Variant 1..600, 3,4,5: 40+30+20 = 90.
const ANSWERS = ['200', '233', '266', '299', '332'];

// ---------- Venn geometry (Figure A) ----------
const R = 200;
const CIRC = [
  { x: 420, y: 380 },
  { x: 660, y: 380 },
  { x: 540, y: 590 },
];
const COLS = [BLUE, VIO, AMB];
const PAIRS: [number, number, number][] = [
  [0, 1, 2], // 2&3 (top lens)
  [0, 2, 1], // 2&5 (lower-left lens)
  [1, 2, 0], // 3&5 (lower-right lens)
];
const LAB: [number, number][] = [
  [540, 300],
  [420, 540],
  [660, 540],
];
const CEN: [number, number] = [540, 455];
const NAME: [number, number][] = [
  [300, 300],
  [780, 300],
  [540, 720],
];

const arcPts = (P: { x: number; y: number }, Q: { x: number; y: number }, th: number) => {
  const a0 = Math.atan2(Q.y - P.y, Q.x - P.x);
  return range(25).map((i) => {
    const t = a0 - th + (2 * th * i) / 24;
    return [P.x + R * Math.cos(t), P.y + R * Math.sin(t)] as [number, number];
  });
};
const lensPath = (a: number, b: number) => {
  const A = CIRC[a];
  const B = CIRC[b];
  const d = Math.hypot(B.x - A.x, B.y - A.y);
  const th = Math.acos(d / (2 * R));
  const pts = [...arcPts(A, B, th), ...arcPts(B, A, th)];
  return 'M ' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ') + ' Z';
};
const LENS = PAIRS.map(([a, b]) => lensPath(a, b));

const pulse = (f: number, t0: number, dur = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t0) / dur)));

type VP = {
  id: string;
  draw?: number;
  names?: [string, string, string];
  nameO?: number;
  fill?: [number, number, number]; // counted lens regions (lens minus the centre), green
  glow?: [number, number, number];
  outline?: [number, number, number]; // whole pair (lens + centre) outlined
  texts?: [string, string, string, string];
  tO?: [number, number, number, number];
  tCol?: [string, string, string, string];
  hatch?: number;
  cross?: number;
  pull?: number; // lens regions slide slightly apart
  arrow?: number;
  circO?: number;
  children?: React.ReactNode;
};

const Halo: React.FC<{ x: number; y: number; t: string; size?: number; color?: string; o?: number; weight?: number }> = ({ x, y, t, size = 52, color = INK, o = 1, weight = 900 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {t}
    </text>
  );

const Cross: React.FC<{ x: number; y: number; o?: number; s?: number; w?: number }> = ({ x, y, o = 1, s = 34, w = 11 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={RED} strokeWidth={w} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const pullVec = (k: number, pull: number): [number, number] => {
  const dx = LAB[k][0] - CEN[0];
  const dy = LAB[k][1] - CEN[1];
  const n = Math.hypot(dx, dy);
  return [(dx / n) * 12 * pull, (dy / n) * 12 * pull];
};

const VennG: React.FC<VP> = ({
  id,
  draw = 1,
  names = ['2', '3', '5'],
  nameO = 1,
  fill = [0, 0, 0],
  glow = [0, 0, 0],
  outline = [0, 0, 0],
  texts = ['6', '10', '15', '30'],
  tO = [0, 0, 0, 0],
  tCol = [INK, INK, INK, INK],
  hatch = 0,
  cross = 0,
  pull = 0,
  arrow = 0,
  circO = 1,
  children,
}) => (
  <g opacity={circO}>
    <defs>
      {CIRC.map((c, i) => (
        <clipPath id={`${id}c${i}`} key={i}>
          <circle cx={c.x} cy={c.y} r={R} />
        </clipPath>
      ))}
      {CIRC.map((c, i) => (
        <mask id={`${id}m${i}`} key={i} maskUnits="userSpaceOnUse" x={0} y={0} width={1000} height={900}>
          <rect x={0} y={0} width={1000} height={900} fill="#fff" />
          <circle cx={c.x} cy={c.y} r={R} fill="#000" />
        </mask>
      ))}
      <pattern id={`${id}h`} patternUnits="userSpaceOnUse" width={18} height={18} patternTransform="rotate(45)">
        <rect width={18} height={18} fill="#e9ebf1" />
        <rect width={7} height={18} fill={GREY} />
      </pattern>
    </defs>
    {CIRC.map((c, i) => (
      <circle key={i} cx={c.x} cy={c.y} r={R} fill={COLS[i]} fillOpacity={0.1 * Math.min(1, draw * 2)} stroke={COLS[i]} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} transform={`rotate(-90 ${c.x} ${c.y})`} />
    ))}
    {/* counted lens regions (lens minus the centre) */}
    {PAIRS.map(([a, b, t], k) => {
      const [px, py] = pullVec(k, pull);
      const o = fill[k] * 0.35 + glow[k] * 0.3;
      return o > 0 ? (
        <g key={k} transform={`translate(${px} ${py})`}>
          <g clipPath={`url(#${id}c${a})`}>
            <g clipPath={`url(#${id}c${b})`}>
              <rect x={0} y={0} width={1000} height={900} mask={`url(#${id}m${t})`} fill={GRN} opacity={o} />
            </g>
          </g>
        </g>
      ) : null;
    })}
    {/* the centre: all three */}
    {hatch > 0 && (
      <g clipPath={`url(#${id}c0)`}>
        <g clipPath={`url(#${id}c1)`}>
          <g clipPath={`url(#${id}c2)`}>
            <rect x={0} y={0} width={1000} height={900} fill={`url(#${id}h)`} opacity={hatch} />
          </g>
        </g>
      </g>
    )}
    {/* whole pair outlined (lens + centre) */}
    {outline.map((o, k) =>
      o > 0 ? <path key={k} d={LENS[k]} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - o} /> : null,
    )}
    {CIRC.map((c, i) => (
      <circle key={`s${i}`} cx={c.x} cy={c.y} r={R} fill="none" stroke={COLS[i]} strokeWidth={6} opacity={draw >= 1 ? 1 : 0} />
    ))}
    {names.map((n, i) => (
      <Halo key={i} x={NAME[i][0]} y={NAME[i][1]} t={n} size={72} color={COLS[i]} o={nameO * draw} />
    ))}
    {PAIRS.map((_, k) => {
      const [px, py] = pullVec(k, pull);
      return <Halo key={k} x={LAB[k][0] + px} y={LAB[k][1] + py} t={texts[k]} o={tO[k]} color={tCol[k]} />;
    })}
    <Halo x={CEN[0]} y={CEN[1]} t={texts[3]} o={tO[3] * (1 - 0.6 * cross)} color={tCol[3]} />
    <Cross x={CEN[0]} y={CEN[1]} o={cross} />
    {arrow > 0 && (
      <g opacity={arrow}>
        <path d="M 540 330 L 540 440 L 440 520" fill="none" stroke={INK} strokeWidth={7} strokeDasharray="4 14" strokeLinecap="round" />
        <path d="M 440 520 l 4 -34 M 440 520 l 32 -14" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      </g>
    )}
    {children}
  </g>
);

const Venn: React.FC<VP & { x?: number; y?: number; k?: number }> = ({ x = 0, y = 0, k = 1, ...p }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <VennG {...p} />
    </g>
  </svg>
);

const Full: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
    {children}
  </svg>
);

// ---------- html helpers ----------
const Eq: React.FC<{ x: number; y: number; parts: { tex: string; start: number; color?: string }[]; size?: number; end?: number }> = ({ x, y, parts, size = 60, end }) => {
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

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x, y, tex, start, size = 60, color, end }) => (
  <Eq x={x} y={y} parts={[{ tex, start, color }]} size={size} end={end} />
);

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, size = 48, color = INK, weight = 800, end, w, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: w ? 'normal' : 'nowrap', width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, ...fadeUp(f, start), ...(end !== undefined && { opacity: ease(f, start, 14) * fadeTo(f, end, 0, 10) }) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; fill?: boolean; size?: number; pad?: number; end?: number; pulseAt?: number; dim?: number; children: React.ReactNode }> = ({ x, y, start, color = INK, fill = false, size = 52, pad = 30, end, pulseAt, dim = 1, children }) => {
  const f = useCurrentFrame();
  const pz = pulseAt === undefined ? 0 : pulse(f, pulseAt, 26);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: fill ? color : C.card, border: `5px solid ${color}`, color: fill ? '#fff' : color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: pz > 0.05 ? `0 0 0 ${6 * pz}px ${color}55` : '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, transform: `scale(${1 + 0.07 * pz})`, transformOrigin: 'left center', ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * dim * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, start = 0, size = 48, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '24px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...(color && { border: `5px solid ${color}` }), ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulseAt?: (i: number) => number; size?: number }> = ({ x, y, start, pulseAt, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {ANSWERS.map((v, i) => {
        const on = pulseAt ? pulse(f, pulseAt(i), 26) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '6px 22px', display: 'flex', alignItems: 'center', border: '5px solid transparent', boxShadow: on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: C.muted, fontSize: 38, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{v}</span>
          </div>
        );
      })}
    </div>
  );
};

const QCARD = (scene?: Scene, lines?: [number, number]) => {
  const m = (i: number, t: number) => (scene ? at(scene, i, t) : 9999);
  const [a, b] = lines ?? [1, 2];
  return (
    <>
      How many whole numbers <Mark on={m(a, 0.55)}>from 1 to 1000</Mark> are multiples of <Mark on={m(b, 0.4)}>exactly two</Mark> of the numbers 2, 3 and 5?
    </>
  );
};

// small Venn used under the question card
const VK = 0.62;
const VX = -26;
const VY = 348;

const Tag: React.FC<{ ok: boolean; children: React.ReactNode }> = ({ ok, children }) => (
  <span style={{ marginRight: 26 }}>
    {children}
    <span style={{ color: ok ? OK : RED, marginLeft: 6 }}>{ok ? '✓' : '✗'}</span>
  </span>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const p1 = s(1, 0.0);
  const p2 = s(1, 0.4);
  const o1 = pulse(f, p1, 28);
  const o2 = pulse(f, p2, 40);
  return (
    <>
      <Card x={120} y={130} w={1680} size={48} start={-100}>
        {QCARD()}
      </Card>
      <ChoiceRow x={120} y={345} start={() => -100} />
      <Venn x={VX} y={VY} k={VK} id="in" fill={[ease(f, p2, 14), ease(f, p2, 14), ease(f, p2, 14)]} outline={[o1 > 0.02 || f < p2 ? ease(f, p1, 14) * (1 - ease(f, p2, 8)) : 0, 0, 0]} />
      <TextRow x={640} y={470} start={s(0, 0.25)} size={76} color={AMB} weight={900}>
        Which list is longer?
      </TextRow>
      <Chip x={640} y={625} start={s(0, 0.8)} color={INK} size={50} pulseAt={p1}>
        multiples of 6
      </Chip>
      <TextRow x={1105} y={610} start={s(0, 0.9)} size={90} color={AMB} weight={900}>
        ?
      </TextRow>
      <Chip x={1190} y={625} start={s(0, 0.95)} color={GRN} size={50} pulseAt={p2}>
        exactly two of 2, 3, 5
      </Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={120} y={130} w={1680} size={48} start={-100}>
        {QCARD(scene, [2, 3])}
      </Card>
      <ChoiceRow x={120} y={345} start={() => -100} pulseAt={(i) => (i < 3 ? at(scene, 3, 0.1 + i * 0.22) : at(scene, 4, 0.15 + (i - 3) * 0.3))} />
      <Venn x={VX} y={VY} k={VK} id="qu" />
      <div style={{ position: 'absolute', left: 640, top: 560, ...fadeUp(f, at(scene, 0, 0.1)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 110, color: VIO }}>Vantee</span>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginTop: 6 }}>your math tutor</div>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const items = [
    { n: '6', dest: [540, 300] as [number, number], col: GRN, tags: [true, true, false], badge: 'counts: exactly two', bcol: OK, line: 0 },
    { n: '30', dest: [540, 455] as [number, number], col: RED, tags: [true, true, true], badge: 'all three: no', bcol: RED, line: 1 },
    { n: '8', dest: [300, 400] as [number, number], col: RED, tags: [true, false, false], badge: 'only 1: no', bcol: RED, line: 2 },
  ];
  const fillO = ease(f, s(2, 0.65), 24);
  return (
    <>
      <Venn id="as" fill={[fillO, fillO, fillO]} glow={[0, 0, 0]} texts={['6', '10', '15', '30']} tO={[0, 0, 0, 0]}>
        {items.map((it, i) => {
          const y = 270 + i * 215;
          const t0 = s(it.line, 0.12);
          const fly = ease(f, s(it.line, 0.7), 22);
          const cx = 1030 + (it.dest[0] - 1030) * fly;
          const cy = y + (it.dest[1] - y) * fly;
          const o = ease(f, t0, 10);
          return (
            <g key={i}>
              <circle cx={1030} cy={y} r={52} fill="none" stroke={C.line} strokeWidth={5} strokeDasharray="10 8" opacity={o} />
              <Halo x={1030} y={y + 2} t={it.n} size={it.n.length > 1 ? 46 : 54} color={GREY} o={o * 0.45 * fly} />
              <g opacity={o}>
                <circle cx={cx} cy={cy} r={fly > 0.5 ? 44 : 52} fill={C.card} stroke={it.col} strokeWidth={6} />
                <Halo x={cx} y={cy + 2} t={it.n} size={it.n.length > 1 ? 46 : 54} />
              </g>
            </g>
          );
        })}
      </Venn>
      {items.map((it, i) => {
        const y = 270 + i * 215;
        return (
          <div key={i}>
            <TextRow x={1130} y={y - 44} start={s(it.line, 0.3)} size={52}>
              <Tag ok={it.tags[0]}>÷2</Tag>
              <Tag ok={it.tags[1]}>÷3</Tag>
              <Tag ok={it.tags[2]}>÷5</Tag>
            </TextRow>
            <Chip x={1130} y={y + 24} start={s(it.line, 0.55)} color={it.bcol} fill size={44} pad={26}>
              {it.badge}
            </Chip>
          </div>
        );
      })}
    </>
  );
};

const Pause: React.FC<{ scene: Scene; choices?: boolean; children: React.ReactNode }> = ({ scene, choices, children }) => (
  <>
    <Card x={100} y={170} w={1000} size={44}>
      {children}
    </Card>
    {choices && <ChoiceRow x={100} y={490} start={() => 10} size={48} />}
    <Countdown scene={scene} seconds={5} x={1480} y={480} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <Pause scene={scene} choices>{QCARD()}</Pause>;

const Sol1Six: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const e = (i: number, t: number, d = 14) => ease(f, s(i, t), d);
  const chipT = [s(1, 0.3), s(1, 0.55), s(1, 0.8)];
  const glow = [0, 1, 2].map((k) => Math.max(pulse(f, s(0, 0.15 + 0.25 * k), 26), pulse(f, chipT[k], 24))) as [number, number, number];
  const texts: [string, string, string, string] = [f >= s(7, 0.55) ? '133' : f >= s(4, 0.7) ? '166' : '6', '10', '15', '30'];
  const tO: [number, number, number, number] = [e(2, 0.3), 0, 0, e(5, 0.45)];
  const tCol: [string, string, string, string] = [f >= s(7, 0.55) ? '#0a8f5e' : INK, INK, INK, RED];
  const fade = s(5, 0.05);
  const evens = range(10).map((i) => (i + 1) * 2);
  const flyT = ease(f, s(6, 0.55), 26);
  return (
    <>
      <Venn id="s1" fill={[1, 1, 1]} glow={glow} outline={[e(2, 0.35, 18), 0, 0]} texts={texts} tO={tO} tCol={tCol} hatch={e(5, 0.4)} cross={e(6, 0.5, 10)}>
        {f >= s(6, 0.55) && f < s(7, 0.2) && (
          <g opacity={1 - ease(f, s(7, 0.0), 10)}>
            <Halo x={CEN[0] + 400 * flyT} y={CEN[1] + 160 * flyT} t={`${MINUS}33`} size={64} color={RED} />
          </g>
        )}
      </Venn>
      {[0, 1, 2].map((k) => (
        <Chip key={k} x={960 + k * 270} y={170} start={chipT[k]} color={[BLUE, BLUE, VIO][k]} size={56} dim={k === 0 || f < s(2, 0.0) ? 1 : 0.35}>
          <span style={{ color: BLUE }}>{['2', '2', '3'][k]}</span>
          <span style={{ color: INK }}>&amp;</span>
          <span style={{ color: [VIO, AMB, AMB][k] }}>{['3', '5', '5'][k]}</span>
        </Chip>
      ))}
      <TextRow x={960} y={275} start={s(2, 0.45)} size={56} color={INK} end={fade}>
        = multiples of 6
      </TextRow>
      {evens.map((n, i) => {
        const hi = n % 6 === 0;
        const hiAt = [s(3, 0.56), s(3, 0.68), s(3, 0.8)][n / 6 - 1] ?? 0;
        const on = hi ? ease(f, hiAt, 8) : 0;
        return (
          <div key={n} style={{ position: 'absolute', left: 960 + i * 82, top: 375, width: 74, textAlign: 'center', fontSize: 52, fontWeight: 900, color: on > 0.5 ? '#fff' : INK, background: on > 0.5 ? VIO : 'transparent', borderRadius: 16, opacity: ease(f, s(3, 0.12 + i * 0.03), 8) * fadeTo(f, fade, 0, 10), transform: `scale(${1 + 0.1 * pulse(f, hiAt, 18) * (hi ? 1 : 0)})` }}>
            {n}
          </div>
        );
      })}
      <TextRow x={960} y={455} start={s(3, 0.5)} size={44} color={VIO} end={fade}>
        every 3rd even number is a multiple of 3
      </TextRow>
      <TexRow x={960} y={530} tex="6 \times 166 = 996" start={s(4, 0.3)} size={60} end={fade} />
      <Chip x={960} y={335} start={s(5, 0.5)} color={RED} fill size={50}>
        multiples of 30 fit all three
      </Chip>
      <TexRow x={960} y={470} tex="30 \times 33 = 990 \;\Rightarrow\; 33" start={s(6, 0.2)} size={60} />
      <TexRow x={960} y={590} tex="166 - 33 = 133" start={s(7, 0.25)} size={68} color={OK} />
    </>
  );
};

const Sol1Rest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const e = (i: number, t: number, d = 14) => ease(f, s(i, t), d);
  const t1: string = f >= s(1, 0.6) ? '67' : f >= s(0, 0.7) ? '100' : '10';
  const t2: string = f >= s(3, 0.5) ? '33' : f >= s(2, 0.75) ? '66' : '15';
  const gone = s(4, 0.0);
  const pull = e(4, 0.2, 20) * (1 - e(6, 0.1, 14));
  const flash = Math.max(pulse(f, s(1, 0.2), 22), pulse(f, s(3, 0.1), 22));
  return (
    <>
      <Venn
        id="s2"
        fill={[1, 1, 1]}
        glow={[0, 0, 0]}
        outline={[0, e(0, 0.0, 18) * (1 - e(2, 0.0, 8)), e(2, 0.05, 18) * (1 - e(3, 0.9, 8))]}
        texts={['133', t1, t2, '30']}
        tO={[1, e(0, 0.1), e(2, 0.1), 1]}
        tCol={['#0a8f5e', INK, INK, RED]}
        hatch={1}
        cross={0.7 + 0.3 * flash}
        pull={pull}
        arrow={e(4, 0.45) * (1 - e(5, 0.0, 8))}
      />
      <TexRow x={960} y={190} tex="10 \times 100 = 1000 \;\Rightarrow\; 100" start={s(0, 0.5)} size={60} end={gone} />
      <TexRow x={960} y={290} tex="100 - 33 = 67" start={s(1, 0.55)} size={60} end={gone} />
      <TexRow x={960} y={400} tex="15 \times 66 = 990 \;\Rightarrow\; 66" start={s(2, 0.6)} size={60} end={gone} />
      <TexRow x={960} y={500} tex="66 - 33 = 33" start={s(3, 0.4)} size={60} end={gone} />
      <TextRow x={960} y={610} start={s(3, 0.65)} size={48} color={RED} end={gone}>
        multiples of 30: counted 0 times
      </TextRow>
      <TextRow x={960} y={230} start={s(4, 0.3)} size={50} color={INK} w={880} end={s(5, 0.0)}>
        Two groups at once would mean all three, and those are already taken out.
      </TextRow>
      <Eq
        x={960}
        y={330}
        size={70}
        parts={[
          { tex: '133 + 67 + 33', start: s(5, 0.45) },
          { tex: '= 233', start: s(6, 0.5), color: OK },
        ]}
      />
      <Confetti x={1400} y={380} start={s(6, 0.5)} seed={7} />
      <Answer x={1740} y={560} value="B" start={s(6, 0.88)} chime={CHIME} />
      <Chip x={960} y={640} start={s(7, 0.3)} color={INK} size={54}>
        multiples of 6: 166
      </Chip>
      <div style={{ position: 'absolute', left: 960, top: 735, ...fadeUp(f, s(7, 0.6)) }}>
        <Chip x={0} y={0} start={s(7, 0.6)} color={OK} fill size={60} pulseAt={s(7, 0.7)}>
          exactly two: 233
        </Chip>
      </div>
      <TextRow x={1580} y={745} start={s(7, 0.8)} size={52} color={OK}>
        longer ✓
      </TextRow>
    </>
  );
};

// ---------- Figure B: block of 30 ----------
const TX = 120;
const TY = 170;
const tileXY = (n: number): [number, number] => [TX + ((n - 1) % 6) * 122, TY + Math.floor((n - 1) / 6) * 92];
const GROUPS: { ns: number[]; cols: [string, string] }[] = [
  { ns: [6, 12, 18, 24], cols: [BLUE, VIO] },
  { ns: [10, 20], cols: [BLUE, AMB] },
  { ns: [15], cols: [VIO, AMB] },
];

const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; n: string; on?: number; cols?: [string, string]; grey?: number; ex?: number; o?: number; size?: number }> = ({ x, y, w = 110, h = 80, n, on = 0, cols, grey = 0, ex = 0, o = 1, size = 52 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={x} y={y} width={w} height={h} rx={12} fill={C.card} stroke={C.line} strokeWidth={4} />
      {on > 0 && cols && (
        <>
          <rect x={x} y={y} width={w} height={h} rx={12} fill={GRN} fillOpacity={0.35 * on} />
          <rect x={x} y={y} width={w} height={h} rx={12} fill="none" stroke={cols[0]} strokeWidth={7} opacity={on} />
          <rect x={x} y={y} width={w} height={h} rx={12} fill="none" stroke={cols[1]} strokeWidth={7} strokeDasharray={`${(w + h) / 2} ${(w + h) / 2}`} opacity={on} />
        </>
      )}
      {grey > 0 && <rect x={x} y={y} width={w} height={h} rx={12} fill={GREY} fillOpacity={0.35 * grey} />}
      <Halo x={x + w / 2} y={y + h / 2 + 2} t={n} size={size} color={ex > 0 ? GREY : INK} />
      <Cross x={x + w / 2} y={y + h / 2} o={ex} s={26} w={9} />
    </g>
  );

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const e = (i: number, t: number, d = 14) => ease(f, s(i, t), d);
  const hiT: Record<number, number> = { 6: s(3, 0.33), 12: s(3, 0.46), 18: s(3, 0.58), 24: s(3, 0.72), 10: s(4, 0.45), 20: s(4, 0.6), 15: s(5, 0.5) };
  const gridO = e(2, 0.1) * (1 - e(8, 0.0, 10));
  const demoO = e(1, 0.0, 10) * (1 - e(2, 0.0, 8));
  const rowsEnd = s(7, 0.05);
  const strip = e(8, 0.1, 14) * (1 - e(11, 0.0, 10));
  const stripX = (i: number) => 120 + i * 168;
  const lit1 = (i: number) => (i === 5 || i === 9 ? e(9, 0.15 + (i === 9 ? 0.2 : 0), 10) : 0);
  const gridTiles = range(30).map((i) => i + 1);
  return (
    <>
      <TexRow x={900} y={180} tex="30 = 2 \times 3 \times 5" start={s(0, 0.45)} size={66} end={s(2, 0.0)} />
      {/* L2: +30 keeps the pattern */}
      <Full>
        <g opacity={demoO}>
          <Tile x={900} y={290} n="6" on={1} cols={[BLUE, VIO]} />
          <path d="M 1030 330 L 1170 330" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <path d="M 1170 330 l -24 -18 M 1170 330 l -24 18" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <Halo x={1100} y={374} t="+30" size={52} color={INK} />
          <rect x={1190} y={290} width={110} height={80} rx={12} fill="none" stroke={GREY} strokeWidth={5} strokeDasharray="12 9" />
          <Halo x={1245} y={332} t="36" size={52} color={GREY} />
        </g>
        <g opacity={gridO}>
          {gridTiles.map((n) => {
            const [x, y] = tileXY(n);
            const o = ease(f, s(2, 0.1) + ((n - 1) % 6) * 2 + Math.floor((n - 1) / 6) * 4, 10);
            const g = GROUPS.find((gr) => gr.ns.includes(n));
            const on = g ? ease(f, hiT[n], 10) : 0;
            const is30 = n === 30;
            return <Tile key={n} x={x} y={y} n={`${n}`} on={on} cols={g?.cols} grey={is30 ? e(5, 0.7) : 0} ex={is30 ? e(5, 0.75, 8) : 0} o={o} />;
          })}
        </g>
      </Full>
      <TextRow x={1330} y={300} start={s(1, 0.75)} size={52} color={INK} end={s(2, 0.0)}>
        same pattern
      </TextRow>
      <TextRow x={900} y={425} start={s(1, 0.55)} size={50} end={s(2, 0.0)}>
        <Tag ok>÷2</Tag>
        <Tag ok>÷3</Tag>
        <Tag ok={false}>÷5</Tag>
      </TextRow>
      {/* tally */}
      {[
        { t: 'multiples of 6, not 30', v: '4', cols: [BLUE, VIO] as [string, string], at0: s(3, 0.8) },
        { t: 'multiples of 10, not 30', v: '2', cols: [BLUE, AMB] as [string, string], at0: s(4, 0.7) },
        { t: 'multiples of 15, not 30', v: '1', cols: [VIO, AMB] as [string, string], at0: s(5, 0.65) },
      ].map((r, i) => (
        <div key={i}>
          <TextRow x={980} y={190 + i * 92} start={r.at0} size={48} end={rowsEnd}>
            {r.t}
          </TextRow>
          <Chip x={1620} y={184 + i * 92} start={r.at0} color={GRN} fill size={52} pad={34} end={rowsEnd}>
            {r.v}
          </Chip>
          <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, r.at0, 10) * fadeTo(f, rowsEnd, 0, 10) }}>
            <rect x={900} y={194 + i * 92} width={58} height={44} rx={8} fill={GRN} fillOpacity={0.35} stroke={r.cols[0]} strokeWidth={6} />
            <rect x={900} y={194 + i * 92} width={58} height={44} rx={8} fill="none" stroke={r.cols[1]} strokeWidth={6} strokeDasharray="51 51" />
          </svg>
        </div>
      ))}
      <TexRow x={900} y={470} tex="4 + 2 + 1 = 7" start={s(6, 0.4)} size={70} end={s(8, 0.05)} />
      <TexRow x={900} y={585} tex="33 \times 30 = 990" start={s(7, 0.2)} size={60} end={s(8, 0.05)} />
      <TexRow x={900} y={690} tex="33 \times 7 = 231" start={s(7, 0.7)} size={60} end={s(8, 0.05)} />
      {/* L9-L11: the last ten numbers */}
      <Chip x={1330} y={135} start={s(8, 0.3)} color={INK} size={52} end={s(11, 0.0)}>
        231 so far
      </Chip>
      <Full>
        <g opacity={strip}>
          {range(10).map((i) => (
            <g key={i}>
              <Tile x={stripX(i)} y={250} w={150} h={84} n={`${i + 1}`} on={lit1(i)} cols={[BLUE, i === 5 ? VIO : AMB]} size={56} o={ease(f, s(8, 0.15 + i * 0.02), 8)} />
              <Tile x={stripX(i)} y={400} w={150} h={84} n={`${991 + i}`} on={lit1(i)} cols={[BLUE, i === 5 ? VIO : AMB]} size={56} o={ease(f, s(8, 0.5 + i * 0.03), 8)} />
              <path d={`M ${stripX(i) + 75} 342 L ${stripX(i) + 75} 390 m -12 -14 l 12 14 l 12 -14`} stroke={GREY} strokeWidth={5} fill="none" strokeLinecap="round" opacity={ease(f, s(8, 0.7), 10)} />
            </g>
          ))}
        </g>
      </Full>
      <TextRow x={120} y={175} start={s(8, 0.15)} size={44} color={C.muted} end={s(11, 0.0)}>
        start of a block
      </TextRow>
      <TextRow x={120} y={495} start={s(8, 0.5)} size={44} color={C.muted} end={s(11, 0.0)}>
        the last 10 numbers
      </TextRow>
      <Chip x={120} y={600} start={s(9, 0.45)} color={GRN} fill size={72} pad={40} end={s(11, 0.0)}>
        +2
      </Chip>
      <TexRow x={520} y={600} tex="231 + 2 = 233" start={s(10, 0.3)} size={72} end={s(11, 0.0)} />
      <TextRow x={1130} y={612} start={s(10, 0.6)} size={56} color={OK} end={s(11, 0.0)}>
        matches ✓
      </TextRow>
      <Card x={300} y={300} w={1300} size={54} start={s(11, 0.15)} color={GRN}>
        When one block is quick to list, use blocks of 30. It is also a great double check.
      </Card>
    </>
  );
};

// ---------- Figure C: the trap ladder ----------
const RUNGS: { tex: string; letter: string; y: number; line: number; good?: boolean }[] = [
  { tex: '166 + 100 + 66 = 332', letter: 'E', y: 150, line: 1 },
  { tex: '332 - 33 = 299', letter: 'D', y: 275, line: 3 },
  { tex: '332 - 2 \\cdot 33 = 266', letter: 'C', y: 400, line: 4 },
  { tex: '332 - 3 \\cdot 33 = 233', letter: 'B', y: 525, line: 7, good: true },
  { tex: '332 - 4 \\cdot 33 = 200', letter: 'A', y: 650, line: 6 },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const e = (i: number, t: number, d = 14) => ease(f, s(i, t), d);
  const ladderEnd = s(8, 0.05);
  // number of take-outs shown: 0, 1, 2, (3 = the extra one on A is a 4th), then back to 3
  const n = f < s(3, 0.5) ? 0 : f < s(4, 0.5) ? 1 : f < s(6, 0.5) ? 2 : f < s(7, 0.3) ? 4 : 3;
  const timesCounted = f < s(2, 0.3) ? null : 3 - n;
  const boxX = [130, 290, 450];
  const crossed = (k: number) => (n >= 3 ? 1 : n > k ? 1 : 0) * e(3, 0.5, 8);
  const bcol = timesCounted === null ? C.muted : timesCounted < 0 ? RED : timesCounted === 0 ? OK : INK;
  const pop4 = pulse(f, s(6, 0.55), 30);
  return (
    <>
      <TextRow x={120} y={150} start={s(0, 0.4)} size={54} w={800} color={INK} end={ladderEnd}>
        How many times do you take out 33?
      </TextRow>
      <Full>
        <g opacity={fadeTo(f, ladderEnd, 0, 10)}>
          <rect x={150} y={330} width={200} height={140} rx={22} fill={C.card} stroke={RED} strokeWidth={6} />
          <Halo x={250} y={402} t="30" size={92} />
          {/* three list boxes */}
          {boxX.map((x, k) => {
            const o = e(2, 0.15 + k * 0.1, 10);
            return (
              <g key={k} opacity={o}>
                <rect x={x} y={560} width={150} height={110} rx={16} fill={C.card} />
                <rect x={x} y={560} width={150} height={110} rx={16} fill="none" stroke={C.line} strokeWidth={5} />
                <Halo x={x + 75} y={535} t={['6', '10', '15'][k]} size={48} color={GREY} />
                <Halo x={x + 75} y={617} t="30" size={56} color={crossed(k) ? GREY : INK} />
                <Cross x={x + 75} y={617} o={crossed(k)} s={26} w={9} />
              </g>
            );
          })}
        </g>
      </Full>
      {/* counter badge */}
      <div style={{ position: 'absolute', left: 620, top: 330, width: 330, textAlign: 'center', opacity: e(0, 0.6) * fadeTo(f, ladderEnd, 0, 10) }}>
        <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>times counted</div>
        <div style={{ margin: '6px auto 0', width: 190, height: 130, borderRadius: 26, background: C.card, border: `6px solid ${bcol}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: bcol, transform: `scale(${1 + 0.1 * Math.max(pop4, 0)})` }}>
          {timesCounted === null ? '?' : timesCounted < 0 ? `${MINUS}${-timesCounted}` : timesCounted}
        </div>
      </div>
      <TextRow x={100} y={700} start={s(6, 0.4)} size={50} color={RED} end={s(7, 0.3)}>
        counted {MINUS}1 times?!
      </TextRow>
      <TextRow x={100} y={700} start={s(7, 0.5)} size={50} color={OK} end={ladderEnd}>
        counted 0 times ✓
      </TextRow>
      {/* ladder */}
      {RUNGS.map((r, i) => {
        const t0 = s(r.line, r.good ? 0.45 : 0.3);
        const o = ease(f, t0, 12);
        const col = r.good ? OK : RED;
        return (
          <div key={i} style={{ position: 'absolute', left: 980, top: r.y, width: 880, height: 100, background: r.good ? 'rgba(33,196,93,0.14)' : C.card, border: `6px solid ${col}`, borderRadius: 24, display: 'flex', alignItems: 'center', gap: 24, padding: '0 28px', boxSizing: 'border-box', opacity: o * fadeTo(f, ladderEnd, 0, 10), transform: `translateX(${(1 - o) * 40}px)`, boxShadow: '0 6px 20px rgba(30,40,80,0.07)' }}>
            <div style={{ fontSize: 40, fontWeight: 900, color: C.muted, width: 40 }}>{r.letter}</div>
            <Tex tex={r.tex} size={54} />
            <div style={{ marginLeft: 'auto', fontSize: 56, fontWeight: 900, color: col }}>{r.good ? '✓' : '✗'}</div>
          </div>
        );
      })}
      <Chip x={1400} y={487} start={s(5, 0.1)} color={AMB} fill size={44} pad={22} end={s(6, 0.1)}>
        = AT LEAST two
      </Chip>
      <TextRow x={980} y={765} start={s(5, 0.5)} size={46} color={INK} end={s(6, 0.1)}>
        exactly two needs the badge at 0
      </TextRow>
      <Card x={300} y={280} w={1400} size={56} start={s(8, 0.2)} color={GRN}>
        Test one number, like 30: how many times did you count it?
      </Card>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Card x={960} y={170} w={900} size={52} start={-100}>
      Whole numbers <Mark on={at(scene, 0, 0.55)}>from 1 to 600</Mark>: how many are multiples of <Mark on={at(scene, 1, 0.35)}>exactly two</Mark> of 3, 4 and 5?
    </Card>
    <Venn id="va" names={['3', '4', '5']} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={170} w={1100} size={50}>
      Whole numbers from 1 to 600: how many are multiples of exactly two of 3, 4 and 5?
    </Card>
    <Countdown scene={scene} seconds={5} x={1480} y={480} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const e = (i: number, t: number, d = 14) => ease(f, s(i, t), d);
  const t3: [string, string, string, string] = [
    f >= s(3, 0.1) ? '40' : f >= s(2, 0.25) ? '50' : '12',
    f >= s(3, 0.4) ? '30' : f >= s(2, 0.45) ? '40' : '15',
    f >= s(3, 0.7) ? '20' : f >= s(2, 0.65) ? '30' : '20',
    f >= s(2, 0.82) ? '10' : '60',
  ];
  return (
    <>
      <Venn id="vb" names={['3', '4', '5']} fill={[1, 1, 1]} texts={t3} tO={[e(0, 0.7), e(0, 0.8), e(0, 0.9), e(1, 0.3)]} tCol={[INK, INK, INK, RED]} hatch={e(1, 0.4)} cross={e(2, 0.8, 10)} />
      <TexRow x={960} y={190} tex="600 \div 12 = 50" start={s(2, 0.2)} size={62} />
      <TexRow x={960} y={285} tex="600 \div 15 = 40" start={s(2, 0.4)} size={62} />
      <TexRow x={960} y={380} tex="600 \div 20 = 30" start={s(2, 0.6)} size={62} />
      <TexRow x={960} y={475} tex="600 \div 60 = 10" start={s(2, 0.8)} size={62} color={RED} />
      <TexRow x={960} y={620} tex="40 + 30 + 20 = 90" start={s(3, 0.5)} size={74} color={OK} />
      <Confetti x={1400} y={650} start={s(3, 0.55)} seed={11} />
      <Answer x={1790} y={590} value="90" start={s(3, 0.92)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Venn id="rc" fill={[1, 1, 1]} hatch={1} cross={1} texts={['6', '10', '15', '30']} tO={[0, 0, 0, 0]} />
      <TexRow x={960} y={180} tex="(\text{2 \& 3} - \text{all three})" start={s(0, 0.4)} size={58} />
      <TexRow x={960} y={285} tex="+\;(\text{2 \& 5} - \text{all three})" start={s(0, 0.55)} size={58} />
      <TexRow x={960} y={390} tex="+\;(\text{3 \& 5} - \text{all three})" start={s(0, 0.7)} size={58} />
      <Chip x={960} y={540} start={s(1, 0.3)} color={OK} fill size={54}>
        no overlap, so just add ✓
      </Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-six': Sol1Six,
  'sol1-rest': Sol1Rest,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the Venn diagram with the three pair regions green and the
// all-three centre hatched with a red X. No counts, no 233, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Exactly', <span key="t" style={{ color: RED }}>TWO</span>, 'of 2, 3, 5?']}>
    <svg viewBox="200 160 680 660" style={{ width: '100%', height: '100%' }}>
      <VennG id="th" fill={[1, 1, 1]} hatch={1} cross={1} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
