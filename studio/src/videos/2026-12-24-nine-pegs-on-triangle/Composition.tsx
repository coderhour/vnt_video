import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-nine-pegs-on-triangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const { primary: GRN, violet: VIO, red: RED, amber: AMB, green: OK, ink: INK, muted: MUT, blue: BLU } = C;
const PX = 1000; // left edge of the right panel
const PW = 880;

// ---------- timing ----------
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Hyphenated words are ONE token. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  const toks = phrase.toLowerCase().split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
const L = (s: Scene, i: number) => s.lines[i].from;
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;
/** 0→1 at a, back to 0 at b. */
const win = (f: number, a: number, b?: number, d = 10) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));
const pulse = (f: number, s: number, len = 40) => ease(f, s, 6) * (1 - ease(f, s + len - 14, 14));

// ---------- figure: 3 corners (index 0..2) + k dots on each side (side s, dot j = 3 + s*k + j) ----------
const CORN: Pt[] = [[500, 170], [170, 720], [830, 720]];
const mk = (k: number, c: Pt[] = CORN): Pt[] => [
  ...c,
  ...range(3).flatMap((s) => range(k).map((j): Pt => {
    const a = c[s], b = c[(s + 1) % 3];
    return [a[0] + ((b[0] - a[0]) * (j + 1)) / (k + 1), a[1] + ((b[1] - a[1]) * (j + 1)) / (k + 1)];
  })),
];
const P = mk(2);
const P3 = mk(3);
const sideIdx = (k: number, s: number) => [s, ...range(k).map((j) => 3 + s * k + j), (s + 1) % 3];

type DS = { color?: string; s?: number; ring?: string; glow?: number };
const Fig: React.FC<{ k?: number; dots?: (i: number) => DS; under?: React.ReactNode; over?: React.ReactNode; o?: number; showDots?: boolean }> = ({ k = 2, dots, under, over, o = 1, showDots = true }) => {
  const Q = mk(k);
  return (
    <Stage>
      <path d={`M ${CORN.map((q) => q.join(' ')).join(' L ')} Z`} fill="none" stroke={VIO} strokeWidth={5} strokeLinejoin="round" opacity={o} />
      {under}
      {showDots && Q.map(([x, y], i) => {
        const d = dots?.(i) ?? {};
        const s = d.s ?? 1;
        if (s < 0.01) return null;
        return (
          <g key={i}>
            {d.glow ? <circle cx={x} cy={y} r={44} fill={GRN} opacity={0.35 * d.glow} /> : null}
            <circle cx={x} cy={y} r={(i < 3 ? 22 : 15) * s} fill={d.color ?? GRN} />
            {d.ring ? <circle cx={x} cy={y} r={32} fill="none" stroke={d.ring} strokeWidth={8} /> : null}
          </g>
        );
      })}
      {over}
    </Stage>
  );
};
const Seg: React.FC<{ a: Pt; b: Pt; p?: number; o?: number; color?: string; w?: number }> = ({ a, b, p = 1, o = 1, color = RED, w = 12 }) =>
  p <= 0 || o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
