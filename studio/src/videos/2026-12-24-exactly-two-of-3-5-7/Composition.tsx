import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-exactly-two-of-3-5-7';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // counted regions
const BLUE = C.blue; // circle 3
const VIO = C.violet; // circle 5
const AMB = C.amber; // circle 7
const RED = C.red; // traps / taken out
const OK = C.green; // the answer
const INK = C.ink;
const GREY = '#8a91a0';
const MINUS = '−';

// ---------- numbers (same as verify.py) ----------
// 1..999, exactly two of 3,5,7: (66-9)+(47-9)+(28-9) = 114. Variant 1..600, 3,4,5: 40+30+20 = 90.
const ANSWERS = ['105', '114', '123', '132', '141'];

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of the nth occurrence of a spoken phrase in line i. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const line = (s: Scene, i: number) => {
  if (!s.lines[i]) throw new Error(`no line ${i} in ${s.id}`);
  return s.lines[i].from;
};

// ---------- Venn geometry (Figure A) ----------
const R = 200;
const CIRC = [
  { x: 420, y: 380 },
  { x: 660, y: 380 },
  { x: 540, y: 590 },
];
const COLS = [BLUE, VIO, AMB];
const PAIRS: [number, number, number][] = [
  [0, 1, 2], // 3&5 (top lens)
  [0, 2, 1], // 3&7 (lower-left lens)
  [1, 2, 0], // 5&7 (lower-right lens)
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
  nameS?: number;
  crossS?: number;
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
  names = ['3', '5', '7'],
  nameO = 1,
  fill = [0, 0, 0],
  glow = [0, 0, 0],
  outline = [0, 0, 0],
  texts = ['15', '21', '35', '105'],
  tO = [0, 0, 0, 0],
  tCol = [INK, INK, INK, INK],
  hatch = 0,
  cross = 0,
  pull = 0,
  arrow = 0,
  circO = 1,
  nameS = 72,
  crossS = 44,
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
      <Halo key={i} x={NAME[i][0]} y={NAME[i][1]} t={n} size={nameS} color={COLS[i]} o={nameO * draw} />
    ))}
    {PAIRS.map((_, k) => {
      const [px, py] = pullVec(k, pull);
      return <Halo key={k} x={LAB[k][0] + px} y={LAB[k][1] + py} t={texts[k]} o={tO[k]} color={tCol[k]} />;
    })}
    <Cross x={CEN[0]} y={CEN[1]} o={cross} s={crossS} />
    <Halo x={CEN[0]} y={CEN[1]} t={texts[3]} o={tO[3]} color={cross > 0.5 ? GREY : tCol[3]} />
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
            <span style={{ color: C.muted, fontSize: 48, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{v}</span>
          </div>
        );
      })}
    </div>
  );
};

