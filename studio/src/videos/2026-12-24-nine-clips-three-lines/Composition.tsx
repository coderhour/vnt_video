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

export const SLUG = '2026-12-24-nine-clips-three-lines';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const { primary: GRN, violet: VIO, red: RED, amber: AMB, green: OK, ink: INK, muted: MUT, blue: BLU } = C;
const PX = 960; // left edge of the right panel
const PW = 920;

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

// ---------- panel pieces (as 2026-12-24-hexagon-center-dot) ----------
const Say: React.FC<{ x?: number; y: number; start?: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x = PX, y, start = -20, end, size = 52, color = INK, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o < 0.005) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, lineHeight: 1.25, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 10)) * 14}px)` }}>{children}</div>;
};
const Tag: React.FC<{ x?: number; y: number; start?: number; end?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ color, size = 48, children, ...r }) => (
  <Say {...r} size={size} color="#fff"><div style={{ background: color, borderRadius: 999, padding: '2px 28px' }}>{children}</div></Say>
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
  return <div style={{ position: 'absolute', left: PX + PW / 2 - 330, width: 660, top: y, height: 150, borderRadius: 40, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{children}</div>;
};


// ---------- figure: three clotheslines, clips = dots (x and y exactly as brief.md / verify.py) ----------
type R = { p: Pt; row: number };
const YS = [220, 440, 660];
const mk = (rows: number[][]): R[] => rows.flatMap((xs, k) => xs.map((x): R => ({ p: [x, YS[k]], row: k })));
const P = mk([[360, 720], [160, 340, 820], [180, 460, 600, 800]]); // 0-1 top, 2-4 middle, 5-8 bottom
const W = mk([[420, 560, 720], [140, 280, 860], [280, 440, 580, 720]]); // variant: 0-2 top, 3-5 middle, 6-9 bottom
const LX = [100, 900];
const rowX = (Q: R[], k: number) => Q.filter((r) => r.row === k).map((r) => r.p[0]);
const pt = (Q: R[], ...ix: number[]) => ix.map((i) => Q[i].p);

type DS = { color?: string; s?: number; ring?: string; glow?: number };
type LH = { color: string; o: number } | null;
const Fig: React.FC<{ Q?: R[]; dots?: (i: number) => DS; under?: React.ReactNode; over?: React.ReactNode; lineHl?: (k: number) => LH; o?: number }> = ({ Q = P, dots, under, over, lineHl, o = 1 }) => (
  <Stage>
    <g opacity={o}>
      {YS.map((y, k) => {
        const h = lineHl?.(k);
        return (
          <g key={k}>
            <line x1={LX[0]} y1={y} x2={LX[1]} y2={y} stroke="#aab2c5" strokeWidth={6} strokeLinecap="round" />
            {h && h.o > 0.01 ? <line x1={LX[0]} y1={y} x2={LX[1]} y2={y} stroke={h.color} strokeWidth={14} strokeLinecap="round" opacity={h.o} /> : null}
          </g>
        );
      })}
    </g>
    {under}
    {Q.map(({ p: [x, y] }, i) => {
      const d = dots?.(i) ?? {};
      const s = d.s ?? 1;
      if (s < 0.01) return null;
      return (
        <g key={i} opacity={o}>
          {d.glow ? <circle cx={x} cy={y} r={42} fill={GRN} opacity={0.35 * d.glow} /> : null}
          <circle cx={x} cy={y} r={18 * s} fill={d.color ?? GRN} />
          {d.ring ? <circle cx={x} cy={y} r={32} fill="none" stroke={d.ring} strokeWidth={8} /> : null}
        </g>
      );
    })}
    {over}
  </Stage>
);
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
/** Flat groups: a red stretch along row k, drawn to ps[k] (0..1). */
const Flats: React.FC<{ Q?: R[]; ps: number[] }> = ({ Q = P, ps }) => (
  <>{ps.map((p, k) => <Seg key={k} a={[Math.min(...rowX(Q, k)), YS[k]]} b={[Math.max(...rowX(Q, k)), YS[k]]} p={p} />)}</>
);
const redRows = (Q: R[], ps: number[]) => (i: number): DS => (ps[Q[i].row] > 0.5 ? { color: RED } : {});
const hl1 = (f: number, a: number[], len = 44, color = GRN) => (k: number): LH => ({ color, o: pulse(f, a[k], len) });
const rowTag = (k: number) => YS[k] - 90;

// ---------- question card ----------
const CHOICES = [24, 74, 79, 80, 84];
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
          <div key={i} style={{ position: 'relative', width: 170, height: 84, boxSizing: 'border-box', background: C.card, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            {col && <div style={{ position: 'absolute', inset: 0, borderRadius: 18, border: `6px solid ${col}`, background: `${col}22`, opacity: o }} />}
            <span style={{ color: MUT, fontSize: 48 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};
/** Marker highlight that never reflows the text. */
const Hl: React.FC<{ on?: number; children: string }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const o = on === undefined ? 0 : ease(f, on, 14);
  return <span style={{ background: `rgba(12,194,129,${0.2 * o})`, borderRadius: 8 }}>{children}</span>;
};
const QY = 110;
const CY = 550;
const QCard: React.FC<{ a?: number; b?: number }> = ({ a, b }) => (
  <Card y={QY}>
    Three parallel lines have 2, 3 and 4 marked points on them. <Hl on={a}>No three of the points lie on one line unless they are on the same one of these three lines.</Hl> <Hl on={b}>How many triangles</Hl> have all three vertices among the 9 points?
  </Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const clips = wf(scene, 0, 'clips'), lines = wf(scene, 0, 'clotheslines'), how = wf(scene, 0, 'how many'), str = wf(scene, 0, 'string');
  return (
    <AbsoluteFill>
      <Fig
        dots={(i) => ({ glow: pulse(f, clips + i * 4, 24) })}
        lineHl={(k) => ({ color: GRN, o: pulse(f, lines + k * 10, 40) })}
        under={<Tri q={pt(P, 0, 6, 7)} p={ease(f, str, 22)} color={VIO} />}
      />
      <Say y={250} size={84} weight={900}>9 clips</Say>
      <Say y={370} size={84} weight={900} start={wf(scene, 0, 'three')}>3 clotheslines</Say>
      <Say y={520} size={84} weight={900} start={how} color={VIO}>String triangles?</Say>
    </AbsoluteFill>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [wf(scene, 1, 'two'), wf(scene, 1, 'three', 1), wf(scene, 1, 'four')];
  const nine = wf(scene, 3, 'nine');
  const chips = [wf(scene, 4, 'twenty-four'), wf(scene, 4, 'seventy-four'), wf(scene, 4, 'seventy-nine'), wf(scene, 4, 'eighty'), wf(scene, 4, 'eighty-four')];
  return (
    <AbsoluteFill>
      <Fig lineHl={hl1(f, t, 50)} dots={(i) => ({ glow: pulse(f, nine + i * 3, 30) })} />
      <QCard a={wf(scene, 2, 'no three')} b={wf(scene, 3, 'how many')} />
      <Choices y={CY} pulseAt={chips} />
      {[2, 3, 4].map((n, k) => <Tag key={k} x={110} y={rowTag(k)} start={t[k]} color={GRN}>{n} points</Tag>)}
      <Tag x={500} y={735} center start={nine} color={VIO}>9 points</Tag>
    </AbsoluteFill>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pick = wf(scene, 0, 'pick three'), con = wf(scene, 0, 'connect'), cor = wf(scene, 0, 'corners');
  const dif = wf(scene, 1, 'different'), mk2 = wf(scene, 1, 'make');
  const A = [2, 5, 8], B = [4, 5, 8]; // mirror images: same shape, one different clip (verify.py)
  const both = ease(f, mk2 + 12, 10);
  return (
    <AbsoluteFill>
      <Fig
        dots={(i) => {
          const a = A.indexOf(i);
          if (a >= 0 && f >= pick + a * 9) return { ring: AMB };
          const b = B.indexOf(i);
          if (b >= 0 && f >= L(scene, 1)) return { ring: BLU };
          return {};
        }}
        under={
          <>
            <Tri q={pt(P, ...A)} p={ease(f, con, 18)} color={AMB} />
            <Tri q={pt(P, ...B)} p={ease(f, mk2, 18)} color={BLU} />
            {/* the shared side belongs to both: amber dashes over the blue */}
            <line x1={P[5].p[0]} y1={P[5].p[1]} x2={P[8].p[0]} y2={P[8].p[1]} stroke={AMB} strokeWidth={10} strokeDasharray="31 31" opacity={both} />
          </>
        }
        over={[5, 8].map((i, k) => <circle key={i} cx={P[i].p[0]} cy={P[i].p[1]} r={42} fill="none" stroke={BLU} strokeWidth={8} opacity={ease(f, L(scene, 1) + 6 + k * 6, 8)} />)}
      />
      <QCard />
      <Choices y={CY} />
      <Say y={675} start={cor - 20} end={L(scene, 1) - 10} size={56}>vertices = corners</Say>
      <Say y={655} start={dif} size={56} color={VIO}>different points,</Say>
      <Say y={725} start={dif} size={56} color={VIO}>different triangles</Say>
    </AbsoluteFill>
  );
};

// ---------- pauses ----------
const Pause: React.FC<{ scene: Scene; y: number }> = ({ scene, y }) => (
  <>
    <Say y={y - 34} x={PX + 70} size={60} weight={900}>Pause &amp; try it<span style={{ color: GRN }}>!</span></Say>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.5)', transformOrigin: `${PX + 700}px ${y}px` }}>
      <Countdown scene={scene} seconds={5} x={PX + 700} y={y + 30} tick={TICK} label={<></>} />
    </div>
  </>
);
const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Fig />
    <QCard />
    <Choices y={CY} />
    <Pause scene={scene} y={741} />
  </AbsoluteFill>
);

// ---------- sol1-pick ----------
const PICK = [1, 2, 7];
const PCOL = [AMB, BLU, '#ec4899'];
const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const S1P: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const off = L(scene, 1) - 6;
  const pk = [wf(scene, 1, 'first'), wf(scene, 1, 'second'), wf(scene, 1, 'third')];
  const nums = [wf(scene, 1, 'nine'), wf(scene, 1, 'eight'), wf(scene, 1, 'seven')];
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
        under={<Tri q={pt(P, ...PICK)} p={ease(f, wf(scene, 2, 'group'), 16)} color={VIO} />}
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
      <Eq x={PX + 450} y={375} parts={[[`3 ${on(f >= wf(scene, 2, 'two times'), '\\times 2')} ${on(f >= wf(scene, 2, 'one'), '\\times 1')}`, wf(scene, 2, 'three times')], ['=', wf(scene, 2, 'or')], ['6', wf(scene, 2, 'six')]]} size={60} />
      <Say x={PX + 450} y={465} start={wf(scene, 2, 'six')} size={50} color={MUT}>orders</Say>
      <Eq y={640} parts={[[frac(f, '504', '6', wf(scene, 3, 'over'), wf(scene, 3, 'six')), l3], ['=', wf(scene, 3, 'is')], ['84', wf(scene, 3, 'eighty-four')]]} size={76} last={VIO} />
      <Say x={PX + 470} y={704} start={wf(scene, 3, 'groups')} size={52}>groups of 3 dots</Say>
    </AbsoluteFill>
  );
};

// ---------- sol1-flat ----------
const S1F: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq = ease(f, wf(scene, 0, 'all three'), 40); // the free demo trio squashes onto one line
  const [l1, l2, l3, l4] = [1, 2, 3, 4].map((i) => L(scene, i));
  const par = wf(scene, 1, 'parallel');
  const c3 = wf(scene, 3, 'one'), c4 = wf(scene, 4, 'choose'), four = wf(scene, 4, 'four flat'), leave = wf(scene, 4, 'leave');
  const ps = [0, ease(f, c3, 16), ease(f, c4, 22)];
  const demo: Pt[] = [[PX + 100, 560], [PX + 780, 560], [PX + 440, 330 + 230 * sq]];
  const demoO = 1 - ease(f, l1 - 6, 8);
  const red = sq > 0.98;
  return (
    <AbsoluteFill>
      <Fig
        Q={P}
        dots={redRows(P, ps)}
        lineHl={(k) => ({ color: [GRN, AMB, BLU][k], o: Math.max(pulse(f, par + k * 14, 40), pulse(f, [l2, l3, l4][k] + 2, 40)) })}
        under={<Flats ps={ps} />}
      />
      <Say y={135} size={60} weight={900}>84 groups of 3 dots</Say>
      <Say y={225} size={52} color={RED} start={wf(scene, 0, 'which')} end={l1 - 6}>Which are NOT triangles?</Say>
      <Stage>
        <g opacity={demoO}>
          <path d={`M ${demo.map((q) => q.join(' ')).join(' L ')} Z`} fill={red ? RED : GRN} fillOpacity={0.2} stroke={red ? RED : GRN} strokeWidth={10} strokeLinejoin="round" />
          {demo.map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={20} fill={red ? RED : GRN} />)}
        </g>
      </Stage>
      <Say x={PX + 440} y={640} center start={wf(scene, 0, 'all three')} end={l1} size={52} color={RED}>all 3 on one straight line</Say>
      <Tag x={PX + 440} y={715} center start={wf(scene, 0, 'straight')} end={l1 - 6} color={RED} size={52}>flat, not a triangle</Tag>
      <Say y={300} start={wf(scene, 1, 'promises')} size={52}>flat groups: only on the 3 lines</Say>

      <Tag x={110} y={rowTag(0)} start={wf(scene, 2, 'two')} color={GRN}>2 dots</Tag>
      <Tag x={360} y={rowTag(0)} start={wf(scene, 2, 'hold')} color={RED}>0 flat</Tag>
      <Tag x={110} y={rowTag(1)} start={wf(scene, 3, 'three')} color={GRN}>3 dots</Tag>
      <Tag x={360} y={rowTag(1)} start={c3} color={RED}>1 flat</Tag>
      <Tag x={110} y={rowTag(2)} start={wf(scene, 4, 'four')} color={GRN}>4 dots</Tag>
      <Tag x={360} y={rowTag(2)} start={four} color={RED}>4 flat</Tag>

      <Say y={400} start={leave - 10} size={50} color={MUT}>leave one out</Say>
      {range(4).map((k) => (
        <div key={k} style={{ position: 'absolute', left: PX + 10 + (k % 2) * 450, top: 470 + Math.floor(k / 2) * 100, display: 'flex', gap: 28, opacity: ease(f, leave + k * 14, 8) }}>
          {range(4).map((j) => <div key={j} style={{ width: 52, height: 52, borderRadius: '50%', background: j === k ? '#c9ced9' : RED }} />)}
        </div>
      ))}
      <Eq y={700} size={80} parts={[['1', wf(scene, 5, 'one')], ['+', wf(scene, 5, 'plus')], ['4', wf(scene, 5, 'four')], ['=', wf(scene, 5, 'is')], ['5', wf(scene, 5, 'five')]]} last={RED} />
      <Say x={PX + 400} y={716} start={wf(scene, 5, 'flat')} size={56}>flat groups</Say>
    </AbsoluteFill>
  );
};

// ---------- sol1-total ----------
const S1T: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = wf(scene, 1, 'seventy-nine');
  const ps = [0, 1, 1];
  return (
    <AbsoluteFill>
      <Confetti x={1420} y={480} start={r} seed={7} />
      <Fig dots={redRows(P, ps)} under={<Flats ps={ps} />} />
      <Say y={135} size={56} color={MUT}>all groups − flat groups</Say>
      <Eq x={PX + PW / 2} y={235} center size={104} last={OK} parts={[['84', 0], ['-', wf(scene, 0, 'minus')], ['5', wf(scene, 0, 'five')], ['=', wf(scene, 0, 'leaves')], ['79', r]]} />
      <Reveal y={410} start={r}>79 triangles</Reveal>
      <Choices y={640} hl={(i) => (i === 2 ? { color: OK, o: ease(f, wf(scene, 1, 'choice'), 8) } : null)} />
      <Tick x={PX + 375 + 85 - 32} y={738} start={wf(scene, 1, 'choice')} />
      <Chime at={lineEnd(scene, 1)} />
    </AbsoluteFill>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => L(scene, i));
  const lines = wf(scene, 0, 'lines');
  const own = (k: number) => k === 0 ? [0, 1] : k === 1 ? [2, 3, 4] : [5, 6, 7, 8];
  const rowOf = f >= l[5] && f < l[6] ? 2 : f >= l[4] && f < l[5] ? 1 : f >= l[3] && f < l[4] ? 0 : -1;
  const othersAt = [wf(scene, 3, 'seven'), wf(scene, 4, 'six'), wf(scene, 5, 'five')];
  const T = [wf(scene, 1, 'times'), wf(scene, 1, 'times', 1)];
  const lab = (y: number, start: number, t: string, c = MUT) => <Say y={y} start={start} size={48} color={c}>{t}</Say>;
  const EX = PX + 340;
  return (
    <AbsoluteFill>
      <Fig
        lineHl={(k) => ({ color: GRN, o: Math.max(pulse(f, lines + k * 12, 40), rowOf === k ? 0.6 : 0) })}
        dots={(i) => {
          if (rowOf >= 0) {
            if (P[i].row === rowOf) return { ring: AMB };
            return { glow: pulse(f, othersAt[rowOf], 70) };
          }
          return {};
        }}
        under={
          <>
            {f >= wf(scene, 1, 'one corner') && f < l[2] && <Tri q={pt(P, 0, 3, 7)} p={ease(f, wf(scene, 1, 'one corner'), 16)} color={VIO} />}
            {f >= l[2] && f < l[3] && <Tri q={pt(P, 5, 6, 1)} p={ease(f, wf(scene, 2, 'share'), 18)} color={VIO} />}
          </>
        }
        over={f >= wf(scene, 2, 'third') && f < l[3] ? <circle cx={P[1].p[0]} cy={P[1].p[1]} r={32} fill="none" stroke={BLU} strokeWidth={8} /> : null}
      />
      <Say y={125} size={56} weight={900} start={wf(scene, 0, 'sort')}>Sort by lines used</Say>
      {lab(197, l[1], '1 per line')}
      <Eq x={EX} y={180} size={60} parts={[['2', wf(scene, 1, 'two')], [String.raw`\times`, T[0]], ['3', wf(scene, 1, 'three')], [String.raw`\times`, T[1]], ['4', wf(scene, 1, 'four')], ['=', wf(scene, 1, 'is')], ['24', wf(scene, 1, 'twenty-four')]]} />
      {lab(272, l[3], '2 on top')}
      <Eq x={EX} y={255} size={60} parts={[['1', wf(scene, 3, 'one')], [String.raw`\times`, wf(scene, 3, 'times')], ['7', wf(scene, 3, 'seven')], ['=', wf(scene, 3, "that's")], ['7', wf(scene, 3, 'seven', 1)]]} />
      {lab(347, l[4], '2 on middle')}
      <Eq x={EX} y={330} size={60} parts={[['3', wf(scene, 4, 'three', 1)], [String.raw`\times`, wf(scene, 4, 'times')], ['6', wf(scene, 4, 'six')], ['=', wf(scene, 4, "that's")], ['18', wf(scene, 4, 'eighteen')]]} />
      {lab(468, l[5], '2 on bottom')}
      <Eq x={EX} y={420} size={56} parts={[[frac(f, `4 ${on(f >= wf(scene, 5, 'three'), '\\times 3')}`, '2', wf(scene, 5, 'over'), wf(scene, 5, 'two', 1)), wf(scene, 5, 'four')], ['=', wf(scene, 5, 'is')], ['6', wf(scene, 5, 'six')]]} />
      <Eq x={EX} y={568} size={60} parts={[['6', wf(scene, 5, 'times', 1) - 6], [String.raw`\times`, wf(scene, 5, 'times', 1)], ['5', wf(scene, 5, 'five')], ['=', wf(scene, 5, 'is', 1)], ['30', wf(scene, 5, 'thirty')]]} />
      <Eq x={PX} y={660} size={72} last={OK} parts={[['24', l[6]], ['+', wf(scene, 6, 'plus')], ['7', wf(scene, 6, 'seven')], ['+', wf(scene, 6, 'plus', 1)], ['18', wf(scene, 6, 'eighteen')], ['+', wf(scene, 6, 'plus', 2)], ['30', wf(scene, 6, 'thirty')], ['=', wf(scene, 6, 'is')], ['79', wf(scene, 6, 'seventy-nine')]]} />
      <Tick x={PX + PW - 70} y={670} start={wf(scene, 6, 'seventy-nine')} size={56} />
      <Chime at={lineEnd(scene, 6)} />
      <Tag x={PX + PW / 2} y={758} center start={wf(scene, 7, 'few')} color={VIO}>Few lines, few cases</Tag>
    </AbsoluteFill>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = [wf(scene, 0, 'choice'), L(scene, 1), L(scene, 2), L(scene, 4)];
  const k = cut.filter((c) => f >= c).length - 1; // trap on screen: E D A B
  const idx = [4, 3, 0, 1][k] ?? -1;
  const c0 = cut[0];
  const bot = wf(scene, 1, 'bottom'), forgets = wf(scene, 1, 'but') - 6;
  const share = wf(scene, 3, 'share');
  const twice = wf(scene, 4, 'twice');
  const ps = k === 0 ? [0, ease(f, wf(scene, 0, 'keeps'), 12), ease(f, wf(scene, 0, 'keeps') + 8, 12)] : k === 1 ? [0, 0, 1] : [0, 0, 0];
  const L3 = f >= L(scene, 3) && k === 2;
  return (
    <AbsoluteFill>
      <Fig
        dots={(i) => (k === 1 && P[i].row === 1 && f >= forgets ? { ring: AMB } : redRows(P, k === 3 ? [0, 1, 1] : ps)(i))}
        under={
          <>
            <Flats ps={k === 3 ? [0, 1, 1] : ps} />
            {k === 2 && !L3 && <Tri q={pt(P, 0, 3, 7)} p={1} color={VIO} />}
            {L3 && <Tri q={pt(P, 5, 6, 1)} p={ease(f, share, 14)} color={GRN} />}
          </>
        }
      />
      <Say y={125} size={60} weight={900} color={RED}>Watch out for these!</Say>
      <Choices y={225} hl={(i) => (i === idx ? { color: RED, o: 1 } : null)} />
      <Card y={345} h={340} start={c0} color={RED} />
      <Say x={PX + 40} y={362} start={c0} size={50} color={MUT}>What went wrong?</Say>

      {k === 0 && <Eq x={PX + 40} y={422} size={80} last={RED} parts={[['84', wf(scene, 0, 'eighty-four')]]} />}
      {k === 0 && <Say x={PX + 40} y={520} start={wf(scene, 0, 'keeps')} size={56}>5 flat groups</Say>}
      {k === 0 && <Say x={PX + 40} y={592} start={wf(scene, 0, 'group')} size={56} color={RED}>are still counted</Say>}

      {k === 1 && <Eq x={PX + 40} y={422} size={80} parts={[['80', wf(scene, 1, 'eighty')], ['=', wf(scene, 1, 'takes')], ['84 - 4', wf(scene, 1, 'four')]]} />}
      {k === 1 && <Say x={PX + 40} y={520} start={bot} size={56}>only the bottom line</Say>}
      {k === 1 && <Say x={PX + 40} y={592} start={forgets} size={56} color={RED}>middle line forgotten</Say>}

      {k === 2 && <Eq x={PX + 40} y={422} size={80} parts={[['24', wf(scene, 2, 'twenty-four')]]} />}
      {k === 2 && <Say x={PX + 40} y={520} start={wf(scene, 2, 'one corner')} size={56}>1 corner on each line</Say>}
      {k === 2 && <Say x={PX + 40} y={592} start={share} size={56} color={OK}>2 on a line also count</Say>}
      {k === 2 && <Tick x={PX + 800} y={582} start={wf(scene, 3, 'third')} size={64} />}

      {k === 3 && <Eq x={PX + 40} y={422} size={80} last={RED} parts={[['74', wf(scene, 4, 'seventy-four')], ['=', twice - 12], ['84 - 5', twice - 12], [String.raw`{} - 5`, twice - 12]]} />}
      {k === 3 && <Say x={PX + 40} y={520} start={wf(scene, 4, 'five')} size={56}>5 flat groups</Say>}
      {k === 3 && <Say x={PX + 40} y={592} start={twice - 12} size={56} color={RED}>taken away twice</Say>}

      <Say y={715} size={56} color={OK}>Right count: 84 − 5 = 79</Say>
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ y: number; start?: number }> = ({ y, start }) => (
  <Card y={y} start={start} size={54}>Same rules. How many triangles have all 3 vertices among these <b style={{ fontWeight: 900, color: VIO }}>10 points</b>?</Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [wf(scene, 0, 'three', 1), wf(scene, 0, 'three', 2), wf(scene, 0, 'four')];
  const ten = wf(scene, 0, 'ten');
  return (
    <AbsoluteFill>
      <Fig Q={W} lineHl={hl1(f, t, 50)} dots={(i) => ({ glow: pulse(f, ten + i * 3, 30) })} />
      <Say y={135} size={84} weight={900} color={VIO}>Your turn!</Say>
      {[3, 3, 4].map((n, k) => <Tag key={k} x={110} y={rowTag(k)} start={t[k]} color={GRN}>{n} points</Tag>)}
      <Say y={300} start={ten} size={84} weight={900} color={GRN}>10 points</Say>
      <VQ y={460} start={L(scene, 1)} />
    </AbsoluteFill>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Fig Q={W} />
    {[3, 3, 4].map((n, k) => <Tag key={k} x={110} y={rowTag(k)} color={GRN}>{n} points</Tag>)}
    <Say y={135} size={56} weight={800}>3 + 3 + 4 points</Say>
    <VQ y={230} />
    <Pause scene={scene} y={640} />
  </AbsoluteFill>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [l3, r] = [3, 4].map((i) => L(scene, i));
  const ps = [ease(f, wf(scene, 1, 'each'), 14), ease(f, wf(scene, 1, 'each') + 10, 14), ease(f, wf(scene, 2, 'four', 1) - 6, 18)];
  return (
    <AbsoluteFill>
      <Confetti x={1420} y={740} start={r} seed={11} />
      <Fig Q={W} dots={redRows(W, ps)} under={<Flats Q={W} ps={ps} />} />
      <Say y={118} size={48} color={MUT}>every group of 3 dots</Say>
      <Eq y={185} size={60} parts={[[frac(f, `10 ${on(f >= wf(scene, 0, 'nine'), '\\times 9')} ${on(f >= wf(scene, 0, 'eight'), '\\times 8')}`, '6', wf(scene, 0, 'over'), wf(scene, 0, 'six')), wf(scene, 0, 'ten')], ['=', wf(scene, 0, "that's")], ['120', wf(scene, 0, 'one hundred')]]} last={VIO} />
      <Eq y={360} size={64} parts={[['1', wf(scene, 1, 'one')], ['+', wf(scene, 1, 'flat')], ['1', wf(scene, 1, 'group')], ['=', wf(scene, 1, "that's")], ['2', wf(scene, 1, 'two')]]} />
      <Say x={PX + 330} y={374} start={wf(scene, 1, 'group')} size={48} color={RED}>flat groups</Say>
      <Eq y={450} size={64} parts={[['2', wf(scene, 2, 'holds')], ['+', wf(scene, 2, 'holds')], ['4', wf(scene, 2, 'four', 1)], ['=', wf(scene, 2, 'so')], ['6', wf(scene, 2, 'six')]]} last={RED} />
      <Eq x={PX + PW / 2} y={560} center size={80} last={OK} parts={[['120', l3], ['-', wf(scene, 3, 'minus')], ['6', wf(scene, 3, 'six')], ['=', wf(scene, 3, 'leaves')], ['114', r]]} />
      <Reveal y={690} start={r}>114 triangles</Reveal>
      <Chime at={lineEnd(scene, 4)} />
    </AbsoluteFill>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sub = wf(scene, 0, 'subtract'), l1 = L(scene, 1), go = wf(scene, 1, 'line');
  const bye = wf(scene, 2, 'bye');
  const ps = [0, 1, 2].map((k) => (k > 0 && f < l1 ? ease(f, sub + 10 + k * 8, 14) : 0));
  return (
    <AbsoluteFill>
      <Fig
        dots={(i) => ({ ...redRows(P, ps)(i), glow: pulse(f, wf(scene, 0, 'every') + i * 4, 30) })}
        under={<><Flats ps={ps} /><Tri q={pt(P, 0, 6, 7)} p={ease(f, wf(scene, 2, 'triangles'), 22)} color={VIO} /></>}
        lineHl={(k) => ({ color: [GRN, AMB, BLU][k], o: pulse(f, go + k * 40, 50) })}
      />
      <Card y={135} color={VIO} size={56}>
        <div style={{ fontWeight: 900, color: VIO }}>The big idea</div>
        <div style={{ opacity: ease(f, wf(scene, 0, 'count every'), 10), marginTop: 8 }}>count every group of 3 dots</div>
        <div style={{ opacity: ease(f, sub, 10), color: RED, marginTop: 8 }}>− groups on one straight line</div>
      </Card>
      <Card y={455} start={l1} color={GRN} size={52}>
        Line by line: how many groups of 3 dots does each line hold?
      </Card>
      <SignOff start={bye} text="Bye for now!" />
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
  const X = (x: number) => (x - 100) * 0.78 + 30;
  const Yt = (k: number) => 110 + k * 190;
  const rows = [[360, 720], [160, 340, 820], [180, 460, 600, 800]];
  const tri = [[360, 0], [460, 2], [600, 2]].map(([x, k]) => `${X(x)} ${Yt(k)}`).join(' L ');
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['String', 'Them Up']}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {rows.map((_, k) => <line key={k} x1={20} x2={660} y1={Yt(k)} y2={Yt(k)} stroke="#aab2c5" strokeWidth={9} strokeLinecap="round" />)}
        <path d={`M ${tri} Z`} fill={AMB} fillOpacity={0.28} stroke={AMB} strokeWidth={10} strokeLinejoin="round" />
        {rows.map((xs, k) => xs.map((x) => <circle key={`${k}-${x}`} cx={X(x)} cy={Yt(k)} r={26} fill={GRN} />))}
      </svg>
    </ThumbFrame>
  );
};