const Tri: React.FC<{ q: Pt[]; p?: number; o?: number; color?: string }> = ({ q, p = 1, o = 1, color = GRN }) => {
  if (p <= 0 || o <= 0) return null;
  const d = `M ${q.map((z) => z.join(' ')).join(' L ')} Z`;
  return (
    <g opacity={o}>
      <path d={d} fill={color} opacity={0.2 * p} />
      <path d={d} fill="none" stroke={color} strokeWidth={10} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </g>
  );
};
const Ring: React.FC<{ at: Pt; o: number; color?: string }> = ({ at, o, color = AMB }) => (o < 0.01 ? null : <circle cx={at[0]} cy={at[1]} r={34} fill="none" stroke={color} strokeWidth={9} opacity={o} />);
// ---------- panel pieces ----------
const Say: React.FC<{ x?: number; y: number; start?: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x = PX, y, start = -20, end, size = 52, color = INK, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.005) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, lineHeight: 1.25, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 10)) * 14}px)` }}>{children}</div>;
};
const Tag: React.FC<{ x?: number; y: number; start?: number; end?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ color, size = 48, children, ...r }) => (
  <Say {...r} size={size} color="#fff"><div style={{ background: color, borderRadius: 999, padding: '8px 30px' }}>{children}</div></Say>
);
const Card: React.FC<{ y: number; start?: number; end?: number; color?: string; x?: number; w?: number; h?: number; size?: number; children?: React.ReactNode }> = ({ y, start = -20, end, color, x = PX, w = PW, h, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.005) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 32px', fontSize: size, fontWeight: 700, lineHeight: 1.28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: `5px solid ${color ?? 'transparent'}`, opacity: o }}>{children}</div>;
};
/** KaTeX parts on one line, each fading in on its own frame; the layout never shifts. */
const Eq: React.FC<{ x?: number; y: number; parts: [string, number][]; end?: number; size?: number; center?: boolean; last?: string }> = ({ x = PX, y, parts, end, size = 64, center, last }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < parts[0][1] || o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: size * 0.26, whiteSpace: 'nowrap', opacity: o, transform: center ? 'translateX(-50%)' : undefined }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8) }}><Tex tex={t} size={size} color={last && i === parts.length - 1 ? last : INK} /></span>
      ))}
    </div>
  );
};
/** TeX that is laid out from the start but only visible once `shown`, so a row never shifts. */
const on = (shown: boolean, tex: string) => (shown ? tex : String.raw`\textcolor{transparent}{${tex}}`);
/** Fraction as spoken: top first, the bar with "over", then the bottom. */
const frac = (f: number, top: string, bot: string, bar: number, low: number) =>
  f < bar ? on(false, String.raw`\dfrac{\textcolor{${INK}}{${top}}}{${bot}}`) : String.raw`\dfrac{${top}}{${on(f >= low, bot)}}`;
const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8) }}>
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
const Reveal: React.FC<{ y: number; start: number; children: string }> = ({ y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: PX + PW / 2 - 320, width: 640, top: y, height: 150, borderRadius: 40, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{children}</div>;
};

/** Marker highlight that never reflows the text. */
const Hl: React.FC<{ on?: number; children: string }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const o = on === undefined ? 0 : ease(f, on, 14);
  return <span style={{ background: `rgba(12,194,129,${0.2 * o})`, borderRadius: 8 }}>{children}</span>;
};

const CHOICES = [60, 72, 78, 81, 84];
/** Fixed-width chips: nothing in the row moves when one lights up. */
const Choices: React.FC<{ y: number; pulseAt?: number[]; hl?: (i: number) => { color: string; o: number } | null }> = ({ y, pulseAt, hl }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: PW, display: 'flex', justifyContent: 'space-between' }}>
      {CHOICES.map((c, i) => {
        const pu = pulseAt ? pulse(f, pulseAt[i], 34) : 0;
        const h = hl?.(i);
        const col = h && h.o > 0.01 ? h.color : pu > 0.01 ? GRN : null;
        const o = h && h.o > 0.01 ? h.o : pu;
        return (
          <div key={i} style={{ position: 'relative', width: 164, height: 84, boxSizing: 'border-box', background: C.card, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            {col && <div style={{ position: 'absolute', inset: 0, borderRadius: 18, border: `6px solid ${col}`, background: `${col}22`, opacity: o }} />}
            <span style={{ color: MUT, fontSize: 48 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};
const QY = 118;
const CY = 520;
const QCard: React.FC<{ y?: number; m?: number }> = ({ y = QY, m }) => (
  <Card y={y}>
    The figure shows the 3 corners of a triangle and 2 more points on each side, 9 points in all. <Hl on={m}>How many triangles</Hl> have all three vertices among these 9 points?
  </Card>
);
const SideSeg: React.FC<{ s: number; k?: number; p?: number; o?: number; color?: string; w?: number }> = ({ s, k = 2, p = 1, o = 1, color = AMB, w = 10 }) => {
  const Q = mk(k);
  return <Seg a={Q[s]} b={Q[(s + 1) % 3]} p={p} o={o} color={color} w={w} />;
};
/** the 3 sides of the triangle each in red, drawn on at ps[s] (0..1) */
const Flat: React.FC<{ ps: number[]; k?: number }> = ({ ps, k = 2 }) => <>{ps.map((p, s) => <SideSeg key={s} s={s} k={k} p={p} color={RED} />)}</>;
const sidesOf = (i: number, k: number) => (i < 3 ? [i, (i + 2) % 3] : [Math.floor((i - 3) / k)]);
const redSides = (ps: number[], k = 2) => (i: number): DS => (sidesOf(i, k).some((s) => ps[s] > 0.6) ? { color: RED } : {});

// ---------- intro ----------
const BAND = [3, 4, 6]; // two dots of the left side and one of the bottom
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nine = wf(scene, 0, 'nine');
  const rb = wf(scene, 0, 'rubber band');
  const how = wf(scene, 0, 'how many');
  return (
    <AbsoluteFill>
      <Fig dots={(i) => ({ s: pop(f, nine + i * 3) })} under={<Tri q={BAND.map((i) => P[i])} p={ease(f, rb - 6, 16)} color={AMB} />} />
      <Say x={560} y={420} center start={how} size={84} weight={900} color={VIO}>?</Say>
      <Say y={270} size={84} weight={900} start={nine}>9 pegs</Say>
      <Say y={390} size={84} weight={900} start={rb}>1 rubber band</Say>
      <Say y={530} size={84} weight={900} start={how} color={VIO}>How many triangles?</Say>
    </AbsoluteFill>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cor = wf(scene, 1, 'each corner');
  const two = wf(scene, 1, 'two more');
  const nin = wf(scene, 2, 'nine dots');
  const chips = ['sixty', 'seventy-two', 'seventy-eight', 'eighty-one', 'eighty-four'].map((w) => wf(scene, 3, w));
  return (
    <AbsoluteFill>
      <Fig dots={(i) => ({ glow: Math.max(i < 3 ? pulse(f, cor + i * 5) : pulse(f, two + (i - 3) * 3), pulse(f, nin + i * 3)) })} />
      <QCard m={wf(scene, 2, 'how many')} />
      <Choices y={CY} pulseAt={chips} />
      <Tag x={500} y={746} center start={cor} end={two - 4} color={GRN}>3 corners</Tag>
      <Tag x={500} y={746} center start={two} end={nin - 4} color={GRN}>+ 2 on each side</Tag>
      <Tag x={500} y={746} center start={nin} color={GRN}>9 dots</Tag>
    </AbsoluteFill>
  );
};

// ---------- asked ----------
const TA = [4, 5, 8]; // a triangle, and the same shape mirrored left to right on other dots
const TB = [7, 6, 3];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pick = wf(scene, 0, 'pick three');
  const con = wf(scene, 0, 'connect');
  const dif = wf(scene, 1, 'different dots');
  const same = wf(scene, 1, 'even when');
  return (
    <AbsoluteFill>
      <Fig
        dots={(i) => {
          const a = TA.indexOf(i);
          if (a >= 0 && f >= pick + a * 9) return { ring: AMB };
          const b = TB.indexOf(i);
          if (b >= 0 && f >= L(scene, 1) + b * 6) return { ring: BLU };
          return {};
        }}
        under={
          <>
            <Tri q={TA.map((i) => P[i])} p={ease(f, con, 18)} color={AMB} />
            <Tri q={TB.map((i) => P[i])} p={ease(f, wf(scene, 1, 'make'), 18)} color={BLU} />
          </>
        }
      />
      <QCard />
      <Choices y={CY} />
      <Say y={680} start={pick} end={dif - 8} size={56}>vertices = corners</Say>
      <Say y={680} start={dif} size={56} color={VIO}>different dots,</Say>
      <Say y={750} start={dif} size={56} color={VIO}>different triangles</Say>
      <Say x={500} y={758} center start={same} size={50} color={MUT}>same shape</Say>
    </AbsoluteFill>
  );
};

// ---------- pauses ----------
const Pause: React.FC<{ scene: Scene; y: number }> = ({ scene, y }) => (
  <>
    <Say y={y - 34} x={PX + 70} size={60} weight={900}>Pause &amp; try it<span style={{ color: GRN }}>!</span></Say>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.5)', transformOrigin: `${PX + 680}px ${y}px` }}>
      <Countdown scene={scene} seconds={5} x={PX + 680} y={y + 30} tick={TICK} label={<></>} />
    </div>
  </>
);
const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Fig />
    <QCard />
    <Choices y={CY} />
    <Pause scene={scene} y={728} />
  </AbsoluteFill>
);

// ---------- sol1-pick ----------
const PICK = [4, 5, 8];
const PCOL = [AMB, BLU, '#ec4899'];
const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const S1P: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const off = L(scene, 1) - 6;
  const pk = [wf(scene, 1, 'first'), wf(scene, 1, 'second'), wf(scene, 1, 'third')];
  const nums = [wf(scene, 1, 'nine choices'), wf(scene, 1, 'eight for'), wf(scene, 1, 'seven for')];
  const tot = wf(scene, 1, 'five hundred');
  const ord = wf(scene, 2, 'every order');
  const l3 = L(scene, 3);
  const left = (i: number) => !PICK.some((p, k) => p === i && f >= pk[k]);
  const glow = (i: number) => (left(i) ? Math.max(...nums.map((s) => pulse(f, s, 34))) : 0);
  return (
    <AbsoluteFill>
      <Fig
        dots={(i) => {
          const k = PICK.indexOf(i);
          return k >= 0 && f >= pk[k] ? { color: PCOL[k], ring: PCOL[k] } : { glow: glow(i) };
        }}
        under={<Tri q={PICK.map((i) => P[i])} p={ease(f, wf(scene, 2, 'group'), 16)} color={VIO} />}
      />
      <Card y={200} end={off} color={VIO} size={56}>
        <div style={{ fontWeight: 900, color: VIO }}>Our plan</div>
        <div style={{ opacity: ease(f, wf(scene, 0, 'count every'), 10), marginTop: 12 }}>1. count every group of 3 dots</div>
        <div style={{ opacity: ease(f, wf(scene, 0, 'cross out'), 10), marginTop: 12 }}>2. cross out the non-triangles</div>
      </Card>
      {['1st dot', '2nd dot', '3rd dot'].map((t, k) => (
        <Say key={t} x={PX + 85 + k * 205} y={125} center start={off + 6} size={48} color={PCOL[k]}>{t}</Say>
      ))}
      {[9, 8, 7].map((n, k) => (
        <Eq key={k} x={PX + 85 + k * 205} y={190} center parts={[[`${n}`, nums[k]]]} size={84} />
      ))}
      <Eq x={PX + 187} y={196} center parts={[[String.raw`\times`, nums[1]]]} size={70} />
      <Eq x={PX + 392} y={196} center parts={[[String.raw`\times`, nums[2]]]} size={70} />
      <Eq x={PX + 590} y={190} parts={[['=', tot - 8], ['504', tot]]} size={84} />
      {PERMS.map((p, i) => (
        <div key={i} style={{ position: 'absolute', left: PX + (i % 2) * 215, top: 335 + Math.floor(i / 2) * 84, display: 'flex', gap: 14, padding: '14px 22px', background: C.card, borderRadius: 20, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, ord - 12 + i * 7, 8) }}>
          {p.map((k) => <div key={k} style={{ width: 40, height: 40, borderRadius: '50%', background: PCOL[k] }} />)}
        </div>
      ))}
      <Eq x={PX + 450} y={375} parts={[[`3 ${on(f >= wf(scene, 2, 'two times'), '\\times 2')} ${on(f >= wf(scene, 2, 'one'), '\\times 1')}`, wf(scene, 2, 'three times')], ['=', wf(scene, 2, 'or')], ['6', wf(scene, 2, 'six orders')]]} size={60} />
      <Say x={PX + 450} y={465} start={wf(scene, 2, 'six orders')} size={50} color={MUT}>orders</Say>
      <Eq y={640} parts={[[frac(f, '504', '6', wf(scene, 3, 'over'), wf(scene, 3, 'six')), l3], ['=', wf(scene, 3, 'is')], ['84', wf(scene, 3, 'eighty-four')]]} size={76} last={VIO} />
      <Say x={PX + 385} y={704} start={wf(scene, 3, 'groups')} size={52}>groups of 3 dots</Say>
    </AbsoluteFill>
  );
};

// ---------- sol1-flat ----------
const RX = (i: number) => PX + 110 + i * 220; // the lifted-out row of four dots
const MX = (i: number) => PX + 60 + i * 110; // the four copies
const S1F: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq = ease(f, wf(scene, 0, 'all three'), 40); // the demo trio squashes onto one line
  const [l1, l2, l3, l4, l5] = [1, 2, 3, 4, 5].map((i) => L(scene, i));
  const lk = wf(scene, 1, 'look'), tc = wf(scene, 1, 'two corners'), inb = wf(scene, 1, 'in between');
  const ch = wf(scene, 2, 'choose'), lo = wf(scene, 2, 'leave out'), four = wf(scene, 2, 'four flat');
  const any = wf(scene, 3, 'any other'), line = wf(scene, 3, 'a line'), most = wf(scene, 3, 'at most'), meets = wf(scene, 3, 'meets');
  const two = wf(scene, 4, 'two sides'), one = wf(scene, 4, 'just one'), nof = wf(scene, 4, 'no flat');
  const ts = wf(scene, 5, 'three sides'), tm = wf(scene, 5, 'times'), fo = wf(scene, 5, 'four'), is = wf(scene, 5, 'is'), tw = wf(scene, 5, 'twelve');
  const rowO = win(f, lk, l3 - 6);
  const sideO = win(f, lk, l3 - 6);
  const ly = 250 + 400 * ease(f, line, 110);
  const sw = win(f, line - 6, l4 - 8);
  const half = (330 * (ly - CORN[0][1])) / (CORN[1][1] - CORN[0][1]);
  const demo: Pt[] = [[1100, 560], [1760, 560], [1430, 330 + 230 * sq]];
  const demoO = 1 - ease(f, l1 - 6, 8);
  const red = sq > 0.98;
  const sp = [ease(f, ts, 14), ease(f, ts + 14, 14), ease(f, ts + 28, 14)];
  const onSide0 = [0, 1, 3, 4];
  return (
    <AbsoluteFill>
      <Fig
        dots={(i) => {
          if (sp.some((p) => p > 0.01)) return redSides(sp)(i);
          const ring = onSide0.includes(i) && sideO > 0.5 ? AMB : i === 1 && f >= one && f < l5 - 6 ? AMB : undefined;
          return { ring, glow: i === 1 ? pulse(f, one, 50) : 0 };
        }}
        under={
          <>
            <SideSeg s={0} p={ease(f, lk, 16)} o={sideO} />
            <SideSeg s={0} p={ease(f, two, 14)} o={win(f, two, l5 - 6)} />
            <SideSeg s={1} p={ease(f, two + 14, 14)} o={win(f, two + 14, l5 - 6)} color={BLU} />
            <Flat ps={sp} />
            <Seg a={[110, ly]} b={[890, ly]} color={BLU} w={9} o={sw} />
          </>
        }
        over={
          <>
            <Ring at={[500 - half, ly]} o={sw} />
            <Ring at={[500 + half, ly]} o={sw} />
          </>
        }
      />
      <Say y={135} size={60} weight={900}>84 groups of 3 dots</Say>
      <Say y={225} size={52} color={RED} start={wf(scene, 0, 'which')} end={l1 - 6}>Which are NOT triangles?</Say>
      <Stage>
        <g opacity={demoO}>
          <path d={`M ${demo.map((q) => q.join(' ')).join(' L ')} Z`} fill={red ? RED : GRN} fillOpacity={0.2} stroke={red ? RED : GRN} strokeWidth={10} strokeLinejoin="round" />
          {demo.map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={20} fill={red ? RED : GRN} />)}
        </g>
        <g opacity={rowO}>
          {range(4).map((i) => <circle key={i} cx={RX(i)} cy={270} r={i % 3 === 0 ? 24 : 17} fill={GRN} />)}
        </g>
        {range(4).map((c) => (
          <g key={c} opacity={win(f, ch + c * 16, line - 8)}>
            {range(4).map((i) => <circle key={i} cx={MX(i)} cy={440 + c * 82} r={i % 3 === 0 ? 20 : 15} fill={i === c ? '#c9ced9' : GRN} />)}
          </g>
        ))}
      </Stage>
      <Say x={1430} y={640} center start={wf(scene, 0, 'all three')} end={l1} size={52} color={RED}>all 3 on one straight line</Say>
      <Say x={1430} y={710} center start={wf(scene, 0, 'one straight')} end={l1 - 6} size={52} color={RED}>flat, not a triangle</Say>
      <Say x={RX(0)} y={305} center start={tc} end={l3 - 6} size={48} color={AMB}>corner</Say>
      <Say x={RX(3)} y={305} center start={tc} end={l3 - 6} size={48} color={AMB}>corner</Say>
      <Say x={(RX(1) + RX(2)) / 2} y={305} center start={inb} end={l3 - 6} size={48}>in between</Say>
      <Say x={PX + 440} y={430} start={lo} end={line - 8} size={48} color={MUT}>grey = left out</Say>
      <Tag x={PX + 440} y={500} start={four} end={line - 8} color={RED} size={56}>4 flat groups</Tag>
      <Say y={270} start={any} end={one - 12} size={56} color={BLU}>Any other flat groups?</Say>
      <Say y={360} start={meets} end={one - 12} size={52}>a line meets the outline</Say>
      <Say y={430} start={most} end={one - 12} size={52}>in at most 2 spots</Say>
      <Say y={270} start={one} end={l5 - 6} size={56} color={AMB}>1 shared dot</Say>
      <Say y={350} start={nof} end={l5 - 6} size={52}>no flat group on 2 sides</Say>
      <Eq y={290} size={104} last={RED} parts={[['3', ts], [String.raw`\times`, tm], ['4', fo], ['=', is], ['12', tw]]} />
      <Say y={440} start={tw} size={56} color={RED}>flat groups</Say>
    </AbsoluteFill>
  );
};

// ---------- sol1-total ----------
const S1T: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = L(scene, 1);
  const ps = [1, 1, 1];
  return (
    <AbsoluteFill>
      <Confetti x={1440} y={480} start={r} seed={7} />
      <Fig dots={redSides(ps)} under={<Flat ps={ps} />} />
      <Say y={135} size={56} color={MUT}>all groups − flat groups</Say>
      <Eq x={PX + PW / 2} y={235} center size={104} last={OK} parts={[['84', 0], ['-', wf(scene, 0, 'minus')], ['12', wf(scene, 0, 'twelve')], ['=', wf(scene, 0, 'leaves')], ['72', r]]} />
      <Reveal y={410} start={r}>72 triangles</Reveal>
      <Choices y={640} hl={(i) => (i === 1 ? { color: OK, o: ease(f, r + 8, 8) } : null)} />
      <Tick x={PX + 179 + 50} y={738} start={r + 8} />
      <Chime at={lineEnd(scene, 1)} />
    </AbsoluteFill>
  );
};

// ---------- sol2 ----------
const ROW_Y = [118, 300, 480, 586];
const ROW_H = [172, 170, 96, 96];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [l1, l2, l3, l4, l5, l6, l7, l8] = range(8).map((i) => L(scene, i + 1));
  const sort = wf(scene, 0, 'sort');
  const active = f < l1 ? -1 : f < l3 ? 0 : f < l6 ? 1 : f < l8 ? 2 : 3;
  const RC = [VIO, GRN, AMB, OK];
  const eqx = PX + 380;
  const six = wf(scene, 1, 'six in-between'), pick = wf(scene, 1, 'pick three');
  const each = wf(scene, 2, 'each side');
  const six2 = wf(scene, 3, 'six in-between');
  const sits = wf(scene, 4, 'two sides');
  const share = wf(scene, 6, 'share a side'), third = wf(scene, 6, 'third'), other = wf(scene, 6, 'other two'), choices4 = wf(scene, 6, 'four choices');
  const pairs = wf(scene, 7, 'three pairs');
  const one = wf(scene, 8, 'one triangle');
  const fl = [ease(f, sits, 14), ease(f, sits + 18, 14)];
  const SIDEPAIRS: [number, number][] = [[3, 4], [5, 6], [7, 8]];
  const sideDots = [3, 4, 5, 6, 7, 8];
  return (
    <AbsoluteFill>
      <Fig
        dots={(i) => {
          if (f >= sits && f < l6 - 6 && (i === 0 || [3, 4, 7, 8].includes(i)) && (fl[0] > 0.6 || fl[1] > 0.6)) return { color: RED };
          const g = Math.max(
            i < 3 ? pulse(f, wf(scene, 0, 'big triangle') + i * 5) : 0,
            sideDots.includes(i) ? Math.max(pulse(f, six + (i - 3) * 3), pulse(f, six2 + (i - 3) * 3)) : 0,
            i === 0 ? pulse(f, wf(scene, 3, 'one big'), 60) : 0,
            [3, 4, 7, 8].includes(i) ? pulse(f, other, 50) : 0,
            i < 3 ? pulse(f, wf(scene, 5, 'three corners') + i * 6, 40) : 0,
          );
          const ring = f >= share && f < l8 - 6 && (i === 1 || i === 2) ? AMB : i === 0 && f >= wf(scene, 3, 'one big') && f < l6 - 6 ? AMB : f >= other && f < l7 - 6 && [3, 4, 7, 8].includes(i) ? VIO : undefined;
          return { glow: g, ring };
        }}
        under={
          <>
            <Tri q={[3, 6, 8].map((i) => P[i])} p={ease(f, pick, 16)} o={win(f, pick, l2 - 6)} color={VIO} />
            {SIDEPAIRS.map(([a, b], s) => <Seg key={s} a={P[a]} b={P[b]} p={ease(f, each + s * 18, 14)} o={win(f, each + s * 18, l3 - 6)} color={AMB} w={12} />)}
            <Seg a={P[0]} b={P[4]} p={fl[0]} o={win(f, sits, l6 - 6)} color={RED} />
            <Seg a={P[0]} b={P[7]} p={fl[1]} o={win(f, sits + 18, l6 - 6)} color={RED} />
            <SideSeg s={1} p={ease(f, share, 14)} o={win(f, share, l8 - 6)} />
            <Tri q={[1, 2, 4].map((i) => P[i])} p={ease(f, third, 16)} o={win(f, third, l8 - 6)} color={VIO} />
            {range(3).map((s) => <SideSeg key={s} s={s} p={ease(f, pairs + s * 14, 14)} o={win(f, pairs, l8 - 6)} />)}
            <Tri q={[0, 1, 2].map((i) => P[i])} p={ease(f, one, 18)} color={VIO} />
          </>
        }
      />
      {ROW_Y.map((y, k) => (
        <Card key={k} y={y} h={ROW_H[k]} start={sort} color={active === k ? RC[k] : C.line} />
      ))}
      {ROW_Y.map((y, k) => (
        <Say key={k} x={PX + 28} y={y + (k < 2 ? 24 + 30 * k : 18)} start={sort + 6 + k * 6} size={48} color={active === k ? RC[k] : MUT}>{`${k} big corner${k === 1 ? '' : 's'}`}</Say>
      ))}
      <Eq x={eqx} y={ROW_Y[0] + 16} size={56} last={VIO} parts={[[frac(f, `6 ${on(f >= wf(scene, 1, 'five'), '\\times 5')} ${on(f >= wf(scene, 1, 'four'), '\\times 4')}`, '6', wf(scene, 1, 'over'), wf(scene, 1, 'six is')), wf(scene, 1, 'six times')], ['=', wf(scene, 1, 'six is')], ['20', wf(scene, 1, 'twenty')]]} />
      <Say x={PX + 28} y={ROW_Y[0] + 90} start={wf(scene, 2, 'none')} size={48} color={OK} weight={900}>none flat</Say>
      <Eq x={eqx} y={ROW_Y[1] + 16} size={56} end={l4 - 4} parts={[[frac(f, `6 ${on(f >= wf(scene, 3, 'five'), '\\times 5')}`, '2', wf(scene, 3, 'over'), wf(scene, 3, 'two or')), wf(scene, 3, 'six times')], ['=', wf(scene, 3, 'or')], ['15', wf(scene, 3, 'fifteen')]]} />
      <Eq x={eqx} y={ROW_Y[1] + 4} size={56} parts={[['15', l4], ['-', wf(scene, 4, 'minus')], ['2', wf(scene, 4, 'two is')], ['=', wf(scene, 4, 'is')], ['13', wf(scene, 4, 'thirteen')]]} />
      <Eq x={eqx} y={ROW_Y[1] + 80} size={56} last={GRN} parts={[['3', wf(scene, 5, 'three corners')], [String.raw`\times`, wf(scene, 5, 'times')], ['13', wf(scene, 5, 'thirteen')], ['=', wf(scene, 5, 'is')], ['39', wf(scene, 5, 'thirty-nine')]]} />
      <Say x={PX + 715} y={ROW_Y[1] + 57} start={wf(scene, 3, 'pairs')} end={l4 - 4} size={48}>pairs</Say>
      <Tag x={500} y={746} center start={choices4} end={l8 - 6} color={VIO}>4 choices</Tag>
      <Eq x={eqx} y={ROW_Y[2] + 10} size={56} last={AMB} parts={[['3', pairs], [String.raw`\times`, wf(scene, 7, 'times')], ['4', wf(scene, 7, 'four')], ['=', wf(scene, 7, 'is')], ['12', wf(scene, 7, 'twelve')]]} />
      <Say x={eqx} y={ROW_Y[3] + 16} start={one} size={52} color={OK} weight={900}>1 triangle</Say>
      <Eq x={PX + PW / 2 - 60} y={705} center size={64} last={OK} parts={[['20', wf(scene, 8, 'twenty')], ['+', wf(scene, 8, 'thirty-nine') - 6], ['39', wf(scene, 8, 'thirty-nine')], ['+', wf(scene, 8, 'twelve') - 6], ['12', wf(scene, 8, 'twelve')], ['+', wf(scene, 8, 'and one') - 6], ['1', wf(scene, 8, 'and one')], ['=', wf(scene, 8, 'add up')], ['72', wf(scene, 8, 'seventy-two')]]} />
      <Tick x={1765} y={705} start={wf(scene, 8, 'seventy-two')} />
      <Chime at={lineEnd(scene, 8)} />
    </AbsoluteFill>
  );
};

// ---------- traps ----------
const Brk: React.FC<{ mem: number[]; y: number; dx: number; color: string; o: number }> = ({ mem, y, dx, color, o }) => {
  if (o < 0.01) return null;
  const xs = sideIdx(2, 1).map((i) => P[i][0] + dx);
  const m = mem.map((j) => xs[j]);
  return (
    <g opacity={o}>
      <path d={`M ${Math.min(...m)} ${y} L ${Math.max(...m)} ${y}`} stroke={color} strokeWidth={8} strokeLinecap="round" />
      {m.map((x) => <path key={x} d={`M ${x} 742 L ${x} ${y}`} stroke={color} strokeWidth={6} />)}
    </g>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = [wf(scene, 0, 'choice e'), L(scene, 1), L(scene, 2), L(scene, 3), L(scene, 4)];
  const k = cut.filter((c) => f >= c).length - 1; // trap on screen: E D C C A (-1 = none yet)
  const idx = [4, 3, 2, 2, 0][k] ?? -1;
  const c0 = cut[0];
  const flat0 = wf(scene, 0, 'even the');
  const only1 = wf(scene, 1, 'just one');
  const first = wf(scene, 2, 'first three'), last = wf(scene, 2, 'last three');
  const skip = wf(scene, 3, 'skip one');
  const ps = k === 0 ? [0, 1, 2].map((j) => ease(f, flat0 + j * 8, 12)) : k === 4 ? [1, 1, 1] : [0, 0, 0];
  const marks = range(3).map((s) => ease(f, only1 + 6 + s * 8, 8));
  const mid = (s: number): Pt => [(CORN[s][0] + CORN[(s + 1) % 3][0]) / 2, (CORN[s][1] + CORN[(s + 1) % 3][1]) / 2];
  const X: React.FC<{ at: Pt; o: number }> = ({ at: [x, y], o }) => (o < 0.01 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={30} fill="#fff" stroke={INK} strokeWidth={5} />
      <path d={`M ${x - 13} ${y - 13} L ${x + 13} ${y + 13} M ${x + 13} ${y - 13} L ${x - 13} ${y + 13}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
    </g>
  ));
  return (
    <AbsoluteFill>
      <Fig
        dots={redSides(ps)}
        under={<Flat ps={ps} />}
        over={
          <>
            {k === 1 && range(3).map((s) => <X key={s} at={mid(s)} o={marks[s]} />)}
            <Brk mem={[0, 1, 2]} y={758} dx={-12} color={AMB} o={k === 2 ? ease(f, first, 8) : k === 3 ? 1 - 0.7 * ease(f, skip, 8) : 0} />
            <Brk mem={[1, 2, 3]} y={778} dx={-4} color={BLU} o={k === 2 ? ease(f, last, 8) : k === 3 ? 1 - 0.7 * ease(f, skip, 8) : 0} />
            <Brk mem={[0, 1, 3]} y={798} dx={4} color={VIO} o={k === 3 ? ease(f, skip, 8) : 0} />
            <Brk mem={[0, 2, 3]} y={818} dx={12} color="#ec4899" o={k === 3 ? ease(f, skip + 20, 8) : 0} />
          </>
        }
      />
      <Say y={125} size={60} weight={900} color={RED}>Watch out for these!</Say>
      <Choices y={225} hl={(i) => (i === idx ? { color: RED, o: 1 } : null)} />
      <Card y={345} h={340} start={c0} color={RED} />
      <Say x={PX + 40} y={362} start={c0} size={50} color={MUT}>What went wrong?</Say>

      {k === 0 && <Eq x={PX + 40} y={422} size={80} last={RED} parts={[['84', wf(scene, 0, 'eighty-four')]]} />}
      {k === 0 && <Say x={PX + 40} y={520} start={wf(scene, 0, 'keeps every')} size={56}>all the flat groups</Say>}
      {k === 0 && <Say x={PX + 40} y={592} start={wf(scene, 0, 'group')} size={56} color={RED}>are still counted</Say>}

      {k === 1 && <Eq x={PX + 40} y={422} size={80} last={RED} parts={[['81', wf(scene, 1, 'eighty-one')], ['=', wf(scene, 1, 'is what')], ['84', wf(scene, 1, 'took')], ['{}- 3 \\times 1', only1]]} />}
      {k === 1 && <Say x={PX + 40} y={520} start={only1} size={56}>only 1 flat group per side</Say>}
      {k === 1 && <Say x={PX + 40} y={592} start={wf(scene, 1, 'flat group')} size={56} color={RED}>too few crossed out</Say>}

      {(k === 2 || k === 3) && <Eq x={PX + 40} y={422} size={80} last={RED} parts={[['78', wf(scene, 2, 'seventy-eight')], ['=', wf(scene, 2, 'takes')], ['84', wf(scene, 2, 'takes')], ['{}- 3 \\times 2', wf(scene, 2, 'only two')]]} />}
      {k === 2 && <Say x={PX + 40} y={520} start={wf(scene, 2, 'only two')} size={56}>only 2 flat groups per side</Say>}
      {k === 2 && <Say x={PX + 40} y={592} start={first} size={52} color={MUT}>first 3 dots, last 3 dots</Say>}
      {k === 3 && <Say x={PX + 40} y={520} start={skip} size={52}>skipping a dot is still flat</Say>}
      {k === 3 && <Say x={PX + 40} y={592} start={wf(scene, 3, 'four flat')} size={52} color={RED}>4 flat groups per side, not 2</Say>}

      {k === 4 && <Eq x={PX + 40} y={422} size={80} last={RED} parts={[['60', wf(scene, 4, 'sixty')], ['=', wf(scene, 4, 'is what')], ['84 - 12', wf(scene, 4, 'twelve')], ['{}- 12', wf(scene, 4, 'twice')]]} />}
      {k === 4 && <Say x={PX + 40} y={520} start={wf(scene, 4, 'flat groups')} size={56}>12 flat groups</Say>}
      {k === 4 && <Say x={PX + 40} y={592} start={wf(scene, 4, 'twice')} size={56} color={RED}>crossed out twice</Say>}
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const VarQ: React.FC<{ y: number; start?: number }> = ({ y, start }) => (
  <Card y={y} start={start} size={52}>How many triangles have all 3 corners on these <b style={{ fontWeight: 900, color: VIO }}>12 dots</b>?</Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const three = wf(scene, 0, 'three more'), cor = wf(scene, 0, 'corners'), twelve = wf(scene, 0, 'twelve dots');
  return (
    <AbsoluteFill>
      <Fig k={3} dots={(i) => ({ glow: Math.max(i < 3 ? pulse(f, cor + i * 5) : pulse(f, three + (i - 3) * 3), pulse(f, twelve + i * 2)) })} />
      <Say y={135} size={84} weight={900} color={VIO}>Your turn!</Say>
      <Say y={280} start={three} size={64}>3 more on each side</Say>
      <Say y={365} start={cor} size={64}>+ 3 corners</Say>
      <Say y={450} start={twelve} size={64} color={GRN} weight={900}>= 12 dots</Say>
      <VarQ y={560} start={L(scene, 1)} />
    </AbsoluteFill>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Fig k={3} />
    <Say y={135} size={56} weight={800}>3 corners + 3 on each side</Say>
    <VarQ y={230} />
    <Pause scene={scene} y={700} />
  </AbsoluteFill>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = L(scene, 4);
  const l2 = L(scene, 2);
  const five = wf(scene, 1, 'five dots'), three = wf(scene, 2, 'three sides');
  const ps = [0, 1, 2].map((s) => ease(f, three + s * 10, 12));
  const inRow = (i: number) => sideIdx(3, 1).includes(i);
  return (
    <AbsoluteFill>
      <Confetti x={1440} y={740} start={r} seed={11} />
      <Fig
        k={3}
        dots={(i) => (ps[0] > 0.6 ? redSides(ps, 3)(i) : { ring: f >= five && f < l2 - 6 && inRow(i) ? AMB : undefined, glow: pulse(f, L(scene, 0) + i * 2) })}
        under={<><SideSeg s={1} k={3} p={ease(f, five, 16)} o={win(f, five, l2 - 6)} /><Flat ps={ps} k={3} /></>}
      />
      <Eq y={105} size={64} parts={[[frac(f, `12 ${on(f >= wf(scene, 0, 'eleven'), '\\times 11')} ${on(f >= wf(scene, 0, 'ten'), '\\times 10')}`, '6', wf(scene, 0, 'over'), wf(scene, 0, 'six')), wf(scene, 0, 'twelve times')], ['=', wf(scene, 0, "that's")], ['220', wf(scene, 0, 'two hundred')]]} />
      <Eq y={297} size={56} last={RED} parts={[[frac(f, `5 ${on(f >= wf(scene, 1, 'four times'), '\\times 4')} ${on(f >= wf(scene, 1, 'three'), '\\times 3')}`, '6', wf(scene, 1, 'over'), wf(scene, 1, 'six')), wf(scene, 1, 'five times')], ['=', wf(scene, 1, 'is')], ['10', wf(scene, 1, 'ten')]]} />
      <Say x={PX + 480} y={341} start={wf(scene, 1, 'flat groups')} size={48} color={RED}>flat groups</Say>
      <Eq y={448} size={64} last={RED} parts={[['3', three], [String.raw`\times`, wf(scene, 2, 'times')], ['10', wf(scene, 2, 'ten')], ['=', wf(scene, 2, 'is')], ['30', wf(scene, 2, 'thirty')]]} />
      <Eq x={PX} y={540} size={80} last={OK} parts={[['220', L(scene, 3)], ['-', wf(scene, 3, 'minus')], ['30', wf(scene, 3, 'thirty')], ['=', wf(scene, 3, 'leaves')], ['190', r]]} />
      <Reveal y={672} start={r}>190 triangles</Reveal>
      <Chime at={lineEnd(scene, 4)} />
    </AbsoluteFill>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sub = wf(scene, 0, 'subtract'), l1 = L(scene, 1), grab = L(scene, 2);
  const nine = wf(scene, 2, 'nine pegs'), rb = wf(scene, 2, 'rubber band');
  const ps = [0, 1, 2].map((s) => (f < grab ? win(f, sub + 10 + s * 8, grab - 10) : 0));
  const sk = wf(scene, 1, 'skip');
  const rx = (i: number) => 1130 + i * 220;
  return (
    <AbsoluteFill>
      <Fig
        o={1 - 0.5 * ease(f, grab, 10)}
        dots={(i) => ({ ...redSides(ps)(i), glow: f >= grab ? pulse(f, nine + i * 3, 30) : pulse(f, wf(scene, 0, 'every') + i * 3) })}
        under={<><Flat ps={ps} /><Tri q={BAND.map((i) => P[i])} p={ease(f, rb, 16)} color={AMB} /></>}
      />
      <Stage>
        <g opacity={ease(f, l1, 10) * (1 - ease(f, grab, 8))}>
          {range(4).map((i) => <circle key={i} cx={rx(i)} cy={700} r={i % 3 === 0 ? 24 : 18} fill={i === 2 && f >= sk ? '#c9ced9' : GRN} />)}
          {f >= sk && (
            <g>
              <path d={`M ${rx(0)} 790 L ${rx(3)} 790`} stroke={VIO} strokeWidth={8} strokeLinecap="round" />
              {[0, 1, 3].map((i) => <path key={i} d={`M ${rx(i)} 728 L ${rx(i)} 790`} stroke={VIO} strokeWidth={6} />)}
            </g>
          )}
        </g>
      </Stage>
      <Card y={125} end={grab} color={VIO} size={56}>
        <div style={{ fontWeight: 900, color: VIO }}>The big idea</div>
        <div style={{ opacity: ease(f, wf(scene, 0, 'count every'), 10), marginTop: 8 }}>count every group of 3 dots</div>
        <div style={{ opacity: ease(f, sub, 10), color: RED, marginTop: 8 }}>− groups on one straight line</div>
      </Card>
      <Card y={432} start={l1} end={grab} color={GRN} size={52}>On each line, count ALL groups, even ones that skip a dot.</Card>
      <Say y={300} start={nine} size={64} weight={900}>9 pegs + 1 rubber band</Say>
      <SignOff start={wf(scene, 2, 'see you')} text="See you soon!" />
    </AbsoluteFill>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-pick': S1P, 'sol1-flat': S1F, 'sol1-total': S1T,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VA, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => {
  const Q = mk(2, [[330, 40], [40, 560], [620, 560]]);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['One Rubber', 'Band']}>
      <svg viewBox="0 0 660 600" style={{ width: '100%', height: '100%' }}>
        <path d={`M ${Q.slice(0, 3).map((q) => q.join(' ')).join(' L ')} Z`} fill="none" stroke={VIO} strokeWidth={10} strokeLinejoin="round" />
        <path d={`M ${BAND.map((i) => Q[i].join(' ')).join(' L ')} Z`} fill={AMB} fillOpacity={0.28} stroke={AMB} strokeWidth={10} strokeLinejoin="round" />
        {Q.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i < 3 ? 30 : 22} fill={GRN} />)}
      </svg>
    </ThumbFrame>
  );
};