const QCARD = (m1 = 9999, m2 = 9999) => (
  <>
    How many <Mark on={m1}>positive whole numbers less than 1000</Mark> are divisible by <Mark on={m2}>exactly two</Mark> of the numbers 3, 5 and 7?
  </>
);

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
  const two = wf(scene, 0, 'exactly two');
  const on = ease(f, two, 12);
  return (
    <>
      <Card x={120} y={130} w={1680} size={48} start={-100}>
        {QCARD()}
      </Card>
      <ChoiceRow x={120} y={345} start={() => -100} />
      <Venn x={VX} y={VY} k={VK} id="in" nameS={80} />
      {['3', '5', '7'].map((n, i) => (
        <Chip key={n} x={720 + i * 210} y={540} start={6 + i * 8} color={COLS[i]} fill={i < 2 && on > 0.5} size={110} pad={56} pulseAt={i < 2 ? two : undefined} dim={i === 2 ? 1 - 0.6 * on : 1}>
          {n}
        </Chip>
      ))}
      <TextRow x={720} y={730} start={two} size={60} color={GRN} weight={900}>
        exactly two
      </TextRow>
      <TextRow x={1400} y={500} start={wf(scene, 0, 'how many')} size={170} color={INK} weight={900}>
        ?
      </TextRow>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={120} y={130} w={1680} size={48} start={-100}>
        {QCARD(wf(scene, 1, 'positive'), wf(scene, 2, 'exactly'))}
      </Card>
      <ChoiceRow x={120} y={345} start={() => -100} pulseAt={(i) => wf(scene, 3, 'one hundred', i)} />
      <Venn x={VX} y={VY} k={VK} id="qu" nameS={80} />
      <div style={{ position: 'absolute', left: 640, top: 560, ...fadeUp(f, line(scene, 0) + 4) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 110, color: VIO }}>Vantee</span>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginTop: 6 }}>your math tutor</div>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const items = [
    { n: '15', dest: [540, 300] as [number, number], col: GRN, y: 290, at: wf(scene, 0, 'fifteen'), tagAt: [wf(scene, 0, 'three'), wf(scene, 0, 'five'), wf(scene, 0, 'seven')], tags: [true, true, false], badge: 'exactly two: counts', bcol: OK, badgeAt: wf(scene, 0, 'counts'), flyAt: wf(scene, 0, 'exactly') },
    { n: '210', dest: [540, 455] as [number, number], col: RED, y: 540, at: wf(scene, 1, 'two hundred ten'), tagAt: [wf(scene, 1, 'all three'), wf(scene, 1, 'all three') + 8, wf(scene, 1, 'all three') + 16], tags: [true, true, true], badge: '3, not 2: no', bcol: RED, badgeAt: wf(scene, 1, 'does'), flyAt: wf(scene, 1, "that's") },
  ];
  const fill = ease(f, items[0].badgeAt, 20);
  return (
    <>
      <Venn id="as" fill={[fill, 0, 0]}>
        {items.map((it) => {
          const fly = ease(f, it.flyAt, 22);
          const cx = 1030 + (it.dest[0] - 1030) * fly;
          const cy = it.y + (it.dest[1] - it.y) * fly;
          return (
            <g key={it.n} opacity={ease(f, it.at, 10)}>
              <circle cx={cx} cy={cy} r={it.n.length > 2 ? 62 : 54} fill={C.card} stroke={it.col} strokeWidth={6} />
              <Halo x={cx} y={cy + 2} t={it.n} size={52} />
            </g>
          );
        })}
      </Venn>
      {items.map((it) => (
        <div key={it.n}>
          <div style={{ position: 'absolute', left: 1130, top: it.y - 70, display: 'flex', fontSize: 52, fontWeight: 800, color: INK, whiteSpace: 'nowrap' }}>
            {['3', '5', '7'].map((d, k) => (
              <span key={d} style={{ opacity: ease(f, it.tagAt[k], 8) }}>
                <Tag ok={it.tags[k]}>÷{d}</Tag>
              </span>
            ))}
          </div>
          <Chip x={1130} y={it.y + 8} start={it.badgeAt} color={it.bcol} fill size={48} pad={26}>
            {it.badge}
          </Chip>
        </div>
      ))}
      <TextRow x={960} y={740} start={wf(scene, 0, 'multiple')} size={48} color={C.muted}>
        divisible by 3 = multiple of 3
      </TextRow>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={170} w={1080} size={50}>
      {QCARD()}
    </Card>
    <ChoiceRow x={100} y={590} start={() => 10} size={50} />
    <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
  </>
);

const PairName: React.FC<{ k: number }> = ({ k }) => (
  <>
    <span style={{ color: [BLUE, BLUE, VIO][k] }}>{['3', '3', '5'][k]}</span>
    <span style={{ color: INK }}>&amp;</span>
    <span style={{ color: [VIO, AMB, AMB][k] }}>{['5', '7', '7'][k]}</span>
  </>
);

