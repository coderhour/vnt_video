import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-four-numbers-six-primes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- the "link square": four numbers at the corners, six links, a prime on every link ----------
const PA: Pt = [300, 230];
const PB: Pt = [820, 230];
const PCc: Pt = [820, 690];
const PD: Pt = [300, 690];
const CORNERS = [PA, PB, PCc, PD];
// links: 0 top AB, 1 right BC, 2 bottom CD, 3 left DA, 4 diagonal AC, 5 diagonal BD
const ENDS: [Pt, Pt][] = [[PA, PB], [PB, PCc], [PCc, PD], [PD, PA], [PA, PCc], [PB, PD]];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const SLOT: Pt[] = [lerp(PA, PB, 0.5), lerp(PB, PCc, 0.5), lerp(PCc, PD, 0.5), lerp(PD, PA, 0.5), lerp(PA, PCc, 0.3), lerp(PB, PD, 0.3)];
// which links meet at each number
const BOXLINKS = [[0, 3, 4], [0, 1, 5], [1, 2, 4], [2, 3, 5]];
const PRIMES = [2, 3, 5, 7, 11, 13];
const GREY = '#6b7385';
const DARK = '#505870';
const win = (f: number, a: number, b: number, d = 8) => ease(f, a, d) * (1 - ease(f, b - d, d));
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const V13 = cl('#7b61ff', '13');
const G11 = cl('#0cc281', '11');
const chipColor = (l: string) => (l === '13' ? C.violet : l === '11' ? C.primary : l === 't' || l === 'p' ? C.amber : DARK);

