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

export const SLUG = '2026-12-24-hexagon-center-dot';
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

// ---------- figure: n corners of a regular polygon (index 0..n-1) + center (index n) ----------
type Geo = { cx: number; cy: number; R: number; n: number; rot: number };
const HEX: Geo = { cx: 500, cy: 450, R: 330, n: 6, rot: 0 };
const OCT: Geo = { cx: 500, cy: 450, R: 305, n: 8, rot: Math.PI / 8 };
const pts = (g: Geo): Pt[] => [
  ...range(g.n).map((i): Pt => [g.cx + g.R * Math.cos(g.rot + (2 * Math.PI * i) / g.n), g.cy - g.R * Math.sin(g.rot + (2 * Math.PI * i) / g.n)]),
  [g.cx, g.cy],
];
const P = pts(HEX);
const O = pts(OCT);

type DS = { color?: string; s?: number; ring?: string; glow?: number };
const Fig: React.FC<{ g?: Geo; dots?: (i: number) => DS; under?: React.ReactNode; over?: React.ReactNode; outline?: string; o?: number; showDots?: boolean }> = ({ g = HEX, dots, under, over, outline = VIO, o = 1, showDots = true }) => {
  const Q = pts(g);
  return (
    <Stage>
      <path d={`M ${Q.slice(0, g.n).map((q) => q.join(' ')).join(' L ')} Z`} fill="none" stroke={outline} strokeWidth={6} strokeLinejoin="round" opacity={o} />
      {under}
      {showDots && Q.map(([x, y], i) => {
        const d = dots?.(i) ?? {};
        const s = d.s ?? 1;
        if (s < 0.01) return null;
        return (
          <g key={i}>
            {d.glow ? <circle cx={x} cy={y} r={44} fill={GRN} opacity={0.35 * d.glow} /> : null}
            <circle cx={x} cy={y} r={18 * s} fill={d.color ?? GRN} />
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
/** Lines corner k – opposite corner, all through the center; ps[k] = 0..1 drawn. */
const Lines: React.FC<{ Q?: Pt[]; n?: number; ps: number[]; o?: number }> = ({ Q = P, n = 6, ps, o = 1 }) => (
  <>{ps.map((p, k) => <Seg key={k} a={Q[k]} b={Q[k + n / 2]} p={p} o={o} />)}</>
);
const redIf = (n: number, ps: number[]) => (i: number): DS => (ps.some((p, k) => (i === k && p > 0.05) || (i === n && p > 0.5) || (i === k + n / 2 && p > 0.95)) ? { color: RED } : {});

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
  return <div style={{ position: 'absolute', left: PX + PW / 2 - 290, width: 580, top: y, height: 150, borderRadius: 40, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{children}</div>;
};

const CHOICES = [20, 29, 32, 34, 35];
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
/** Marker highlight that never reflows the text. */
const Hl: React.FC<{ on?: number; children: string }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const o = on === undefined ? 0 : ease(f, on, 14);
  return <span style={{ background: `rgba(12,194,129,${0.2 * o})`, borderRadius: 8 }}>{children}</span>;
};
const QCard: React.FC<{ y?: number; m?: number }> = ({ y = 125, m }) => (
  <Card y={y}>
    The figure shows the 6 corners of a regular hexagon and its center. <Hl on={m}>How many triangles</Hl> have all three vertices among these 7 points?
  </Card>
);
const QY = 125;
const CY = 455;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cen = wf(scene, 0, 'center');
  const how = wf(scene, 0, 'how many');
  const con = wf(scene, 0, 'connect');
  return (
    <AbsoluteFill>
      <Fig
        dots={(i) => (i === 6 ? { s: pop(f, cen), glow: pulse(f, cen) } : { s: 1 + 0.35 * pulse(f, wf(scene, 0, 'corners') + i * 4, 24) })}
        under={<Tri q={[P[0], P[1], P[2]]} p={ease(f, con - 6, 16)} />}
      />
      <Say y={270} size={84} weight={900}>6 corners</Say>
      <Say y={380} size={84} weight={900} start={wf(scene, 0, 'one center')}>+ 1 center dot</Say>
      <Say y={530} size={84} weight={900} start={how} color={VIO}>How many triangles?</Say>
    </AbsoluteFill>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cor = wf(scene, 1, 'six corners');
  const cen = wf(scene, 1, 'center');
  const sev = wf(scene, 2, 'seven points');
  // "twenty-nine … thirty-five" are bunched late in words.json: speech-segment starts of the clip instead (brief.md); 157 is "or"
  const chips = [0, 34, 78, 122, 169].map((d) => L(scene, 3) + d);
  return (
    <AbsoluteFill>
      <Fig dots={(i) => ({ glow: Math.max(i < 6 ? pulse(f, cor + i * 5) : pulse(f, cen), pulse(f, sev + i * 3)) })} />
      <QCard y={QY} m={wf(scene, 2, 'how many')} />
      <Choices y={CY} pulseAt={chips} />
      <Tag x={500} y={760} center start={cor} end={cen - 4} color={GRN}>6 corners</Tag>
      <Tag x={500} y={760} center start={cen} end={sev - 4} color={GRN}>+ the center</Tag>
      <Tag x={500} y={760} center start={sev} color={GRN}>7 points</Tag>
    </AbsoluteFill>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pick = wf(scene, 0, 'pick three');
  const con = wf(scene, 0, 'connect');
  const dif = wf(scene, 1, 'different triangles');
  const same = wf(scene, 1, 'even when');
  const cor = wf(scene, 0, 'corners');
  return (
    <AbsoluteFill>
      <Fig
        dots={(i) => {
          if (i < 3 && f >= pick + i * 9) return { ring: AMB };
          if (i >= 3 && i < 6 && f >= L(scene, 1) + (i - 3) * 6) return { ring: BLU };
          return {};
        }}
        under={
          <>
            <Tri q={[P[0], P[1], P[2]]} p={ease(f, con, 18)} color={AMB} />
            <Tri q={[P[3], P[4], P[5]]} p={ease(f, wf(scene, 1, 'make'), 18)} color={BLU} />
          </>
        }
      />
      <QCard y={QY} />
      <Choices y={CY} />
      <Say y={600} start={cor - 20} size={56}>vertices = corners</Say>
      <Say y={685} start={dif} size={56} color={VIO}>different dots,</Say>
      <Say y={755} start={dif} size={56} color={VIO}>different triangles</Say>
      <Say x={500} y={760} center start={same} size={50} color={MUT}>same shape</Say>
    </AbsoluteFill>
  );
};

// ---------- pauses ----------
const Pause: React.FC<{ scene: Scene; y: number }> = ({ scene, y }) => (
  <>
    <Say y={y - 34} x={PX + 70} size={60} weight={900}>Pause &amp; try it<span style={{ color: GRN }}>!</span></Say>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.66)', transformOrigin: `${PX + 680}px ${y}px` }}>
      <Countdown scene={scene} seconds={5} x={PX + 680} y={y + 30} tick={TICK} label={<></>} />
    </div>
  </>
);
const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Fig />
    <QCard y={QY} />
    <Choices y={CY} />
    <Pause scene={scene} y={700} />
  </AbsoluteFill>
);

// ---------- sol1-pick ----------
const PICK = [1, 5, 6]; // two corners that are not opposite, and the center
const PCOL = [AMB, BLU, '#ec4899'];
const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const S1P: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const off = L(scene, 1) - 6;
  const pk = [wf(scene, 1, 'first'), wf(scene, 1, 'second'), wf(scene, 1, 'third')];
  const nums = [wf(scene, 1, 'seven choices'), wf(scene, 1, 'six for'), wf(scene, 1, 'five for')];
  const tot = wf(scene, 1, 'two hundred ten');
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
      {[7, 6, 5].map((n, k) => (
        <Eq key={k} x={PX + 85 + k * 205} y={190} center parts={[[`${n}`, nums[k]]]} size={84} />
      ))}
      <Eq x={PX + 187} y={196} center parts={[[String.raw`\times`, nums[1]]]} size={70} />
      <Eq x={PX + 392} y={196} center parts={[[String.raw`\times`, nums[2]]]} size={70} />
      <Eq x={PX + 590} y={190} parts={[['=', tot - 8], ['210', tot]]} size={84} />
      {PERMS.map((p, i) => (
        <div key={i} style={{ position: 'absolute', left: PX + (i % 2) * 215, top: 335 + Math.floor(i / 2) * 84, display: 'flex', gap: 14, padding: '14px 22px', background: C.card, borderRadius: 20, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, ord - 12 + i * 7, 8) }}>
          {p.map((k) => <div key={k} style={{ width: 40, height: 40, borderRadius: '50%', background: PCOL[k] }} />)}
        </div>
      ))}
      <Eq x={PX + 450} y={375} parts={[[`3 ${on(f >= wf(scene, 2, 'two times'), '\\times 2')} ${on(f >= wf(scene, 2, 'one'), '\\times 1')}`, wf(scene, 2, 'three times')], ['=', wf(scene, 2, 'or')], ['6', wf(scene, 2, 'six orders')]]} size={60} />
      <Say x={PX + 450} y={465} start={wf(scene, 2, 'six orders')} size={50} color={MUT}>orders</Say>
      <Eq y={640} parts={[[frac(f, '210', '6', wf(scene, 3, 'over'), wf(scene, 3, 'six')), l3], ['=', wf(scene, 3, 'is')], ['35', wf(scene, 3, 'thirty-five')]]} size={76} last={VIO} />
      <Say x={PX + 385} y={704} start={wf(scene, 3, 'groups')} size={52}>groups of 3 dots</Say>
    </AbsoluteFill>
  );
};

// ---------- sol1-flat ----------
const S1F: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq = ease(f, wf(scene, 0, 'all three'), 40); // the free demo trio squashes onto one line
  const l1 = L(scene, 1), l2 = L(scene, 2), l3 = L(scene, 3), l4 = L(scene, 4);
  const opp = wf(scene, 1, 'two opposite'), cen = wf(scene, 1, 'center'), half = wf(scene, 1, 'halfway'), flat = wf(scene, 1, 'flat');
  const pairs = wf(scene, 2, 'three opposite');
  const ps = [ease(f, half - 14, 20), ease(f, pairs + 8, 14), ease(f, pairs + 24, 14)];
  // the sliding line stops on each row of corners; it never meets more than two of the six
  const go = wf(scene, 3, 'any straight');
  const y0 = P[1][1], y1 = P[0][1], y2 = P[4][1];
  const step = (a: number, d = 18) => ease(f, a, d);
  const ly = 118 + (y0 - 118) * step(go) + (y1 - y0) * step(go + 40) + (y2 - y1) * step(go + 80);
  const lo = win(f, go - 6, l4 - 8);
  const near = (i: number) => (Math.abs(P[i][1] - ly) < 6 && f >= go + 12 ? lo : 0);
  const dim = 1 - 0.7 * win(f, l3, wf(scene, 4, 'opposite'));
  const bend = win(f, wf(scene, 4, 'center'), wf(scene, 4, 'must'), 8);
  const just = wf(scene, 4, 'just those');
  const demo: Pt[] = [[1100, 560], [1760, 560], [1430, 330 + 230 * sq]];
  const demoO = 1 - ease(f, l2 - 6, 8);
  const red = sq > 0.98;
  return (
    <AbsoluteFill>
      <Fig
        dots={(i) => ({ ...(dim > 0.6 ? redIf(6, ps)(i) : {}), glow: i === 6 ? Math.max(pulse(f, cen, 50), pulse(f, wf(scene, 4, 'center'), 50)) : pulse(f, l2 + 4 + i * 3) })}
        under={
          <>
            <Lines ps={ps} o={dim} />
            <Tri q={[P[0], P[6], P[2]]} p={bend} o={bend} />
            <Seg a={[110, ly]} b={[890, ly]} color={BLU} w={9} o={lo} />
          </>
        }
        over={
          <>
            {[0, 3].map((i) => <Ring key={i} at={P[i]} o={win(f, opp + (i ? 10 : 0), l2)} />)}
            {range(6).map((i) => <Ring key={`n${i}`} at={P[i]} o={near(i)} />)}
          </>
        }
      />
      <Say y={135} size={60} weight={900}>35 groups of 3 dots</Say>
      <Say y={225} size={52} color={RED} start={wf(scene, 0, 'which')} end={l2 - 6}>Which are NOT triangles?</Say>
      <Stage>
        <g opacity={demoO}>
          <path d={`M ${demo.map((q) => q.join(' ')).join(' L ')} Z`} fill={red ? RED : GRN} fillOpacity={0.2} stroke={red ? RED : GRN} strokeWidth={10} strokeLinejoin="round" />
          {demo.map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={20} fill={red ? RED : GRN} />)}
        </g>
      </Stage>
      <Say x={1430} y={640} center start={wf(scene, 0, 'all three')} end={l1} size={52} color={RED}>all 3 on one straight line</Say>
      <Say x={1100} y={600} center start={opp} end={l2 - 6} size={48} color={AMB}>corner</Say>
      <Say x={1760} y={600} center start={opp} end={l2 - 6} size={48} color={AMB}>corner</Say>
      <Say x={1430} y={600} center start={cen} end={l2 - 6} size={48}>center</Say>
      <Tag x={1430} y={710} center start={flat} end={wf(scene, 2, 'three flat')} color={RED} size={52}>flat, not a triangle</Tag>

      <Say y={290} start={l2} size={56}>6 corners</Say>
      <Say y={370} start={pairs} size={56}>3 opposite pairs</Say>
      <Tag y={465} start={wf(scene, 2, 'three flat')} color={RED} size={56}>3 flat groups</Tag>
      <Say y={610} start={l3} end={l4 - 6} size={56} color={BLU}>Any others?</Say>
      <Say y={690} start={wf(scene, 3, 'at most')} end={l4 - 6} size={52}>1 line: at most 2 corners</Say>
      <Say y={610} start={wf(scene, 4, 'needs the')} size={52}>flat needs the center</Say>
      <Say y={685} start={wf(scene, 4, 'must be')} size={52}>and 2 opposite corners</Say>
      <Tick x={PX + 470} y={472} start={just} size={72} />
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
      <Fig dots={redIf(6, ps)} under={<Lines ps={ps} />} />
      <Say y={135} size={56} color={MUT}>all groups − flat groups</Say>
      <Eq x={PX + PW / 2} y={235} center size={104} last={OK} parts={[['35', 0], ['-', wf(scene, 0, 'minus')], ['3', wf(scene, 0, 'three')], ['=', wf(scene, 0, 'leaves')], ['32', r]]} />
      <Reveal y={410} start={r}>32 triangles</Reveal>
      <Choices y={640} hl={(i) => (i === 2 ? { color: OK, o: ease(f, r + 8, 8) } : null)} />
      <Tick x={PX + 2 * 179 + 50} y={738} start={r + 8} />
      <Chime at={lineEnd(scene, 1)} />
    </AbsoluteFill>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [l1, l2, l3, l4, l5, l6] = range(6).map((i) => L(scene, i + 1));
  const sort = wf(scene, 0, 'triangles'), used = wf(scene, 0, 'get used'), not = wf(scene, 0, 'not');
  const withC = win(f, used, not, 8) + win(f, wf(scene, 3, 'center'), l5, 8);
  const with3 = wf(scene, 3, 'two corners');
  const opp = wf(scene, 4, 'opposite');
  const ps = range(3).map((k) => win(f, opp + k * 8, l5));
  const cx = [PX, PX + 450];
  const flash = wf(scene, 2, 'no three');
  const again = wf(scene, 5, 'thirty-two');
  const col2 = (f >= l3 && f < l5) || (f >= used && f < not);
  const tris: [number[], number, number, string][] = [
    [[0, 2, 4], sort, used, VIO],
    [[1, 2, 6], used, not, GRN],
    [[0, 2, 4], not, l2, VIO],
    [[0, 1, 2], l2, l2 + 40, VIO],
    [[2, 3, 4], l2 + 40, l2 + 80, VIO],
    [[1, 3, 5], l2 + 80, l3, VIO],
    [[1, 2, 6], wf(scene, 3, 'go with'), l3 + 165, GRN],
    [[3, 5, 6], l3 + 165, l4, GRN],
  ];
  return (
    <AbsoluteFill>
      <Fig
        dots={(i) => {
          const r = redIf(6, ps)(i);
          if (r.color) return r;
          if (i === 6) return { ring: withC > 0.5 ? AMB : undefined, glow: Math.max(pulse(f, wf(scene, 0, 'center')), pulse(f, wf(scene, 6, 'special'), 70)) };
          return { glow: Math.max(pulse(f, wf(scene, 1, 'six corners') + i * 3), i === 1 || i === 2 ? pulse(f, with3, 40) : 0) };
        }}
        under={
          <>
            {tris.map(([t, a, b, c], k) => (f >= a && f < b ? <Tri key={k} q={t.map((i) => P[i])} color={c} p={tris[k - 1]?.[2] === a ? 1 : ease(f, a, 14)} /> : null))}
            <Lines ps={ps} />
          </>
        }
      />
      <Say y={118} size={56} weight={900}>Is the center used?</Say>
      {cx.map((x, k) => {
        const lit = k ? col2 : f >= not && f < l3;
        return <Card key={k} x={x} y={198} w={430} h={95 + 345 * ease(f, l1 - 8, 14)} color={lit ? (k ? GRN : VIO) : C.line} />;
      })}
      <Say x={cx[0] + 215} y={212} center color={VIO} size={52}>not used</Say>
      <Say x={cx[1] + 215} y={212} center color={GRN} size={52}>used</Say>
      <Eq x={cx[0] + 215} y={305} center size={56} parts={[[`6${on(f >= wf(scene, 1, 'five'), '{\\times}5')}${on(f >= wf(scene, 1, 'four'), '{\\times}4')}`, wf(scene, 1, 'six times')], ['=', wf(scene, 1, 'is')], ['120', wf(scene, 1, 'one hundred')]]} />
      <Eq x={cx[0] + 215} y={400} center size={56} last={VIO} parts={[[String.raw`\dfrac{120}{6}`, l2], ['=', wf(scene, 2, "that's")], ['20', wf(scene, 2, 'twenty')]]} />
      <Say x={cx[0] + 215} y={555} center start={flash} size={50} color={OK}>none are flat</Say>
      <Eq x={cx[1] + 215} y={290} center size={56} parts={[[frac(f, `6 ${on(f >= wf(scene, 3, 'five'), '\\times 5')}`, '2', wf(scene, 3, 'over'), wf(scene, 3, 'two orders')), wf(scene, 3, 'six times')], ['=', wf(scene, 3, 'is')], ['15', wf(scene, 3, 'fifteen')]]} />
      <Say x={cx[1] + 215} y={440} center start={wf(scene, 3, 'pairs')} size={48} color={MUT}>pairs of corners</Say>
      <Eq x={cx[1] + 215} y={535} center size={60} last={GRN} parts={[['15', l4], ['-', l4 + 6], ['3', l4 + 6], ['=', wf(scene, 4, 'leaves')], ['12', wf(scene, 4, 'twelve')]]} />
      <Eq x={PX + PW / 2} y={648} center size={72} last={OK} parts={[['20', l5], ['+', wf(scene, 5, 'plus')], ['12', wf(scene, 5, 'twelve')], ['=', wf(scene, 5, 'is')], ['32', again]]} />
      <Tick x={PX + PW / 2 + 260} y={660} start={again} />
      <Chime at={lineEnd(scene, 5)} />
      <Tag x={PX + PW / 2} y={755} center start={l6} color={VIO}>1 special dot? Split the cases!</Tag>
    </AbsoluteFill>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = [wf(scene, 0, 'choice e'), L(scene, 1), L(scene, 2), L(scene, 3)];
  const k = cut.filter((c) => f >= c).length - 1; // trap on screen: E D A B (-1 = none yet)
  const idx = [4, 3, 0, 1][k] ?? -1;
  const c0 = cut[0];
  const only1 = wf(scene, 1, 'only one'), out = wf(scene, 2, 'leaves out');
  const one = wf(scene, 3, 'one for'), both = wf(scene, 4, 'both ends'), twice = wf(scene, 4, 'twice');
  const ps = k === 0 ? range(3).map((j) => ease(f, wf(scene, 0, 'flat') - 20 + j * 7, 12)) : k === 1 || k === 3 ? [1, 1, 1] : [0, 0, 0];
  const xAt = one + 2;
  const marks = range(6).map((i) => ease(f, xAt + i * 5, 6));
  const inward = (i: number, t: number): Pt => [P[i][0] + (P[6][0] - P[i][0]) * t, P[i][1] + (P[6][1] - P[i][1]) * t];
  const X: React.FC<{ at: Pt; o: number }> = ({ at: [x, y], o }) => (o < 0.01 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={30} fill="#fff" stroke={INK} strokeWidth={5} />
      <path d={`M ${x - 13} ${y - 13} L ${x + 13} ${y + 13} M ${x + 13} ${y - 13} L ${x - 13} ${y + 13}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
    </g>
  ));
  return (
    <AbsoluteFill>
      <Fig
        dots={(i) => {
          if (k === 2) return i === 6 ? { color: f >= out ? '#c9ced9' : GRN, ring: f >= out ? RED : undefined } : { glow: pulse(f, wf(scene, 2, 'six outer') + i * 4, 50) };
          return redIf(6, ps)(i);
        }}
        under={
          <>
            <Lines ps={ps} />
            {k === 2 && <Tri q={[P[0], P[2], P[4]]} p={1} color={VIO} />}
          </>
        }
        over={
          <>
            {k === 1 && <X at={inward(1, 0.5)} o={ease(f, only1, 8)} />}
            {k === 3 && range(6).map((i) => <X key={i} at={inward(i, 0.42)} o={marks[i]} />)}
            {k === 3 && [0, 3].map((i) => <Ring key={i} at={P[i]} o={ease(f, both - 8, 8)} />)}
          </>
        }
      />
      <Say y={125} size={60} weight={900} color={RED}>Watch out for these!</Say>
      <Choices y={225} hl={(i) => (i === idx ? { color: RED, o: 1 } : null)} />
      <Card y={345} h={340} start={c0} color={RED} />
      <Say x={PX + 40} y={362} start={c0} size={50} color={MUT}>What went wrong?</Say>

      {k === 0 && <Eq x={PX + 40} y={422} size={80} last={RED} parts={[['35', wf(scene, 0, 'thirty-five')]]} />}
      {k === 0 && <Say x={PX + 40} y={520} start={wf(scene, 0, 'forgets')} size={56}>3 flat groups</Say>}
      {k === 0 && <Say x={PX + 40} y={592} start={wf(scene, 0, 'forgets')} size={56}>are still counted</Say>}

      {k === 1 && <Eq x={PX + 40} y={422} size={80} parts={[['34', wf(scene, 1, 'thirty-four')], ['=', only1 - 14], ['35 - 1', only1]]} />}
      {k === 1 && <Say x={PX + 40} y={520} start={only1} size={56}>only 1 line crossed out</Say>}
      {k === 1 && <Say x={PX + 40} y={592} start={only1} size={56} color={RED}>but there are 3 lines</Say>}

      {k === 2 && <Eq x={PX + 40} y={422} size={80} parts={[['20', wf(scene, 2, 'twenty')]]} />}
      {k === 2 && <Say x={PX + 40} y={520} start={wf(scene, 2, 'only')} size={56}>only the 6 outer corners</Say>}
      {k === 2 && <Say x={PX + 40} y={592} start={wf(scene, 2, 'outer')} size={56} color={RED}>the center is left out</Say>}

      {k === 3 && <Eq x={PX + 40} y={422} size={80} parts={[['29', wf(scene, 3, 'twenty-nine')], ['=', wf(scene, 3, 'took')], ['35 - 6', wf(scene, 3, 'six flat')]]} />}
      {k === 3 && <Say x={PX + 40} y={520} start={one} size={56}>1 for each corner</Say>}
      {k === 3 && <Say x={PX + 40} y={592} start={twice - 24} size={56} color={RED}>every line crossed out twice</Say>}

      <Say y={715} size={56} color={OK}>Right count: 35 − 3 = 32</Say>
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const OctQ: React.FC<{ y: number; start?: number }> = ({ y, start }) => (
  <Card y={y} start={start} size={54}>How many triangles have all 3 corners on these <b style={{ fontWeight: 900, color: VIO }}>9 dots</b>?</Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cor = wf(scene, 0, 'eight corners'), cen = wf(scene, 0, 'center'), nine = wf(scene, 0, 'nine dots');
  return (
    <AbsoluteFill>
      <Fig g={OCT} dots={(i) => (i === 8 ? { s: 1 + 0.4 * pulse(f, cen), glow: Math.max(pulse(f, cen), pulse(f, nine)) } : { glow: Math.max(pulse(f, cor + i * 4), pulse(f, nine)) })} />
      <Say y={135} size={84} weight={900} color={VIO}>Your turn!</Say>
      <Say y={280} start={cor} size={64}>8 corners</Say>
      <Say y={365} start={cen} size={64}>+ the center</Say>
      <Say y={450} start={nine} size={64} color={GRN} weight={900}>= 9 dots</Say>
      <OctQ y={580} start={L(scene, 1)} />
    </AbsoluteFill>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Fig g={OCT} />
    <Say y={135} size={56} weight={800}>8 corners + the center</Say>
    <OctQ y={230} />
    <Pause scene={scene} y={640} />
  </AbsoluteFill>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const four = wf(scene, 2, 'four opposite');
  const ps = range(4).map((k) => ease(f, four + k * 11, 12));
  const r = L(scene, 4);
  return (
    <AbsoluteFill>
      <Confetti x={1440} y={740} start={r} seed={11} />
      <Fig g={OCT} dots={(i) => ({ ...redIf(8, ps)(i), glow: pulse(f, wf(scene, 2, 'eight corners') + i * 3) })} under={<Lines Q={O} n={8} ps={ps} />} />
      <Say y={118} size={48} color={MUT}>every group of 3 dots</Say>
      <Eq y={172} size={64} parts={[[`9 ${on(f >= wf(scene, 0, 'eight'), '\\times 8')} ${on(f >= wf(scene, 0, 'seven'), '\\times 7')}`, wf(scene, 0, 'nine')], ['=', wf(scene, 0, 'is')], ['504', wf(scene, 0, 'five hundred')]]} />
      <Eq y={268} size={56} parts={[[String.raw`\dfrac{504}{6}`, wf(scene, 1, 'over')], ['=', wf(scene, 1, "that's")], ['84', wf(scene, 1, 'eighty-four')]]} last={VIO} />
      <Say x={PX + 290} y={306} start={wf(scene, 1, 'groups')} size={52}>groups</Say>
      <Tag y={426} start={wf(scene, 2, 'each flat')} color={RED} size={52}>4 flat groups</Tag>
      <Say x={PX + 400} y={432} start={wf(scene, 2, 'no other')} size={52}>and no others</Say>
      <Eq x={PX + PW / 2} y={520} center size={80} last={OK} parts={[['84', L(scene, 3)], ['-', wf(scene, 3, 'minus')], ['4', wf(scene, 3, 'four')], ['=', wf(scene, 3, 'leaves')], ['80', r]]} />
      <Say y={690} end={L(scene, 3)} size={56} color={VIO}>Plan: all groups − flat groups</Say>
      <Reveal y={660} start={r}>80 triangles</Reveal>
      <Chime at={lineEnd(scene, 4)} />
    </AbsoluteFill>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sub = wf(scene, 0, 'subtract'), l1 = L(scene, 1), grab = L(scene, 2);
  const coins = wf(scene, 2, 'seven coins'), build = wf(scene, 2, 'build'), find = wf(scene, 2, 'three flat');
  const ps = range(3).map((k) => (f < grab ? win(f, sub + 10 + k * 8, grab - 10) : ease(f, find + k * 9, 10)));
  const lit = f >= l1 && f < grab;
  return (
    <AbsoluteFill>
      <Fig
        showDots={f < grab}
        o={1 - 0.65 * ease(f, grab, 10)}
        dots={(i) => ({ ...redIf(6, ps)(i), ring: lit && i === 6 ? AMB : undefined, glow: i === 6 ? pulse(f, wf(scene, 1, 'center'), 60) : pulse(f, wf(scene, 0, 'every') + i * 5) })}
        under={<Lines ps={ps} />}
      />
      <Stage>
        {f >= coins - 8 && P.map((q, i) => {
          const m = ease(f, build - 4 + i * 4, 16);
          const x = PX + 60 + i * 126 + (q[0] - PX - 60 - i * 126) * m, y = 730 + (q[1] - 730) * m;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${pop(f, coins - 8 + i * 3)})`}>
              <circle r={42} fill="#f7c948" stroke="#c98a0b" strokeWidth={6} />
              <circle r={28} fill="none" stroke="#c98a0b" strokeWidth={4} />
            </g>
          );
        })}
      </Stage>
      <Card y={135} color={VIO} size={56}>
        <div style={{ fontWeight: 900, color: VIO }}>The big idea</div>
        <div style={{ opacity: ease(f, wf(scene, 0, 'count every'), 10), marginTop: 8 }}>count every group of 3 dots</div>
        <div style={{ opacity: ease(f, sub, 10), color: RED, marginTop: 8 }}>− groups on one straight line</div>
      </Card>
      <Card y={435} start={l1} color={GRN} size={56}>
        Center dot? Check the lines that run through it.
      </Card>
      <SignOff start={wf(scene, 2, 'have fun')} text="Have fun!" />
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
  const Q = pts({ cx: 330, cy: 300, R: 290, n: 6, rot: 0 });
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Connect', 'Any Three?']}>
      <svg viewBox="0 0 660 600" style={{ width: '100%', height: '100%' }}>
        <path d={`M ${Q.slice(0, 6).map((q) => q.join(' ')).join(' L ')} Z`} fill="none" stroke={VIO} strokeWidth={10} strokeLinejoin="round" />
        <path d={`M ${[Q[1], Q[2], Q[6]].map((q) => q.join(' ')).join(' L ')} Z`} fill={AMB} fillOpacity={0.28} stroke={AMB} strokeWidth={10} strokeLinejoin="round" />
        {Q.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={30} fill={GRN} />)}
      </svg>
    </ThumbFrame>
  );
};