const Sol1Fifteen: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chipT = [wf(scene, 1, 'three and five'), wf(scene, 1, 'three and seven'), wf(scene, 1, 'five and seven')];
  const glow = [0, 1, 2].map((k) => Math.max(pulse(f, wf(scene, 0, 'pair') + k * 14, 26), pulse(f, chipT[k], 24))) as [number, number, number];
  const n66 = wf(scene, 4, 'sixty-six', 1);
  const n57 = wf(scene, 7, 'fifty-seven');
  const texts: [string, string, string, string] = [f >= n57 ? '57' : f >= n66 ? '66' : '15', '21', '35', '105'];
  const t105 = wf(scene, 5, 'one hundred five');
  const take = wf(scene, 6, 'take');
  const focus = wf(scene, 2, 'start');
  const fade = line(scene, 4) - 8;
  const thirds = [wf(scene, 3, 'fifteen'), wf(scene, 3, 'thirty'), wf(scene, 3, 'forty-five')];
  const flyT = ease(f, take, 26);
  return (
    <>
      <Venn
        id="s1"
        fill={[1, 1, 1]}
        glow={glow}
        outline={[ease(f, wf(scene, 2, 'three and five'), 18), 0, 0]}
        texts={texts}
        tO={[ease(f, wf(scene, 2, 'fifteen'), 14), 0, 0, ease(f, t105, 14)]}
        tCol={[f >= n57 ? '#0a8f5e' : INK, INK, INK, RED]}
        hatch={ease(f, t105, 14)}
        cross={ease(f, take, 10)}
      >
        {f >= take && f < line(scene, 7) && (
          <g opacity={fadeTo(f, line(scene, 7) - 12, 0, 10)}>
            <Halo x={CEN[0] + 340 * flyT} y={CEN[1] + 190 * flyT} t={`${MINUS}9`} size={64} color={RED} />
          </g>
        )}
      </Venn>
      {[0, 1, 2].map((k) => (
        <Chip key={k} x={960 + k * 270} y={170} start={chipT[k]} color={[BLUE, BLUE, VIO][k]} size={56} dim={k === 0 || f < focus ? 1 : 0.35}>
          <PairName k={k} />
        </Chip>
      ))}
      <TextRow x={960} y={275} start={wf(scene, 2, 'multiple', 1)} size={56} end={line(scene, 3) - 4}>
        = multiple of 15
      </TextRow>
      <TextRow x={960} y={285} start={line(scene, 3)} size={48} end={fade}>
        multiples of 5:
      </TextRow>
      {range(9).map((i) => {
        const n = (i + 1) * 5;
        const hi = n % 15 === 0;
        const hiAt = hi ? thirds[n / 15 - 1] : 0;
        const on = hi ? ease(f, hiAt, 8) : 0;
        return (
          <div key={n} style={{ position: 'absolute', left: 960 + i * 98, top: 370, width: 88, textAlign: 'center', fontSize: 52, fontWeight: 900, color: on > 0.5 ? '#fff' : INK, background: on > 0.5 ? BLUE : 'transparent', borderRadius: 16, opacity: ease(f, wf(scene, 3, 'every') + i * 3, 8) * fadeTo(f, fade, 0, 10), transform: `scale(${1 + 0.1 * (hi ? pulse(f, hiAt, 18) : 0)})` }}>
            {n}
          </div>
        );
      })}
      <TextRow x={960} y={470} start={wf(scene, 3, 'multiple', 1)} size={48} color={BLUE} w={880} end={fade}>
        every 3rd one is also a multiple of 3
      </TextRow>
      <Eq x={960} y={440} size={66} end={line(scene, 5) - 6} parts={[{ tex: '15 \\times 66', start: line(scene, 4) + 4 }, { tex: '= 990', start: wf(scene, 4, 'nine hundred ninety') }]} />
      <TextRow x={960} y={560} start={n66} size={52} color={'#0a8f5e'} end={line(scene, 5) - 6}>
        66 multiples of 15
      </TextRow>
      <Chip x={960} y={320} start={t105} color={RED} fill size={48}>
        105 fits 3, 5 and 7
      </Chip>
      <Eq x={960} y={470} size={66} parts={[{ tex: '9 \\times 105', start: wf(scene, 6, 'times') }, { tex: '= 945', start: wf(scene, 6, 'nine hundred forty-five') }]} />
      <Eq x={960} y={620} size={74} parts={[{ tex: '66 - 9', start: wf(scene, 7, 'minus') }, { tex: '= 57', start: n57, color: OK }]} />
    </>
  );
};