export const Chip: React.FC<{ p: Pt; label: string; o?: number; s?: number; ring?: string; ringO?: number; lift?: number }> = ({ p, label, o = 1, s = 1, ring, ringO = 1, lift = 0 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1] - lift}) scale(${s})`} opacity={o}>
      {ring && ringO > 0 && <circle r={50} fill="none" stroke={ring} strokeWidth={9} opacity={ringO} />}
      <circle r={42} fill={chipColor(label)} />
      <text fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={50} textAnchor="middle" dominantBaseline="central">{label}</text>
    </g>
  );

type Glow = { c: string; o: number } | null;
type FigProps = {
  o?: number; k?: number; dx?: number; dy?: number;
  ghost?: number; draw?: number[]; hl?: number[]; hlCol?: string | string[];
  boxO?: number[]; txt?: (string | null)[]; txtCol?: string[]; glow?: Glow[]; slots?: number;
  children?: React.ReactNode;
};
const six = (v: number) => [v, v, v, v, v, v];
const four = (v: number) => [v, v, v, v];

/** Four number boxes + six links. Children are drawn in the figure's own coordinates (on top). */
export const Fig: React.FC<FigProps> = ({ o = 1, k = 1, dx = 0, dy = 0, ghost = 0, draw = six(1), hl = six(0), hlCol = C.primary, boxO = four(1), txt = ['?', '?', '?', '?'], txtCol, glow = [null, null, null, null], slots = 0, children }) => {
  const col = (i: number) => (Array.isArray(hlCol) ? hlCol[i] : hlCol);
  const link = (i: number, halo = false) => {
    const [a, b] = ENDS[i];
    const e = lerp(a, b, Math.max(0, Math.min(1, draw[i])));
    return (
      <g key={i}>
        {halo && draw[i] > 0 && <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={C.bg} strokeWidth={30} />}
        {ghost > 0 && <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GREY} strokeWidth={8} strokeLinecap="round" opacity={0.16 * ghost} />}
        {draw[i] > 0 && <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={GREY} strokeWidth={8} strokeLinecap="round" />}
        {hl[i] > 0 && <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={col(i)} strokeWidth={16} strokeLinecap="round" opacity={hl[i]} />}
      </g>
    );
  };
  return (
    <g opacity={o} transform={`translate(${dx} ${dy}) translate(560 460) scale(${k}) translate(-560 -460)`}>
      {[0, 1, 2, 3, 4].map((i) => link(i))}
      {link(5, true)}
      {slots > 0 && SLOT.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={42} fill={C.bg} stroke={C.muted} strokeWidth={5} strokeDasharray="10 9" opacity={slots} />)}
      {CORNERS.map((p, i) => {
        const g = glow[i];
        const t = txt[i];
        return (
          <g key={i} opacity={boxO[i]} transform={`translate(${p[0]} ${p[1]})`}>
            {g && g.o > 0 && <rect x={-100} y={-54} width={200} height={108} rx={30} fill={g.c} opacity={0.22 * g.o} />}
            <rect x={-90} y={-42} width={180} height={84} rx={22} fill={C.card} stroke={g && g.o > 0 ? g.c : C.line} strokeWidth={g && g.o > 0 ? 3 + 5 * g.o : 4} />
            <text fill={txtCol?.[i] ?? (t === '?' ? C.muted : C.ink)} fontFamily={NUNITO} fontWeight={900} fontSize={t === '?' ? 56 : 54} textAnchor="middle" dominantBaseline="central">{t}</text>
          </g>
        );
      })}
      {children}
    </g>
  );
};

/** Position along keyframes [frame, point], eased between neighbours. */
const mv = (f: number, keys: [number, Pt][]): Pt => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, p0] = keys[i];
    const [t1, p1] = keys[i + 1];
    if (f < t1) return lerp(p0, p1, ease(f, t0, Math.max(1, t1 - t0)));
  }
  return keys[keys.length - 1][1];
};
const TRAY = (i: number, y = 270): Pt => [1060 + 104 * i, y];

const Tx: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; style?: React.CSSProperties }> = ({ x, y, start, tex, size = 52, color, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const CH = ['718', '722', '782', '794', '828'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; gap?: number }> = ({ x, y, start, gap = 14 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '12px 20px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 30, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; start?: number; style?: React.CSSProperties }> = ({ x, y, w, children, start = 0, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '34px 44px', fontSize: 44, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start), ...style }}>
      {children}
    </div>
  );
};

const XMarkAt: React.FC<{ p: Pt; o: number }> = ({ p, o }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={C.red} strokeWidth={14} strokeLinecap="round">
      <line x1={p[0] - 28} y1={p[1] - 28} x2={p[0] + 28} y2={p[1] + 28} />
      <line x1={p[0] + 28} y1={p[1] - 28} x2={p[0] - 28} y2={p[1] + 28} />
    </g>
  );

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [at(scene, 0, 0.1), at(scene, 0, 0.25), at(scene, 0, 0.4)];
  const d = (i: number) => ease(f, t[i < 2 ? 0 : i < 4 ? 1 : 2], 16);
  const draw = [d(0), d(2), d(1), d(3), d(4), d(5)];
  const wob = 1 + 0.04 * Math.sin(f * 0.25);
  return (
    <>
      <Text x={1000} y={200} w={860} size={64} weight={900} style={fadeUp(f, 4)}>Smallest sum of the four?</Text>
      <Stage>
        <Fig ghost={1} draw={draw} />
      </Stage>
      <Pill x={1000} y={380} color={C.violet} style={{ fontSize: 56, ...fadeUp(f, at(scene, 0, 0.68)), transform: `scale(${wob})`, transformOrigin: 'left center' }}>under 100?</Pill>
      <Pill x={1000} y={520} color={C.amber} style={{ fontSize: 56, ...fadeUp(f, at(scene, 0, 0.84)), transform: `scale(${2 - wob})`, transformOrigin: 'left center' }}>over 500?</Pill>
    </>
  );
};

const PROMPT_X = 1000;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hl = six(pulse(f, at(scene, 2, 0.35), at(scene, 2, 0.8)));
  const w3 = pulse(f, at(scene, 3, 0.4), at(scene, 3, 0.85));
  return (
    <>
      <Card x={PROMPT_X} y={130} w={860}>
        Four different positive integers: <Mark on={at(scene, 2, 0.4)}>every two of them share a factor greater than 1</Mark>, but{' '}
        <Mark on={at(scene, 3, 0.45)}>no three of them do</Mark>. What is the <Mark on={at(scene, 4, 0.45)}>smallest possible sum</Mark> of the four integers?
      </Card>
      <ChoiceRow x={PROMPT_X} y={620} start={(i) => (i < 3 ? at(scene, 5, 0.35 + i * 0.22) : at(scene, 6, 0.45 + (i - 3) * 0.3))} />
      <Stage>
        <Fig draw={six(ease(f, 4, 26))} hl={hl} hlCol={C.primary}
          glow={[0, 1, 2, 3].map(() => (w3 > 0 ? { c: C.red, o: w3 } : null))} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq = win(f, 0, at(scene, 1, 0) + 8);
  const tri = ease(f, at(scene, 1, 0.02), 12);
  const pills = 1 - ease(f, at(scene, 1, 0) - 6, 8);
  // triangle of 6, 10, 15 (own coordinates)
  const T6: Pt = [560, 250];
  const T10: Pt = [820, 640];
  const T15: Pt = [300, 640];
  const TQ: Pt = [1230, 250];
  const box = (p: Pt, label: string, o: number, col?: string) => (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <rect x={-90} y={-42} width={180} height={84} rx={22} fill={C.card} stroke={col ?? C.line} strokeWidth={col ? 7 : 4} />
      <text fill={col ?? C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={label === '?' ? 56 : 54} textAnchor="middle" dominantBaseline="central">{label}</text>
    </g>
  );
  const seg = (a: Pt, b: Pt, o: number, dash?: string) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GREY} strokeWidth={8} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
  const qo = ease(f, at(scene, 1, 0.5), 12);
  const used = ease(f, at(scene, 1, 0.78), 10);
  const over = ease(f, at(scene, 2, 0.1), 10);
  return (
    <>
      <Stage>
        <Fig o={sq} hl={six(0)} />
        <g opacity={tri}>
          {seg(T6, T10, 1)}{seg(T6, T15, 1)}{seg(T10, T15, 1)}
          {seg(T6, TQ, qo, '4 14')}
          <Chip p={lerp(T6, T10, 0.5)} label="2" />
          <Chip p={lerp(T6, T15, 0.5)} label="3" />
          <Chip p={lerp(T10, T15, 0.5)} label="5" />
          {box(T6, '6', 1)}{box(T10, '10', 1)}{box(T15, '15', 1)}
          {box(TQ, '?', qo, C.red)}
          <XMarkAt p={[1000, 250]} o={used} />
        </g>
      </Stage>
      <Pill x={1000} y={190} color={C.primary} style={{ ...fadeUp(f, at(scene, 0, 0.2)), opacity: ease(f, at(scene, 0, 0.2)) * pills }}>every pair: a common prime</Pill>
      <Pill x={1000} y={300} color={C.red} style={{ ...fadeUp(f, at(scene, 0, 0.6)), opacity: ease(f, at(scene, 0, 0.6)) * pills }}>no prime in 3 numbers</Pill>
      <Text x={1000} y={340} w={880} size={46} weight={800} color={C.red} style={fadeUp(f, at(scene, 1, 0.78))}>
        2 and 3 are already used twice
      </Text>
      <Pill x={1000} y={520} color={C.amber} style={{ ...fadeUp(f, at(scene, 2, 0.1)) }}>every choice is over 500</Pill>
      <ChoiceRow x={1000} y={640} start={(i) => at(scene, 2, 0.25 + i * 0.1)} />
      <div style={{ position: 'absolute', left: 1000, top: 600, display: 'flex', gap: 14, opacity: over }}>
        {CH.map((c, i) => (
          <div key={c} style={{ width: 160, textAlign: 'center', fontSize: 40, fontWeight: 900, color: C.green, opacity: ease(f, at(scene, 2, 0.5 + i * 0.07), 8) }}>✓</div>
        ))}
      </div>
    </>
  );
};

const makePause = (prompt: string, odd: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={1400} y={110} w={800} size={50} weight={900} align="center" color={C.violet} style={fadeUp(f, 0)}>{prompt}</Text>
      <Stage>
        <Fig />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1400} y={480} tick={TICK} />
      {!odd && <ChoiceRow x={1000} y={750} start={() => 0} />}
    </>
  );
};

const Links1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const boxO = [0, 1, 2, 3].map((i) => ease(f, at(scene, 0, 0.04 + 0.07 * i), 10));
  const draw = [0, 1, 2, 3, 4, 5].map((i) => ease(f, at(scene, 0, 0.4 + 0.09 * i), 14));
  const sides = pulse(f, at(scene, 1, 0.3), at(scene, 1, 0.55));
  const diag = pulse(f, at(scene, 1, 0.55), at(scene, 1, 0.9));
  const hl = [sides, sides, sides, sides, diag, diag];
  const a2 = win(f, at(scene, 2, 0.4), at(scene, 3, 0));
  const a3 = win(f, at(scene, 3, 0.45), at(scene, 4, 0));
  const glow: Glow[] = [0, 1, 2, 3].map((i) => {
    const g2 = i < 3 ? a2 : 0;
    const g = Math.max(g2 * ease(f, at(scene, 2, 0.6), 8), a3 * ease(f, at(scene, 3, 0.7), 8));
    return g > 0 ? { c: C.red, o: g } : null;
  });
  const slots = ease(f, at(scene, 4, 0.1), 12);
  const aLinks = pulse(f, at(scene, 4, 0.5), at(scene, 4, 0.95));
  const hl4 = [aLinks, 0, 0, aLinks, aLinks, 0];
  const gone = 1 - ease(f, at(scene, 5, 0), 8);
  const trayO = (i: number) => ease(f, at(scene, 5, 0.12 + i * 0.065), 8);
  return (
    <>
      <Stage>
        <Fig boxO={boxO} draw={draw} hl={[0, 1, 2, 3, 4, 5].map((i) => Math.max(hl[i], hl4[i]))} hlCol={sides > 0 || hl4[0] > 0 ? C.primary : C.violet}
          glow={glow} slots={slots}>
          <Chip p={SLOT[0]} label="p" o={a2 + a3} />
          <Chip p={SLOT[1]} label="p" o={a2} />
          <Chip p={SLOT[2]} label="p" o={a3} />
        </Fig>
        {PRIMES.map((p, i) => <Chip key={p} p={TRAY(i)} label={String(p)} o={trayO(i)} s={0.6 + 0.4 * trayO(i)} />)}
      </Stage>
      <Text x={1000} y={190} w={880} size={50} weight={800} style={{ ...fadeUp(f, at(scene, 1, 0.25)), opacity: ease(f, at(scene, 1, 0.25)) * gone }}>
        4 sides + 2 diagonals = <span style={{ color: C.primary }}>6 links</span>
      </Text>
      <Pill x={1000} y={400} color={C.red} style={{ opacity: a2 * ease(f, at(scene, 2, 0.6), 8) }}>p is in 3 numbers!</Pill>
      <Pill x={1000} y={400} color={C.red} style={{ opacity: a3 * ease(f, at(scene, 3, 0.7), 8) }}>p is in all 4 numbers!</Pill>
      <Text x={1000} y={400} w={880} size={46} weight={800} color={C.violet} style={{ ...fadeUp(f, at(scene, 4, 0.5)), opacity: ease(f, at(scene, 4, 0.5)) * gone }}>
        number = primes on its 3 links
      </Text>
      <Text x={1000} y={400} w={880} size={46} weight={800} color={C.violet} style={{ ...fadeUp(f, at(scene, 4, 0.3)), display: 'none' }}>{''}</Text>
      <Text x={1000} y={470} w={880} size={46} weight={800} color={C.primary} style={{ ...fadeUp(f, at(scene, 4, 0.12)), opacity: ease(f, at(scene, 4, 0.12)) * gone }}>
        6 links, 6 different primes
      </Text>
      <Text x={1000} y={400} w={880} size={46} weight={800} color={C.muted} style={fadeUp(f, at(scene, 5, 0.7))}>
        bigger primes or extra factors
      </Text>
      <Text x={1000} y={460} w={880} size={46} weight={800} color={C.red} style={fadeUp(f, at(scene, 5, 0.75))}>
        → bigger numbers
      </Text>
    </>
  );
};

const NUMS = ['110', '182', '231', '195'];
const NUMTEX = ['2\\cdot5\\cdot11=110', '2\\cdot7\\cdot13=182', '7\\cdot3\\cdot11=231', '3\\cdot5\\cdot13=195'];
const NUMCOL = [C.primary, C.violet, C.blue, C.amber];

const Arrange: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0.5);
  const l1 = at(scene, 1, 0.2);
  const back = at(scene, 2, 0.65);
  const l3 = at(scene, 3, 0.15);
  const p11 = mv(f, [[0, TRAY(4)], [l1, TRAY(4)], [l1 + 22, SLOT[0]], [back, SLOT[0]], [back + 20, TRAY(4)], [l3, TRAY(4)], [l3 + 24, SLOT[4]]]);
  const p13 = mv(f, [[0, TRAY(5)], [l1, TRAY(5)], [l1 + 22, SLOT[1]], [back, SLOT[1]], [back + 20, TRAY(5)], [l3, TRAY(5)], [l3 + 24, SLOT[5]]]);
  const t4 = [at(scene, 4, 0.12), at(scene, 4, 0.2), at(scene, 4, 0.36), at(scene, 4, 0.44)];
  const dest: [number, number][] = [[0, t4[0]], [2, t4[1]], [3, t4[2]], [1, t4[3]]]; // primes 2,3,5,7 -> top, bottom, left, right
  const small = [0, 1, 2, 3].map((i) => mv(f, [[0, TRAY(i)], [dest[i][1], TRAY(i)], [dest[i][1] + 22, SLOT[dest[i][0]]]]));
  const b143 = win(f, at(scene, 1, 0.55), back);
  const txt: (string | null)[] = ['?', '?', '?', '?'];
  const boxT = [at(scene, 5, 0.7), at(scene, 6, 0.7), at(scene, 7, 0.7), at(scene, 8, 0.7)];
  NUMS.forEach((n, i) => { if (f >= boxT[i]) txt[i] = n; });
  if (b143 > 0.5) txt[1] = '143';
  const glow: Glow[] = [null, b143 > 0 ? { c: C.red, o: b143 } : null, null, null];
  const hlA = [0, 1, 2, 3].map((i) => pulse(f, at(scene, 5 + i, 0.1), at(scene, 5 + i, 0.85)));
  const hl = [0, 1, 2, 3, 4, 5].map((l) => Math.max(0, ...[0, 1, 2, 3].map((b) => (BOXLINKS[b].includes(l) ? hlA[b] : 0))));
  const hlCol = [0, 1, 2, 3, 4, 5].map((l) => NUMCOL[[0, 1, 2, 3].reduce((m, b) => (BOXLINKS[b].includes(l) && hlA[b] > hlA[m] ? b : m), 0)]);
  const diagText = win(f, at(scene, 3, 0.5), at(scene, 5, 0));
  const l11 = 22 * ease(f, l0, 8) * (1 - ease(f, l1, 8));
  const ringO = (a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
  return (
    <>
      <Stage>
        <Fig slots={1} txt={txt} glow={glow} hl={hl} hlCol={hlCol} txtCol={[C.ink, b143 > 0.5 ? C.red : C.ink, C.ink, C.ink]}>
          <Chip p={p11} label="11" ring={C.primary} ringO={ringO(l0, l1) + ringO(back + 20, l3 + 10)} lift={l11} />
          <Chip p={p13} label="13" ring={C.violet} ringO={ringO(l0, l1) + ringO(back + 20, l3 + 10)} lift={l11} />
          {PRIMES.slice(0, 4).map((p, i) => <Chip key={p} p={small[i]} label={String(p)} />)}
        </Fig>
      </Stage>
      <Tx x={1000} y={370} start={at(scene, 1, 0.5)} tex={`${G11}\\times${V13}=143`} style={{ opacity: win(f, at(scene, 1, 0.5), at(scene, 3, 0), 10) }} />
      <Tx x={1000} y={450} start={at(scene, 2, 0.35)} tex={'\\ge 2\\times143=286'} color={C.red} style={{ opacity: win(f, at(scene, 2, 0.35), at(scene, 3, 0), 10) }} />
      <Text x={1000} y={400} w={880} size={46} weight={800} color={C.violet} style={{ opacity: diagText }}>the diagonals never meet at a number</Text>
      <Text x={1000} y={490} w={880} size={42} weight={800} color={C.muted} style={{ ...fadeUp(f, at(scene, 4, 0.7)), opacity: ease(f, at(scene, 4, 0.7)) * win(f, at(scene, 4, 0.7), at(scene, 5, 0), 8) }}>a guess: next, we check it</Text>
      {NUMS.map((n, i) => (
        <Tx key={n} x={1000} y={350 + i * 75} start={boxT[i] + 8} tex={NUMTEX[i]} color={NUMCOL[i]} />
      ))}
      <Tx x={1000} y={670} start={at(scene, 9, 0.5)} tex={'110+182+231+195=718'} size={52} />
      <Check x={1000} y={200} start={at(scene, 9, 0.15)}>Every two share a prime</Check>
      <Check x={1000} y={262} start={at(scene, 9, 0.3)}>No prime in three numbers</Check>
      <Pill x={1000} y={770} color={C.amber} style={fadeUp(f, at(scene, 10, 0.1))}>choice A?</Pill>
      <Text x={1330} y={775} w={560} size={42} weight={800} color={C.muted} style={fadeUp(f, at(scene, 10, 0.5))}>check every option</Text>
    </>
  );
};

const SOL2_SIDES = [2, 7, 3, 5];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bd = pulse(f, at(scene, 0, 0.1), at(scene, 0, 0.9));
  const bGlow = win(f, at(scene, 1, 0.1), at(scene, 2, 0));
  const aGlow = win(f, at(scene, 2, 0.1), at(scene, 3, 0));
  const glow: Glow[] = [aGlow > 0 ? { c: C.amber, o: aGlow } : null, bGlow > 0 ? { c: C.violet, o: bGlow } : null, aGlow > 0 ? { c: C.amber, o: aGlow } : null, bGlow > 0 ? { c: C.violet, o: bGlow } : null];
  // pairs of side links: 13's numbers (B: top+right, D: bottom+left), then t's numbers (A: top+left, C: right+bottom)
  const pB = pulse(f, at(scene, 1, 0.3), at(scene, 1, 0.55));
  const pD = pulse(f, at(scene, 1, 0.55), at(scene, 1, 0.85));
  const pA = pulse(f, at(scene, 2, 0.3), at(scene, 2, 0.55));
  const pC = pulse(f, at(scene, 2, 0.55), at(scene, 2, 0.85));
  const hl = [Math.max(pB, pA), Math.max(pB, pC), Math.max(pD, pC), Math.max(pD, pA), bd * 0, 0];
  const hlCol = [pA > pB ? C.amber : C.violet, pC > pB ? C.amber : C.violet, pC > pD ? C.amber : C.violet, pA > pD ? C.amber : C.violet, C.amber, C.violet];
  const sidesO = 1 - ease(f, at(scene, 7, 0.05), 10);
  const l7 = at(scene, 7, 0);
  let tl = 't';
  if (f >= at(scene, 5, 0.25)) tl = '11';
  if (f >= l7) tl = '7';
  if (f >= at(scene, 8, 0.05)) tl = '5';
  if (f >= at(scene, 9, 0.05)) tl = '3';
  if (f >= at(scene, 10, 0.05)) tl = '2';
  const tPulse = pulse(f, at(scene, 0, 0.3), at(scene, 0, 0.95));
  const defO = 1 - ease(f, at(scene, 6, 0), 10);
  const rowY = (a: number, b: number) => a + (b - a) * ease(f, at(scene, 6, 0), 14);
  const tipO = ease(f, at(scene, 12, 0.05), 12);
  const topO = 1 - tipO;
  const rows = [
    { l: '2\\cdot7+3\\cdot5', r: '=29' },
    { l: '2\\cdot5+3\\cdot7', r: '=31' },
    { l: '2\\cdot3+5\\cdot7', r: '=41' },
  ];
  return (
    <>
      <Stage>
        <Fig hl={hl} hlCol={hlCol} glow={glow}>
          {SOL2_SIDES.map((p, i) => <Chip key={i} p={SLOT[i]} label={String(p)} o={sidesO} />)}
          <Chip p={SLOT[4]} label={tl} ring={C.amber} ringO={tPulse} />
          <Chip p={SLOT[5]} label="13" ring={C.violet} ringO={bd} />
          {f < at(scene, 0, 0.25) && null}
        </Fig>
        <g opacity={ease(f, at(scene, 0, 0.35), 10) * (1 - ease(f, at(scene, 5, 0.2), 8))}>
          <text x={SLOT[4][0] + 60} y={SLOT[4][1] - 52} fill={C.amber} fontFamily={NUNITO} fontWeight={900} fontSize={54}>?</text>
        </g>
      </Stage>
      <div style={{ opacity: topO * defO }}>
        <Tx x={1000} y={160} start={at(scene, 3, 0.3)} tex={`\\text{sum}=${V13}\\times(\\text{pair-sum})`} size={52} />
        <Tx x={1000} y={230} start={at(scene, 3, 0.6)} tex={`\\phantom{\\text{sum}}+\\,${cl('#f59f0a', 't')}\\times(\\text{another pair-sum})`} size={52} />
      </div>
      <Card x={1000} y={560} w={860} start={at(scene, 12, 0.05)} style={{ opacity: tipO, padding: '22px 36px' }}>
        <div style={{ fontWeight: 900, color: C.violet, fontSize: 52 }}>hunch → proof</div>
        <div style={{ fontSize: 42, fontWeight: 700 }}>one case per partner of the biggest prime</div>
      </Card>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 1000, top: 330 + i * 72, display: 'flex', whiteSpace: 'nowrap', opacity: defO * ease(f, at(scene, 4, 0.25 + i * 0.22), 10) }}>
          <Tex tex={r.l} size={52} />
          <span style={{ opacity: ease(f, at(scene, 5, 0.3 + i * 0.1), 8) }}><Tex tex={r.r} size={52} /></span>
        </div>
      ))}
      <Tx x={1000} y={rowY(560, 150)} start={at(scene, 5, 0.75)} tex={`${cl('#f59f0a', 't=11')}\\quad 29,\\ 31,\\ 41`} size={52} />
      <Tx x={1000} y={215} start={at(scene, 6, 0.55)} tex={`${V13}\\times${cl('#7b61ff', '29')}+${G11}\\times31`} size={52} />
      <Tx x={1000} y={280} start={at(scene, 6, 0.8)} tex={`=377+341=718`} size={52} color={f >= at(scene, 11, 0.2) ? C.green : undefined} />
      <Tx x={1000} y={345} start={at(scene, 7, 0.25)} tex={`${cl('#f59f0a', 't=7')}\\;\\;2,3,5,11\\to37,\\ 43`} size={50} />
      <Tx x={1000} y={405} start={at(scene, 7, 0.65)} tex={`13\\times37+7\\times43=782`} size={50} />
      <div style={{ opacity: 1 - tipO }}>
        <Tx x={960} y={485} start={at(scene, 8, 0.4)} tex={`${cl('#f59f0a', 't=5')}\\;\\;2,3,7,11\\to43,\\ 47\\to794`} size={48} />
        <Tx x={960} y={550} start={at(scene, 9, 0.4)} tex={`${cl('#f59f0a', 't=3')}\\;\\;2,5,7,11\\to57,\\ 69\\to948`} size={48} />
        <Tx x={960} y={615} start={at(scene, 10, 0.4)} tex={`${cl('#f59f0a', 't=2')}\\;\\;3,5,7,11\\to68,\\ 76\\to1036`} size={48} />
      </div>
      <div style={{ opacity: 1 - tipO }}>
        <Answer x={1650} y={640} value="718" start={at(scene, 11, 0.9)} chime={CHIME} />
      </div>
      <Pill x={1000} y={760} color={C.green} style={{ fontSize: 40, ...fadeUp(f, at(scene, 11, 0.25)), opacity: ease(f, at(scene, 11, 0.25)) * (1 - tipO) }}>718 is the smallest: A</Pill>
    </>
  );
};

// ---------- common traps ----------
type Trap = { chips: number[]; nums: string[]; head: string; note: string; red?: boolean };
const TRAPS: Trap[] = [
  { chips: [2, 7, 3, 5, 13, 11], nums: ['130', '154', '273', '165'], head: 'B · 722', note: 'diagonals swapped' },
  { chips: [2, 11, 3, 5, 7, 13], nums: ['70', '286', '231', '195'], head: 'C · 782', note: '7 across from 13', red: true },
  { chips: [2, 11, 3, 7, 5, 13], nums: ['70', '286', '165', '273'], head: 'D · 794', note: '5 across from 13', red: true },
  { chips: [2, 7, 5, 3, 11, 13], nums: ['66', '182', '385', '195'], head: 'E · 828', note: '2 across from 5' },
];
const TRAP_EQ: string[][] = [
  [`13\\times31+11\\times29`, `=403+319=722`],
  [`70+286+231+195=782`],
  [`70+286+165+273=794`],
  [`13\\times29+11\\times41`, `=377+451=828`],
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [at(scene, 0, 0), at(scene, 2, 0), at(scene, 4, 0), at(scene, 5, 0)];
  const ends = [starts[1], starts[2], starts[3], scene.frames + 30];
  const eqAt = [at(scene, 1, 0.35), at(scene, 3, 0.45), at(scene, 4, 0.55), at(scene, 6, 0.3)];
  return (
    <>
      {TRAPS.map((t, k) => {
        const o = win(f, starts[k], ends[k]);
        if (o <= 0.001) return null;
        const red286 = t.red === true;
        return (
          <div key={k} style={{ opacity: o }}>
            <Stage>
              <Fig glow={[null, red286 ? { c: C.red, o: ease(f, eqAt[k] - 10, 8) } : null, null, null]} txt={t.nums} txtCol={[C.ink, red286 ? C.red : C.ink, C.ink, C.ink]}>
                {t.chips.map((p, i) => <Chip key={i} p={SLOT[i]} label={String(p)} />)}
              </Fig>
            </Stage>
            <Pill x={1000} y={170} color={C.red} style={{ fontSize: 56 }}>{t.head}</Pill>
            <Text x={1000} y={270} w={880} size={50} weight={800} color={C.red}>{t.note}</Text>
            {red286 && <Tx x={1000} y={360} start={eqAt[k] - 12} tex={`2\\cdot11\\cdot13=286`} color={C.red} size={54} />}
            {TRAP_EQ[k].map((q, j) => <Tx key={j} x={1000} y={(red286 ? 450 : 370) + j * 70} start={eqAt[k] + j * 12} tex={q} size={52} />)}
          </div>
        );
      })}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={1000} y={150} w={860}>
        Four different positive <Mark on={at(scene, 0, 0.45)}>odd</Mark> integers: every two share a factor greater than 1, but no three do. What is the smallest possible sum?
      </Card>
      <Stage>
        <Fig ghost={0} draw={six(ease(f, 2, 20))} />
      </Stage>
    </>
  );
};

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tray = (i: number): Pt => [1030 + 100 * i, 250];
  const t1 = at(scene, 1, 0.2);
  // top 3, right 11, bottom 5, left 7, AC 13, BD 17
  const dest: [number, Pt][] = [[3, SLOT[0]], [5, SLOT[2]], [7, SLOT[3]], [11, SLOT[1]], [13, SLOT[4]], [17, SLOT[5]]];
  const rows = ['3\\cdot11+5\\cdot7=68', '3\\cdot7+5\\cdot11=76', '3\\cdot5+7\\cdot11=92'];
  return (
    <>
      <Stage>
        <Fig slots={ease(f, at(scene, 0, 0.5), 10)}>
          {dest.map(([p, to], i) => <Chip key={p} p={mv(f, [[0, tray(i + 1)], [t1 + i * 8, tray(i + 1)], [t1 + i * 8 + 24, to]])} label={String(p)} o={ease(f, at(scene, 0, 0.3 + 0.1 * i), 8)} ring={p === 17 ? C.primary : undefined} ringO={0} />)}
        </Fig>
        <Chip p={tray(0)} label="2" o={ease(f, at(scene, 0, 0.12), 8) * 0.9} />
        <XMarkAt p={tray(0)} o={ease(f, at(scene, 0, 0.2), 8)} />
      </Stage>
      {rows.map((r, i) => <Tx key={r} x={1000} y={340 + i * 72} start={at(scene, 2, 0.15 + i * 0.28)} tex={r} size={52} />)}
      <Tx x={1000} y={575} start={at(scene, 3, 0.2)} tex={`17\\times68+13\\times76`} size={52} />
      <Tx x={1000} y={645} start={at(scene, 3, 0.5)} tex={`=1156+988=2144`} size={52} />
      <Sequence from={at(scene, 3, 0.97)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <div style={{ position: 'absolute', left: 1570, top: 340, background: C.green, color: '#fff', borderRadius: 60, padding: '14px 44px', fontSize: 110, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', transform: `scale(${pop(f, at(scene, 3, 0.97))})`, transformOrigin: 'left center' }}>2144</div>
      <Confetti x={1730} y={410} start={at(scene, 3, 0.98)} seed={5} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chipO = (i: number) => ease(f, at(scene, 0, 0.35 + i * 0.09), 8);
  const so = ease(f, at(scene, 2, 0.1), 14);
  const keep = ease(f, at(scene, 1, 0.45), 10);
  const pr = [2, 7, 3, 5, 11, 13];
  return (
    <>
      <div style={{ opacity: 1 - so }}>
        <Stage>
          <Fig>
            {pr.map((p, i) => <Chip key={i} p={SLOT[i]} label={String(p)} o={chipO(i)} ring={p >= 11 ? chipColor(String(p)) : undefined} ringO={ease(f, at(scene, 1, 0.1), 8) * (p >= 11 ? 1 : 0)} />)}
            <g opacity={keep}>
              <line x1={SLOT[4][0] + 6} y1={296} x2={SLOT[5][0] - 6} y2={296} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
              <path d={`M${SLOT[4][0] - 12} 296 l30 -20 v40 z M${SLOT[5][0] + 12} 296 l-30 -20 v40 z`} fill={C.red} />
            </g>
          </Fig>
        </Stage>
        <Text x={1000} y={250} w={880} size={56} weight={900} color={C.primary} style={fadeUp(f, at(scene, 0, 0.3))}>6 pairs → 6 primes</Text>
        <Text x={1000} y={380} w={880} size={56} weight={900} color={C.red} style={fadeUp(f, at(scene, 1, 0.4))}>keep 13 and 11 apart</Text>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('Smallest possible sum?', false),
  'sol1-links': Links1,
  'sol1-arrange': Arrange,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause('All odd: smallest sum?', true),
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the empty link square with the six primes floating below it; no arrangement, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Smallest', 'Sum?']}>
    <svg viewBox="150 130 820 720" style={{ width: '100%', height: '100%' }}>
      <Fig />
      {PRIMES.map((p, i) => <Chip key={p} p={[560 + (i - 2.5) * 105, 805]} label={String(p)} s={1.05} />)}
    </svg>
  </ThumbFrame>
);

export type { Scene };