const Sol1Rest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t47 = wf(scene, 0, 'forty-seven', 1);
  const t38 = wf(scene, 1, 'thirty-eight');
  const t28 = wf(scene, 2, 'twenty-eight', 1);
  const t19 = wf(scene, 3, 'nineteen');
  const gone = line(scene, 4) - 6;
  const pull = ease(f, line(scene, 4) + 6, 20) * (1 - ease(f, line(scene, 5), 14));
  const flash = Math.max(pulse(f, wf(scene, 1, 'nine'), 22), pulse(f, wf(scene, 3, 'nine'), 22));
  const reveal = wf(scene, 6, 'one hundred fourteen');
  return (
    <>
      <Venn
        id="s2"
        fill={[1, 1, 1]}
        outline={[0, ease(f, line(scene, 0), 18) * (1 - ease(f, line(scene, 2), 8)), ease(f, line(scene, 2) + 6, 18) * (1 - ease(f, line(scene, 4) - 8, 8))]}
        texts={['57', f >= t38 ? '38' : '47', f >= t19 ? '19' : '28', '105']}
        tO={[1, ease(f, t47, 10), ease(f, t28, 10), 1]}
        tCol={['#0a8f5e', f >= t38 ? '#0a8f5e' : INK, f >= t19 ? '#0a8f5e' : INK, RED]}
        hatch={1}
        cross={1}
        crossS={44 + 12 * flash}
        pull={pull}
        arrow={ease(f, wf(scene, 4, 'two'), 14) * (1 - ease(f, line(scene, 5), 8))}
      />
      <TextRow x={960} y={165} start={wf(scene, 0, 'three')} size={52} end={gone}>
        <PairName k={1} />: multiples of 21
      </TextRow>
      <Eq x={960} y={245} size={62} end={gone} parts={[{ tex: '21 \\times 47', start: wf(scene, 0, 'times') }, { tex: '= 987', start: wf(scene, 0, 'nine hundred eighty-seven') }]} />
      <Eq x={960} y={340} size={62} end={gone} parts={[{ tex: '47 - 9', start: wf(scene, 1, 'minus') }, { tex: '= 38', start: t38, color: OK }]} />
      <TextRow x={960} y={470} start={wf(scene, 2, 'five')} size={52} end={gone}>
        <PairName k={2} />: multiples of 35
      </TextRow>
      <Eq x={960} y={550} size={62} end={gone} parts={[{ tex: '35 \\times 28', start: wf(scene, 2, 'times') }, { tex: '= 980', start: wf(scene, 2, 'nine hundred eighty') }]} />
      <Eq x={960} y={645} size={62} end={gone} parts={[{ tex: '28 - 9', start: wf(scene, 3, 'nine') }, { tex: '= 19', start: t19, color: OK }]} />
      <TextRow x={960} y={250} start={wf(scene, 4, 'no')} size={52} w={900} end={line(scene, 5) - 6}>
        Two groups would mean all three.<br />Those are already out!
      </TextRow>
      <Eq
        x={960}
        y={330}
        size={70}
        parts={[
          { tex: '57', start: wf(scene, 5, 'fifty-seven') },
          { tex: '+\\;38', start: wf(scene, 5, 'thirty-eight') },
          { tex: '+\\;19', start: wf(scene, 5, 'nineteen') },
          { tex: '= 114', start: reveal, color: OK },
        ]}
      />
      <Confetti x={1400} y={380} start={reveal} seed={7} />
      <Answer x={1400} y={610} value="B" start={lineEnd(scene, 6)} chime={CHIME} />
    </>
  );
};

// ---------- Figure B: one block of 105 ----------
const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; n: string; on?: number; cols?: [string, string]; ex?: number; o?: number; size?: number }> = ({ x, y, w = 110, h = 80, n, on = 0, cols, ex = 0, o = 1, size = 52 }) =>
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
      <Cross x={x + w / 2} y={y + h / 2} o={ex} s={36} w={9} />
      <Halo x={x + w / 2} y={y + h / 2 + 2} t={n} size={size} color={ex > 0 ? GREY : INK} />
    </g>
  );

const BLOCK = [15, 21, 30, 35, 42, 45, 60, 63, 70, 75, 84, 90, 105];
const K15: [string, string] = [BLUE, VIO];
const K21: [string, string] = [BLUE, AMB];
const K35: [string, string] = [VIO, AMB];
const kind = (n: number) => (n % 15 === 0 ? K15 : n % 21 === 0 ? K21 : K35);
const HEAD = [15, 21, 30, 35, 42, 45];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi: Record<number, number> = {
    15: wf(scene, 2, 'fifteen', 1), 30: wf(scene, 2, 'thirty'), 45: wf(scene, 2, 'forty-five'), 60: wf(scene, 2, 'sixty'), 75: wf(scene, 2, 'seventy-five'), 90: wf(scene, 2, 'ninety'),
    21: wf(scene, 3, 'twenty-one', 1), 42: wf(scene, 3, 'forty-two'), 63: wf(scene, 3, 'sixty-three'), 84: wf(scene, 3, 'eighty-four'), 35: wf(scene, 3, 'thirty-five', 1), 70: wf(scene, 3, 'seventy'),
  };
  const barO = ease(f, line(scene, 2), 14) * fadeTo(f, line(scene, 6) - 8, 0, 8);
  const demoO = ease(f, line(scene, 1), 10) * fadeTo(f, line(scene, 2) - 8, 0, 8);
  const endsO = ease(f, line(scene, 6), 12) * fadeTo(f, line(scene, 9) - 8, 0, 8);
  const six = [
    wf(scene, 7, 'fifteen'), wf(scene, 7, 'twenty-one'), wf(scene, 7, 'thirty'), wf(scene, 7, 'thirty-five'), wf(scene, 7, 'forty-two'), wf(scene, 7, 'forty-five'),
  ];
  const gone = line(scene, 6) - 8;
  const gone2 = line(scene, 9) - 8;
  return (
    <>
      <TexRow x={540} y={330} tex="105 = 3 \times 5 \times 7" start={wf(scene, 0, 'three')} size={110} end={line(scene, 1) - 6} />
      <Full>
        <g opacity={demoO}>
          <Tile x={520} y={260} w={150} h={100} n="15" on={1} cols={K15} size={60} />
          <path d="M 710 310 L 1150 310 M 1150 310 l -28 -20 M 1150 310 l -28 20" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
          <Halo x={930} y={260} t="+105" size={60} />
          <rect x={1190} y={260} width={150} height={100} rx={12} fill="none" stroke={GREY} strokeWidth={5} strokeDasharray="12 9" />
          <Halo x={1265} y={312} t="120" size={60} color={GREY} />
        </g>
        <g opacity={barO}>
          <path d="M 96 420 L 1824 420" stroke={GREY} strokeWidth={6} strokeLinecap="round" />
          <Halo x={130} y={470} t="1" size={48} color={GREY} />
          <Halo x={1761} y={470} t="105" size={48} color={GREY} />
          {BLOCK.map((n, i) => {
            const x = 96 + i * 134;
            const last = n === 105;
            const o = last ? ease(f, wf(scene, 3, 'thirty-five', 1) + 20, 10) : ease(f, hi[n], 10);
            return <Tile key={n} x={x} y={270} w={120} h={96} n={`${n}`} on={last ? 0 : 1} cols={last ? undefined : kind(n)} ex={last ? ease(f, hi[70] + 14, 10) : 0} o={o} size={56} />;
          })}
          <Halo x={1756} y={232} t="all three" size={48} color={RED} o={ease(f, hi[70] + 14, 10)} />
        </g>
      </Full>
      <TextRow x={520} y={420} start={wf(scene, 1, 'never')} size={52} end={line(scene, 2) - 8}>
        <Tag ok>÷3</Tag>
        <Tag ok>÷5</Tag>
        <Tag ok={false}>÷7</Tag>
        <span style={{ marginLeft: 20 }}>for both</span>
      </TextRow>
      <TextRow x={720} y={540} start={wf(scene, 1, 'pattern')} size={60} color={'#0a8f5e'} end={line(scene, 2) - 8}>
        the pattern repeats
      </TextRow>
      {[
        { x: 140, t: 'of 15: 6', c: K15, at: wf(scene, 2, 'ninety') + 8 },
        { x: 720, t: 'of 21: 4', c: K21, at: wf(scene, 3, 'eighty-four') + 8 },
        { x: 1300, t: 'of 35: 2', c: K35, at: wf(scene, 3, 'seventy') + 8 },
      ].map((r) => (
        <Chip key={r.t} x={r.x} y={520} start={r.at} color={r.c[1]} size={52} end={gone}>
          multiples {r.t}
        </Chip>
      ))}
      <Eq x={640} y={620} size={66} end={gone} parts={[{ tex: '6 + 4 + 2', start: wf(scene, 4, 'six') }, { tex: '= 12 \\text{ per block}', start: wf(scene, 4, 'twelve') }]} />
      <Eq x={260} y={740} size={62} end={gone} parts={[{ tex: '9 \\times 105', start: wf(scene, 5, 'nine') }, { tex: '= 945', start: wf(scene, 5, 'nine hundred forty-five') }]} />
      <Eq x={1140} y={740} size={62} end={gone} parts={[{ tex: '9 \\times 12', start: wf(scene, 5, 'times') }, { tex: '= 108', start: wf(scene, 5, 'one hundred eight') }]} />
      {/* the last 54 numbers act like 1 to 54 */}
      <TextRow x={150} y={170} start={wf(scene, 6, 'one to')} size={48} color={C.muted} end={gone2}>
        1 to 54
      </TextRow>
      <TextRow x={150} y={612} start={wf(scene, 6, 'last')} size={48} color={C.muted} end={gone2}>
        946 to 999: 999 {MINUS} 945 = 54 numbers
      </TextRow>
      <TextRow x={760} y={390} start={wf(scene, 6, 'act')} size={56} color={'#0a8f5e'} end={line(scene, 7) - 6}>
        same pattern ↕
      </TextRow>
      <Full>
        <g opacity={endsO}>
          {[250, 490].map((y) => (
            <rect key={y} x={150} y={y} width={1620} height={110} rx={20} fill="none" stroke={C.line} strokeWidth={6} />
          ))}
          {HEAD.map((n, i) => {
            const x = 190 + i * 265;
            return (
              <g key={n}>
                <Tile x={x} y={262} w={200} h={86} n={`${n}`} on={1} cols={kind(n)} size={56} o={ease(f, six[i], 8)} />
                <path d={`M ${x + 100} 372 L ${x + 100} 478 m -14 -18 l 14 18 l 14 -18`} stroke={GREY} strokeWidth={5} fill="none" strokeLinecap="round" opacity={ease(f, six[i], 8)} />
                <Tile x={x} y={502} w={200} h={86} n={`${945 + n}`} on={1} cols={kind(n)} size={56} o={ease(f, six[i] + 6, 8)} />
              </g>
            );
          })}
        </g>
      </Full>
      <Chip x={150} y={712} start={wf(scene, 7, 'six more')} color={GRN} fill size={60} pad={40} end={gone2}>
        +6
      </Chip>
      <Eq x={460} y={712} size={72} end={gone2} parts={[{ tex: '108 + 6', start: wf(scene, 8, 'one hundred eight') }, { tex: '= 114', start: wf(scene, 8, 'one hundred fourteen'), color: OK }]} />
      <TextRow x={1100} y={724} start={wf(scene, 8, 'matches')} size={56} color={OK} end={gone2}>
        matches ✓
      </TextRow>
      <Card x={300} y={300} w={1300} size={54} start={line(scene, 9)} color={GRN}>
        When one block is quick to list, use blocks of 105. It is also a great double check.
      </Card>
    </>
  );
};

// ---------- Figure C: the trap ladder ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 3, 'takes');
  const t2 = wf(scene, 4, 'takes');
  const t4 = wf(scene, 5, 'takes');
  const t3 = wf(scene, 6, 'three times');
  const rungs = [
    { tex: '66 + 47 + 28 = 141', letter: 'E', y: 150, at: wf(scene, 1, 'one hundred forty-one') },
    { tex: '141 - 9 = 132', letter: 'D', y: 275, at: wf(scene, 3, 'choice') },
    { tex: '141 - 2 \\cdot 9 = 123', letter: 'C', y: 400, at: wf(scene, 4, 'choice') },
    { tex: '141 - 3 \\cdot 9', letter: 'B', y: 525, at: t3, good: true },
    { tex: '141 - 4 \\cdot 9 = 105', letter: 'A', y: 650, at: wf(scene, 5, 'choice') },
  ];
  const n = f < t1 ? 0 : f < t2 ? 1 : f < t4 ? 2 : f < t3 ? 4 : 3;
  const timesCounted = f < wf(scene, 2, 'three', 1) ? null : 3 - n;
  const bcol = timesCounted === null ? C.muted : timesCounted < 0 ? RED : timesCounted === 0 ? OK : INK;
  const reveal = wf(scene, 6, 'one hundred fourteen');
  return (
    <>
      <TextRow x={120} y={150} start={wf(scene, 0, 'choice')} size={54} w={800}>
        How many times<br />do you take out the 9?
      </TextRow>
      <Full>
        <g opacity={ease(f, wf(scene, 0, 'one question'), 12)}>
          <rect x={130} y={340} width={470} height={110} rx={22} fill={C.card} stroke={GREY} strokeWidth={5} />
          <Halo x={365} y={397} t="105, 210, …, 945" size={50} />
        </g>
        {[130, 290, 450].map((x, k) => {
          const crossed = n > k ? 1 : 0;
          return (
            <g key={k} opacity={ease(f, wf(scene, 2, 'all') + k * 8, 10)}>
              <rect x={x} y={560} width={150} height={110} rx={16} fill={C.card} stroke={C.line} strokeWidth={5} />
              <Halo x={x + 75} y={530} t={['15', '21', '35'][k]} size={48} color={GREY} />
              <Cross x={x + 75} y={615} o={crossed} s={42} w={9} />
              <Halo x={x + 75} y={617} t="105" size={56} color={crossed ? GREY : INK} />
            </g>
          );
        })}
      </Full>
      <div style={{ position: 'absolute', left: 620, top: 320, width: 330, textAlign: 'center', opacity: ease(f, wf(scene, 0, 'times'), 14) }}>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>times counted</div>
        <div style={{ margin: '6px auto 0', width: 190, height: 130, borderRadius: 26, background: C.card, border: `6px solid ${bcol}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: bcol, transform: `scale(${1 + 0.1 * pulse(f, t4, 30)})` }}>
          {timesCounted === null ? '?' : timesCounted < 0 ? `${MINUS}${-timesCounted}` : timesCounted}
        </div>
      </div>
      <TextRow x={100} y={710} start={t4} size={52} color={RED} end={t3 - 6}>
        counted {MINUS}1 times?!
      </TextRow>
      <TextRow x={100} y={710} start={t3 + 8} size={52} color={OK}>
        counted 0 times ✓
      </TextRow>
      {rungs.map((r) => {
        const o = ease(f, r.at, 12);
        const green = r.good && f >= reveal;
        const col = r.good ? (green ? OK : C.muted) : RED;
        return (
          <div key={r.letter} style={{ position: 'absolute', left: 980, top: r.y, width: 880, height: 100, background: green ? 'rgba(33,196,93,0.14)' : C.card, border: `6px solid ${col}`, borderRadius: 24, display: 'flex', alignItems: 'center', gap: 24, padding: '0 28px', boxSizing: 'border-box', opacity: o, transform: `translateX(${(1 - o) * 40}px)`, boxShadow: '0 6px 20px rgba(30,40,80,0.07)' }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: C.muted, width: 44 }}>{r.letter}</div>
            <Tex tex={r.tex} size={56} />
            {r.good && (
              <span style={{ opacity: ease(f, reveal, 10) }}>
                <Tex tex="= 114" size={56} />
              </span>
            )}
            <div style={{ marginLeft: 'auto', fontSize: 56, fontWeight: 900, color: col, opacity: r.good && !green ? 0 : 1 }}>{r.good ? '✓' : '✗'}</div>
          </div>
        );
      })}
      <Chip x={1330} y={525} start={wf(scene, 4, 'at least')} color={AMB} fill size={48} pad={28} end={line(scene, 5) - 4}>
        = AT LEAST two
      </Chip>
    </>
  );
};

const VCARD = (m1 = 9999, m2 = 9999) => (
  <>
    Whole numbers <Mark on={m1}>from 1 to 600</Mark>: how many are multiples of <Mark on={m2}>exactly two</Mark> of the numbers 3, 4 and 5?
  </>
);

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Card x={960} y={170} w={900} size={52} start={-100}>
      {VCARD(wf(scene, 0, 'from'), wf(scene, 1, 'exactly'))}
    </Card>
    <Venn id="va" names={['3', '4', '5']} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={170} w={1100} size={52}>
      {VCARD()}
    </Card>
    <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = [wf(scene, 0, 'twelve'), wf(scene, 0, 'fifteen'), wf(scene, 0, 'twenty')];
  const c60 = wf(scene, 1, 'sixty');
  const n = [wf(scene, 2, 'fifty'), wf(scene, 2, 'forty'), wf(scene, 2, 'thirty'), wf(scene, 2, 'ten')];
  const m = [wf(scene, 3, 'forty'), wf(scene, 3, 'thirty'), wf(scene, 3, 'twenty')];
  const reveal = wf(scene, 4, 'ninety');
  const t: [string, string, string, string] = [
    f >= m[0] ? '40' : f >= n[0] ? '50' : '12',
    f >= m[1] ? '30' : f >= n[1] ? '40' : '15',
    f >= m[2] ? '20' : f >= n[2] ? '30' : '20',
    f >= n[3] ? '10' : '60',
  ];
  return (
    <>
      <Venn id="vb" names={['3', '4', '5']} fill={[1, 1, 1]} texts={t} tO={[ease(f, a[0], 14), ease(f, a[1], 14), ease(f, a[2], 14), ease(f, c60, 14)]} tCol={[INK, INK, INK, RED]} hatch={ease(f, c60, 14)} cross={ease(f, wf(scene, 3, 'ten'), 10)} />
      <TexRow x={960} y={190} tex="600 \div 12 = 50" start={n[0]} size={62} />
      <TexRow x={960} y={285} tex="600 \div 15 = 40" start={n[1]} size={62} />
      <TexRow x={960} y={380} tex="600 \div 20 = 30" start={n[2]} size={62} />
      <TexRow x={960} y={475} tex="600 \div 60 = 10" start={n[3]} size={62} color={RED} />
      <Eq x={960} y={620} size={74} parts={[{ tex: '40', start: m[0] }, { tex: '+\\;30', start: m[1] }, { tex: '+\\;20', start: m[2] }, { tex: '= 90', start: reveal, color: OK }]} />
      <Confetti x={1400} y={650} start={reveal} seed={11} />
      <Answer x={1760} y={380} value="90" start={lineEnd(scene, 4)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Venn id="rc" fill={[1, 1, 1]} hatch={1} cross={1} />
    <TexRow x={960} y={180} tex="(\text{3 \& 5} - \text{all three})" start={wf(scene, 0, 'count')} size={58} />
    <TexRow x={960} y={285} tex="+\;(\text{3 \& 7} - \text{all three})" start={wf(scene, 0, 'each')} size={58} />
    <TexRow x={960} y={390} tex="+\;(\text{5 \& 7} - \text{all three})" start={wf(scene, 0, 'pair')} size={58} />
    <Chip x={960} y={540} start={wf(scene, 0, 'numbers')} color={OK} fill size={54}>
      no overlap, so just add ✓
    </Chip>
    <SignOff start={wf(scene, 1, 'happy')} text="Happy counting!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-fifteen': Sol1Fifteen,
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

// YouTube thumbnail (`<slug>-thumb`): the plain 3/5/7 Venn diagram with a "?", nothing shaded, no counts, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Numbers', <span key="t" style={{ color: RED }}>Fit?</span>]}>
    <svg viewBox="200 160 680 660" style={{ width: '100%', height: '100%' }}>
      <VennG id="th">
        <Halo x={CEN[0]} y={CEN[1]} t="?" size={120} color={INK} />
      </VennG>
    </svg>
  </ThumbFrame>
);

export type { Scene };
