import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { type ChipT, type D, type Seg, Ceils, Chips, Dots, GREYBLUE, Grid, Mountain, ORG, PUR, Tri, X0, col, cx, cy } from './chart';
import { Badge, Card, ChoiceChip, ChoiceRow, Chime, ERR, Eq, GRN as GREEN, MarkIcon, OK, SLUG, Say, Strike, TICK, Tag, range } from './parts';
import { SPEECH } from './speech';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const G = OK; // chart green

/** Frame (relative to the scene) where `phrase` starts (w = 0) or ends (w = 1) in line i, from its share of the line's
 * characters, mapped onto the speech-only time of the WAV (pauses removed). */
const wt = (s: Scene, i: number, phrase: string, w = 0) => {
  const t = s.lines[i].text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const k = t.indexOf(phrase);
  if (k < 0) throw new Error(`wt: "${phrase}" not in line ${i} of ${s.id}`);
  const segs: number[][] = SPEECH[s.id]?.[i] ?? [[0, s.lines[i].frames]];
  const total = segs.reduce((a, g) => a + (g[1] - g[0]), 0);
  let target = Math.min(0.985, Math.max(0, (k + w * phrase.length) / t.length)) * total;
  for (const g of segs) {
    const len = g[1] - g[0];
    if (target <= len) return s.lines[i].from + Math.round(g[0] + target);
    target -= len;
  }
  return s.lines[i].from + s.lines[i].frames - 4;
};

const CH = ['35', '41', '45', '50', '81'];
const TRAP = '#ef4343';

// ---------- hook figure (intro, shrunk in the question scene) ----------
const Hook: React.FC<{ t: number[]; scale?: number; ty?: number }> = ({ t, scale = 1, ty = 0 }) => {
  const f = useCurrentFrame();
  const bases = range(9).map((i) => i + 1);
  const U = 18;
  let xx = 70;
  const slots = bases.map((b) => { const x0 = xx; xx += b * U + 14; return x0 + (b * U) / 2; });
  const p = (k: number) => ease(f, t[k], 10);
  return (
    <div style={{ position: 'absolute', inset: 0, transform: `translateY(${ty}px) scale(${scale})`, transformOrigin: '960px 560px' }}>
      <Tag x={960} y={170} start={t[0]} color={PUR} center size={48}>perimeter &lt; 20</Tag>
      <Say x={70} y={290} start={t[1]} size={52}>equal sides 5</Say>
      {bases.map((b, i) => <Tri key={b} a={5} b={b} x={slots[i]} y={510} u={U} s={t[1] + 2 + i * 3} labels={false} lw={5} />)}
      <div style={{ position: 'absolute', left: 80, top: 540, opacity: p(2), transform: `scale(${0.8 + 0.2 * p(2)})`, transformOrigin: 'left top', background: G, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 60, fontWeight: 900 }}>9</div>
      <Say x={1160} y={290} start={t[3]} size={52}>equal sides 9</Say>
      <Tri a={9} b={1} x={1330} y={545} u={20} s={t[3] + 2} labels={false} lw={6} />
      <Say x={1330} y={565} start={t[3] + 6} size={48} center>9, 9, 1</Say>
      <div style={{ position: 'absolute', left: 1500, top: 380, opacity: p(4), transform: `scale(${0.8 + 0.2 * p(4)})`, transformOrigin: 'left top', background: G, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 60, fontWeight: 900 }}>1</div>
      <Say x={1500} y={460} start={t[4] + 6} size={56} color={ERR}>just ONE?</Say>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const T = (p: string, w = 0) => wt(scene, 0, p, w);
  return (
    <Bg>
      <Hook t={[-1, T('legs of five'), T('make nine'), T('Legs of nine'), T('ONE')]} />
    </Bg>
  );
};

// ---------- question ----------
const QText: React.FC<{ m: (number | undefined)[] }> = ({ m }) => {
  const M = ({ on, children }: { on?: number; children: React.ReactNode }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <>
      How many <M on={m[0]}>isosceles</M> triangles have <M on={m[1]}>whole-number side lengths</M> and a <M on={m[2]}>perimeter less than 20</M>? <M on={m[3]}>An equilateral triangle counts as isosceles.</M> (<M on={m[4]}>Triangles with the same three side lengths count as one.</M>)
    </>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; size: number; m?: (number | undefined)[] }> = ({ x, y, w, size, m = [] }) => (
  <Card x={x} y={y} w={w} start={-10} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
    <QText m={m} />
  </Card>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, p: string, w = 0) => wt(scene, i, p, w);
  const k = ease(f, 0, 20);
  return (
    <Bg>
      <div style={{ opacity: 1 - ease(f, 6, 15) }}><Hook t={[-1, -1, -1, -1, -1]} scale={1 - 0.42 * k} ty={300 * k} /></div>
      <div style={{ opacity: ease(f, 6, 12) }}>
        <QCard x={120} y={135} w={1680} size={52} m={[T(0, 'isosceles'), T(0, 'whole-number'), T(0, 'perimeter'), T(1, 'An equilateral'), T(2, 'same three side')]} />
      </div>
      <ChoiceRow x={250} y={475} items={CH} size={56} start={() => 8} pulse={(i) => T(2, 'Here are the choices', 0.1 + 0.2 * i)} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const T = (i: number, p: string, w = 0) => wt(scene, i, p, w);
  return (
    <Bg>
      <QCard x={120} y={135} w={1680} size={34} />
      <Tri a={5} b={4} x={520} y={480} u={44} s={T(1, 'Isosceles means')} labels={false} ticks={2} lw={10} />
      <Say x={520} y={510} start={T(1, 'at least two sides')} center size={50}>at least 2 equal</Say>
      <Tri a={4.6} b={4.6} x={1290} y={480} u={44} s={T(1, 'Equilateral means')} labels={false} ticks={3} lw={10} />
      <Say x={1290} y={510} start={T(1, 'all three')} center size={50}>all 3 equal</Say>
      <Tag x={250} y={640} start={T(2, 'five, five, two')} color={G} size={52}>5, 5, 2</Tag>
      <Tri a={5} b={2} x={640} y={690} u={20} s={T(2, 'five, five, two', 0.5)} labels={false} lw={6} />
      <Tag x={250} y={730} start={T(2, 'Less than twenty')} color={PUR} size={48}>perimeter &lt; 20 → total ≤ 19</Tag>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={150} w={1060} size={42} />
    <ChoiceRow x={130} y={560} items={CH} size={44} start={() => -5} />
    <Countdown scene={scene} seconds={5} x={1530} y={600} tick={TICK} />
  </Bg>
);

// ---------- rule cards ----------
const RuleText: React.FC<{ kind: 'perim' | 'tri'; size?: number }> = ({ kind, size = 52 }) => (
  <div style={{ fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', color: C.ink }}>
    {kind === 'perim' ? <>leg + leg + base ≤ <span style={{ color: ORG }}>19</span></> : <>leg + leg &gt; base</>}
  </div>
);
const SlideCard: React.FC<{ from: [number, number]; to: [number, number]; k: [number, number]; s: number; t0: number; t1: number; color: string; w: number; children: React.ReactNode }> = ({ from, to, k, s, t0, t1, color, w, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 14);
  if (o < 0.005) return null;
  const m = ease(f, t0, Math.max(1, t1 - t0));
  const x = from[0] + (to[0] - from[0]) * m, y = from[1] + (to[1] - from[1]) * m;
  const sc = k[0] + (k[1] - k[0]) * m;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - o) * 24, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', border: `6px solid ${color}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `scale(${sc})`, transformOrigin: 'left top' }}>
      {children}
    </div>
  );
};
const SmallRules: React.FC = () => (
  <>
    <SlideCard from={[60, 165]} to={[60, 165]} k={[0.8, 0.8]} s={-5} t0={0} t1={1} color={ORG} w={680}><RuleText kind="perim" /></SlideCard>
    <SlideCard from={[60, 250]} to={[60, 250]} k={[0.8, 0.8]} s={-5} t0={0} t1={1} color={PUR} w={680}><RuleText kind="tri" /></SlideCard>
  </>
);

// ---------- rules ----------
const Rules: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, p: string, w = 0) => wt(scene, i, p, w);
  const tl = T(2, 'A tie');
  const th = interpolate(f, [tl, tl + 36], [75, 0], clamp);
  const ea = (1 - 0) * ((th * Math.PI) / 180);
  const ux = 70; // demo unit
  const bx0 = 1230, bx1 = bx0 + 4 * ux, by = 720;
  const tipL: [number, number] = [bx0 + 2 * ux * Math.cos(ea), by - 2 * ux * Math.sin(ea)];
  const tipR: [number, number] = [bx1 - 2 * ux * Math.cos(ea), by - 2 * ux * Math.sin(ea)];
  const demoO = ease(f, T(2, 'A tie'), 10) * (1 - ease(f, at(scene, 3, 0), 10));
  const slide0 = T(3, 'So those');
  const tri = (
    <>
      <Tri a={5} b={4} x={440} y={700} u={56} s={-5} e={slide0 + 10} labels={false} glowLegs={ease(f, T(0, 'the legs') - 4, 8) * (1 - ease(f, T(0, 'the third side'), 8))} glowBase={ease(f, T(0, 'the third side'), 8)} />
      <Say x={285} y={470} start={T(0, 'the legs')} end={slide0 + 10} size={52} color={C.primary}>leg</Say>
      <Say x={575} y={470} start={T(0, 'the legs')} end={slide0 + 10} size={52} color={C.primary}>leg</Say>
      <Say x={440} y={725} start={T(0, 'the third side')} end={slide0 + 10} size={52} color={PUR} center>base</Say>
    </>
  );
  return (
    <Bg>
      {tri}
      <SlideCard from={[880, 180]} to={[60, 165]} k={[1, 0.8]} s={T(1, 'Two legs plus')} t0={slide0} t1={slide0 + 26} color={ORG} w={680}><RuleText kind="perim" /></SlideCard>
      <SlideCard from={[880, 310]} to={[60, 250]} k={[1, 0.8]} s={T(2, 'the legs together')} t0={slide0} t1={slide0 + 26} color={PUR} w={680}><RuleText kind="tri" /></SlideCard>
      <div style={{ position: 'absolute', inset: 0, opacity: demoO }}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={bx0} y1={by} x2={bx1} y2={by} stroke={PUR} strokeWidth={10} strokeLinecap="round" />
          <line x1={bx0} y1={by} x2={tipL[0]} y2={tipL[1]} stroke={C.primary} strokeWidth={10} strokeLinecap="round" />
          <line x1={bx1} y1={by} x2={tipR[0]} y2={tipR[1]} stroke={C.primary} strokeWidth={10} strokeLinecap="round" />
        </svg>
      </div>
      <Say x={1230 + 2 * ux} y={740} start={T(2, 'like two, two, four')} end={at(scene, 3, 0)} size={52} center>2, 2, 4</Say>
      <Tag x={1230 + 2 * ux} y={560} start={T(2, 'lies flat')} end={at(scene, 3, 0)} color={ERR} size={48} center>flat!</Tag>
    </Bg>
  );
};

// ---------- table ----------
const WorkRow: React.FC<{ y: number; s: number; e?: number; color?: string; tex?: string; text?: string }> = ({ y, s, e, color = C.ink, tex, text }) =>
  tex ? <Eq x={60} y={y} start={s} end={e} tex={tex} size={54} color={color} /> : <Say x={60} y={y} start={s} end={e} size={54} color={color}>{text}</Say>;

const uFor = (a: number) => (a === 1 ? 90 : a === 2 ? 64 : a === 3 ? 48 : a <= 5 ? 30 : 22);
const TBL_COUNTS = [1, 3, 5, 7, 9, 7, 5, 3, 1];

const Table: SceneComponent = ({ scene }) => {
  const T = (i: number, p: string, w = 0) => wt(scene, i, p, w);
  const E = (i: number) => at(scene, i, 0);
  const dots: D[] = [];
  const segs: Seg[] = [];
  const chips: ChipT[] = [];

  dots.push(...col(1, 1, T(1, 'Only one, one, one'), G));
  segs.push({ L: 1, h: 1, c: PUR, s: T(1, 'so the base') });
  chips.push({ L: 1, text: '1', s: T(1, 'one, one, one', 1) });

  segs.push({ L: 2, h: 3, c: PUR, s: T(2, 'make four') });
  dots.push(...col(2, 3, T(2, 'bases one, two'), G, 4));
  chips.push({ L: 2, text: '3', s: T(2, 'two or three', 1) });
  segs.push({ L: 3, h: 5, c: PUR, s: T(2, 'make six') });
  dots.push(...col(3, 5, T(2, 'bases one to five'), G, 4));
  chips.push({ L: 3, text: '5', s: T(2, 'bases one to five', 1) });

  segs.push({ L: 4, h: 7, c: PUR, s: T(3, 'make eight') });
  dots.push(...col(4, 7, T(3, 'bases one to seven'), G, 4));
  chips.push({ L: 4, text: '7', s: T(3, 'bases one to seven', 1) });
  segs.push({ L: 4, h: 11, c: ORG, s: T(3, 'The perimeter is still'), o: 0.45 });

  segs.push({ L: 5, h: 9, c: PUR, s: T(4, 'Base under ten'), glow: true, dy: -5 });
  segs.push({ L: 5, h: 9, c: ORG, s: T(4, 'ten plus the base'), glow: true, dy: 5 });
  dots.push(...col(5, 9, T(4, 'Both give nine'), G, 3));
  chips.push({ L: 5, text: '9', s: T(4, 'Both give nine!', 1) });

  segs.push({ L: 6, h: 11, c: PUR, s: T(5, 'make twelve'), o: 0.35 });
  segs.push({ L: 6, h: 7, c: ORG, s: T(5, 'twelve plus seven') });
  dots.push(...col(6, 7, T(5, 'is nineteen'), G, 3));
  chips.push({ L: 6, text: '7', s: T(5, 'seven bases') });

  segs.push({ L: 7, h: 5, c: ORG, s: T(6, 'fourteen plus five') });
  dots.push(...col(7, 5, T(6, 'is nineteen'), G, 3));
  chips.push({ L: 7, text: '5', s: T(6, 'five bases', 1) });
  segs.push({ L: 8, h: 3, c: ORG, s: T(6, 'sixteen plus three') });
  dots.push(...col(8, 3, T(6, 'three bases'), G, 3));
  chips.push({ L: 8, text: '3', s: T(6, 'three bases', 1) });

  segs.push({ L: 9, h: 1, c: ORG, s: T(7, 'eighteen plus one') });
  dots.push(...col(9, 1, T(7, 'Just one'), G));
  chips.push({ L: 9, text: '1', s: T(7, 'Just one', 0.6) });

  const f = useCurrentFrame();
  const chk = pop(f, T(3, 'no problem'));
  const triList: [number, number, number, number | undefined][] = [
    [1, 1, T(1, 'Only one, one, one'), E(2)],
    [2, 3, T(2, 'bases one, two'), T(2, 'Legs of three')],
    [3, 5, T(2, 'bases one to five'), E(3)],
    [4, 7, T(3, 'bases one to seven'), E(4)],
    [5, 9, T(4, 'Both give nine'), E(5)],
    [6, 7, T(5, 'seven bases'), E(6)],
    [7, 5, T(6, 'five bases'), T(6, 'Legs of eight')],
    [8, 3, T(6, 'three bases'), E(7)],
    [9, 1, T(7, 'nine, nine, one'), undefined],
  ];
  return (
    <Bg>
      <Grid cols={9} rows={17} s={T(0, 'Let')} extra={1} />
      <Ceils segs={segs} />
      <Dots dots={dots} />
      <Chips chips={chips} />
      <SmallRules />
      {triList.map(([a, b, s, e]) => <Tri key={a} a={a} b={b} x={400} y={715} u={uFor(a)} s={s} e={e} />)}

      <WorkRow y={350} s={T(1, 'two legs make two')} e={E(2)} tex="1 + 1 = 2" />
      <WorkRow y={420} s={T(1, 'so the base')} e={E(2)} color={PUR} text="base < 2" />
      <WorkRow y={350} s={T(2, 'make four')} e={T(2, 'Legs of three')} tex="2 + 2 = 4" />
      <WorkRow y={420} s={T(2, 'make four')} e={T(2, 'Legs of three')} color={PUR} text="base < 4" />
      <WorkRow y={350} s={T(2, 'make six')} e={E(3)} tex="3 + 3 = 6" />
      <WorkRow y={420} s={T(2, 'make six')} e={E(3)} color={PUR} text="base < 6" />
      <WorkRow y={350} s={T(3, 'make eight')} e={E(4)} tex="4 + 4 = 8" />
      <WorkRow y={420} s={T(3, 'make eight')} e={E(4)} color={PUR} text="base < 8" />
      <WorkRow y={350} s={T(4, 'make ten')} e={E(5)} tex="5 + 5 = 10" />
      <WorkRow y={420} s={T(4, 'Base under ten')} e={E(5)} color={PUR} text="base < 10" />
      <WorkRow y={490} s={T(4, 'ten plus the base')} e={E(5)} color={ORG} text="10 + base ≤ 19" />
      <WorkRow y={350} s={T(5, 'make twelve')} e={E(6)} tex="6 + 6 = 12" />
      <WorkRow y={420} s={T(5, 'twelve plus seven')} e={E(6)} color={ORG} tex="12 + 7 = 19" />
      <WorkRow y={350} s={T(6, 'fourteen plus five')} e={T(6, 'Legs of eight')} color={ORG} tex="14 + 5 = 19" />
      <WorkRow y={350} s={T(6, 'sixteen plus three')} e={E(7)} color={ORG} tex="16 + 3 = 19" />
      <WorkRow y={350} s={T(7, 'eighteen plus one')} e={T(7, 'Legs of ten')} color={ORG} tex="18 + 1 = 19" />

      {chk > 0.02 && (
        <div style={{ position: 'absolute', left: cx(4) - 50, top: cy(11) - 62, transform: `scale(${chk})` }}><MarkIcon ok size={46} /></div>
      )}
      <Tag x={1300} y={355} start={T(4, 'Both give nine!', 1)} end={E(5)} color={G} size={46}>legs 5 → 9 ✓</Tag>
      <Tag x={1300} y={355} start={T(7, 'nine, nine, one', 1)} color={G} size={46}>legs 9 → just 1 ✓</Tag>
      <Tag x={1530} y={520} start={T(7, 'Legs of ten')} color={ERR} size={44}>10 + 10 = 20 ✗</Tag>
      <Chime at={-100} />
    </Bg>
  );
};

// ---------- total ----------
const SQ1 = { x: 70, y: 230, c: 46 };
const SQ2 = { x: 70, y: 520, c: 46 };
const TINT = ['#0cc281', '#3c83f6', '#f59f0a', '#7b61ff', '#ec4899'];

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, p: string, w = 0) => wt(scene, i, p, w);
  const n = 4;
  const m1 = T(1, 'Each odd number');
  const m2 = T(2, 'Seven, five');
  const all: D[] = [];
  TBL_COUNTS.forEach((cnt, i) => range(cnt).forEach((j) => all.push({ L: i + 1, b: j + 1, c: G, s: -1, e: i < 5 ? m1 + 8 : i < 9 ? m2 + 8 : undefined })));
  const chips: ChipT[] = TBL_COUNTS.map((c, i) => ({ L: i + 1, text: String(c), s: -1, glow: ease(f, T(0, ['one, three', 'three, five', 'five, seven', 'seven, nine', 'nine, then', 'then seven', 'seven, five', 'five, three', 'three, one'][i], i === 0 ? 0 : i === 5 ? 0.3 : 0.5), 8) * (1 - ease(f, at(scene, 1, 0), 10)) }));
  // flyers
  const fly: { x0: number; y0: number; x1: number; y1: number; s: number; c: string }[] = [];
  range(5).forEach((i) => {
    const k = i + 1;
    range(2 * k - 1).forEach((jj) => {
      const j = jj + 1;
      const [cc, rr] = j <= k ? [k, j] : [j - k, k];
      fly.push({ x0: cx(k), y0: cy(j), x1: SQ1.x + (cc - 1) * SQ1.c + SQ1.c / 2, y1: SQ1.y + (5 - rr) * SQ1.c + SQ1.c / 2, s: m1 + 14 + k * 10 + j, c: TINT[i] });
    });
  });
  [6, 7, 8, 9].forEach((L) => {
    const k = 10 - L;
    range(2 * k - 1).forEach((jj) => {
      const j = jj + 1;
      const [cc, rr] = j <= k ? [k, j] : [j - k, k];
      fly.push({ x0: cx(L), y0: cy(j), x1: SQ2.x + (cc - 1) * SQ2.c + SQ2.c / 2, y1: SQ2.y + (4 - rr) * SQ2.c + SQ2.c / 2, s: m2 + 14 + k * 8 + j, c: TINT[[3, 2, 1, 0][L - 6]] });
    });
  });
  const end3 = T(3, 'Choice B');
  return (
    <Bg>
      <Grid cols={9} rows={17} s={-5} extra={1} />
      <Dots dots={all} />
      <Chips chips={chips} />
      <Mountain counts={TBL_COUNTS} s={T(0, 'climb and fall')} e={m1} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {fly.map((d, i) => {
          const p = ease(f, d.s, 22);
          if (f < d.s - 3) return null;
          return <circle key={i} cx={d.x0 + (d.x1 - d.x0) * p} cy={d.y0 + (d.y1 - d.y0) * p} r={15 + (23 - 15) * p} fill={d.c} />;
        })}
      </svg>
      <Eq x={330} y={255} start={T(1, 'One, three, five')} tex="1 + 3 + 5 + 7 + 9" size={50} />
      <Eq x={330} y={335} start={T(1, 'five by five')} tex="= 5 \times 5 = 25" size={54} color={G} />
      <Eq x={330} y={545} start={T(2, 'Seven, five')} tex="7 + 5 + 3 + 1" size={50} />
      <Eq x={330} y={625} start={T(2, 'four by four')} tex="= 4 \times 4 = 16" size={54} color={G} />
      <Eq x={1385} y={250} start={T(3, 'Twenty-five plus')} center tex="25 + 16" size={100} />
      <Confetti x={1385} y={520} start={end3} seed={7} />
      <Badge x={1385} y={520} start={end3} text="41 · B" />
      <Chime at={end3} />
      <div style={{ opacity: 0 * n }} />
    </Bg>
  );
};

// ---------- sol2 ----------
const BAD = (L: number) => 2 * L; // first broken base in column L (L = 1..4)

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, p: string, w = 0) => wt(scene, i, p, w);
  const E = (i: number) => at(scene, i, 0);
  const dots: D[] = [];
  const segs: Seg[] = [];
  const chips: ChipT[] = [];
  const recolor = T(7, 'forty-one again');
  const redAt: Record<number, number> = { 1: T(4, 'bases two to seventeen'), 2: T(5, 'bases four to fifteen'), 3: T(5, 'six to thirteen'), 4: T(5, 'eight to eleven') };
  const fillStart: Record<number, number> = { 1: T(1, 'bases one to seventeen'), 2: T(2, 'Each longer leg') };
  // columns 2..9 fill across the line 'Each longer leg ... for legs of nine'
  const t2a = T(2, 'Each longer leg'), t2b = T(2, 'legs of nine');
  for (let L = 1; L <= 9; L++) {
    const top = 19 - 2 * L;
    const s0 = L === 1 ? fillStart[1] : t2a + Math.round(((L - 2) / 7) * (t2b - t2a - 20));
    segs.push({ L, h: top, c: ORG, s: L === 1 ? T(1, 'Legs of one') : s0 });
    range(top).forEach((i) => {
      const b = i + 1;
      const broken = L <= 4 && b >= BAD(L);
      const d: D = { L, b, c: GREYBLUE, s: s0 + (L === 1 ? Math.round(i * 2.2) : Math.round(i * 1.2)) };
      if (broken) { d.c2 = TRAP; d.s2 = redAt[L] + Math.round((b - BAD(L)) * 1.5); }
      else d.c2 = G, d.s2 = recolor + (L + b) % 5;
      dots.push(d);
    });
    chips.push({ L, text: String(top), s: L === 1 ? T(1, 'seventeen', 1) : L === 2 ? T(2, 'fifteen', 1) : s0 + 12 });
  }
  // red count chips for columns 1..4
  const bad = [16, 12, 8, 4];
  bad.forEach((c, i) => { const ch = chips[i]; ch.c2 = TRAP; ch.text2 = String(c); ch.s2 = i === 0 ? T(4, 'sixteen of them') : i === 1 ? T(5, 'twelve', 0) : i === 2 ? T(5, 'eight.', 0) : T(5, 'four.', 0); });
  // purple ceilings (columns 1..4) return
  [1, 2, 3, 4].forEach((L) => segs.push({ L, h: 2 * L - 1, c: PUR, s: T(4, 'Broken means'), dy: 0 }));
  const ghostAt = T(6, 'Legs of five');
  dots.push({ L: 5, b: 10, c: TRAP, s: ghostAt, hollow: true });
  // the colour of the segment ceilings of columns 5..9 above/below: keep
  return (
    <Bg>
      <Grid cols={9} rows={17} s={T(0, 'Here')} extra={1} />
      <Ceils segs={segs} />
      <Dots dots={dots} />
      <Chips chips={chips} />
      <Tag x={60} y={175} start={T(0, 'count every')} color={PUR} size={40}>count all, then take away</Tag>
      <Eq x={60} y={290} start={T(1, 'Legs of one use')} end={E(2)} tex="2 + 17 = 19" size={56} />
      <Eq x={60} y={290} start={T(3, 'nine odd')} end={E(4)} tex="9 \times 9 = 81" size={64} color={C.ink} />
      <Say x={60} y={375} start={T(3, 'eighty-one pairs')} end={E(4)} size={46} color={C.muted}>81 pairs</Say>
      <Say x={60} y={290} start={T(4, 'Broken means')} size={46} color={TRAP}>broken: base ≥ 2 × legs</Say>
      <Eq x={1330} y={290} start={T(6, 'five plus five')} tex="5 + 5 + 10 = 20" size={56} color={TRAP} />
      <Eq x={60} y={400} start={T(7, 'Sixteen plus twelve')} tex="16 + 12 + 8 + 4 = 40" size={56} />
      <Eq x={60} y={490} start={T(7, 'Eighty-one minus')} tex="81 - 40 = 41" size={64} color={G} />
      <Card x={60} y={600} w={700} start={T(8, 'This way shines')} style={{ fontSize: 42, fontWeight: 800, padding: '14px 26px', lineHeight: 1.3 }}>
        Pick it when the bad cases follow a pattern: <span style={{ color: TRAP }}>16, 12, 8, 4</span>
      </Card>
      <div style={{ opacity: 0 * f }} />
    </Bg>
  );
};

// ---------- traps ----------
const PYR: D[] = [];
TBL_COUNTS.forEach((cnt, i) => range(cnt).forEach((j) => PYR.push({ L: i + 1, b: j + 1, c: G, s: -1 })));

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, p: string, w = 0) => wt(scene, i, p, w);
  const E = (i: number) => (i >= scene.lines.length ? scene.frames + 30 : at(scene, i, 0));
  const dots: D[] = [];
  const eqAt = T(0, 'skipped the six');
  const sCs = T(1, 'Legs of six'), sD = T(2, 'from one');
  PYR.forEach((d) => {
    const equi = d.b === d.L && d.L <= 6;
    // pyramid dots hide while the Solution 2 replay (line 3) is on screen
    const base: D = { ...d, e: E(3) - 2 };
    if (equi) { base.c2 = '#b5bccb'; base.s2 = eqAt; base.e = E(1) - 2; dots.push({ ...d, s: E(1) - 2, e: E(3) - 2 }); }
    dots.push(base);
  });
  [6, 7, 8, 9].forEach((L, i) => dots.push({ L, b: 20 - 2 * L, c: ORG, s: sCs + i * 14, e: E(2) - 4 }));
  range(5).forEach((i) => dots.push({ L: i + 1, b: 2 * (i + 1), c: TRAP, s: sD + i * 8, e: E(3) - 4, hollow: true }));
  for (let L = 1; L <= 9; L++) range(19 - 2 * L).forEach((i) => dots.push({ L, b: i + 1, c: GREYBLUE, s: T(3, 'Solution 2') + Math.round(L * 3 + i * 0.8), e: E(4) - 4 }));
  void f;
  return (
    <Bg>
      <Grid cols={9} rows={17} s={-5} extra={1} hi={[6, 7, 8, 9]} hiAt={sCs} hiEnd={E(2) - 6} />
      <Dots dots={dots} />
      <ChoiceChip x={60} y={165} letter="A" value="35" start={T(0, 'Choice A')} end={E(1)} />
      <Eq x={60} y={265} start={T(0, 'skipped the six')} end={E(1)} tex="41 - 6 = 35" size={60} />
      <Say x={60} y={365} start={T(0, 'one, one, one')} end={E(1)} size={46}>1, 1, 1 … 6, 6, 6</Say>

      <ChoiceChip x={60} y={165} letter="C" value="45" start={T(1, 'Choice C')} end={E(2)} />
      <Say x={60} y={265} start={T(1, 'perimeter twenty')} end={E(2)} size={50} color={ORG}>perimeter 20</Say>
      <Eq x={60} y={355} start={T(1, 'each gain one')} end={E(2)} tex="41 + 4 = 45" size={60} />

      <ChoiceChip x={60} y={165} letter="D" value="50" start={T(2, 'Choice D')} end={E(3)} />
      <Say x={60} y={265} start={T(2, 'five flat ones')} end={E(3)} size={46} color={TRAP}>1, 1, 2 … 5, 5, 10</Say>
      <Eq x={60} y={355} start={T(2, 'up to five')} end={E(3)} tex="41 + 4 + 5 = 50" size={60} />

      <ChoiceChip x={60} y={165} letter="E" value="81" start={T(3, 'Choice E')} end={E(4)} />
      <Eq x={60} y={265} start={T(3, 'Solution 2')} end={E(4)} tex="9 \times 9 = 81" size={60} />
      <Say x={60} y={355} start={T(3, 'forgetting the triangle')} end={E(4)} size={46} color={TRAP}>no triangle rule</Say>

    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ s: number; m?: number; y?: number }> = ({ s, m, y = 300 }) => (
  <Card x={170} y={y} w={1580} start={s} style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.35, padding: '24px 40px' }}>
    How many isosceles triangles have whole-number sides and a perimeter of {m === undefined ? <>16 OR LESS</> : <Mark on={m}>16 OR LESS</Mark>}?
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const T = (i: number, p: string, w = 0) => wt(scene, i, p, w);
  return (
    <Bg>
      <Say x={960} y={190} start={T(0, 'Your turn')} end={T(1, 'How many') - 4} center size={96} color={G}>Your turn!</Say>
      <Tri a={5} b={4} x={960} y={720} u={60} s={T(0, 'Same triangles')} e={T(1, 'How many') - 4} lab={['?', '?', '?']} ticks={2} lw={10} />
      <div style={{ opacity: 0 }} />
      <VCard s={T(1, 'How many')} m={T(1, 'OR LESS')} y={230} />
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard s={-5} y={190} />
    <Countdown scene={scene} seconds={5} x={960} y={690} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const T = (i: number, p: string, w = 0) => wt(scene, i, p, w);
  const E = (i: number) => at(scene, i, 0);
  const dots: D[] = [];
  const segs: Seg[] = [];
  const chips: ChipT[] = [];
  const tr = T(1, 'one, three, five');
  [1, 2, 3, 4].forEach((L, i) => {
    const h = 2 * L - 1;
    segs.push({ L, h, c: PUR, s: T(1, 'triangle rule') });
    segs.push({ L, h: 16 - 2 * L, c: ORG, s: T(1, 'triangle rule'), o: 0.4 });
    const ts = T(1, ['one, three', 'three, five', 'five, seven', 'seven'][i], 0);
    dots.push(...col(L, h, ts, G, 3));
    chips.push({ L, text: String(h), s: ts + 10 });
  });
  void tr;
  segs.push({ L: 5, h: 9, c: PUR, s: T(2, 'triangle rule alone'), o: 0.4 });
  segs.push({ L: 5, h: 6, c: ORG, s: T(2, 'ten plus six') });
  dots.push(...col(5, 6, T(2, 'so six bases'), G, 3));
  chips.push({ L: 5, text: '6', s: T(2, 'so six bases', 1) });
  segs.push({ L: 6, h: 4, c: ORG, s: T(3, 'twelve plus four') });
  dots.push(...col(6, 4, T(3, 'four bases'), G, 3));
  chips.push({ L: 6, text: '4', s: T(3, 'four bases', 1) });
  segs.push({ L: 7, h: 2, c: ORG, s: T(3, 'fourteen plus two') });
  dots.push(...col(7, 2, T(3, 'two bases'), G, 3));
  chips.push({ L: 7, text: '2', s: T(3, 'two bases', 1) });
  const end4 = T(4, 'twenty-eight', 0.6);
  const f = useCurrentFrame();
  const cnt = [1, 3, 5, 7, 6, 4, 2];
  const g = (k: number) => ease(f, T(5, 'seven, then six', 0), 8) * (k === 3 || k === 4 ? 1 : 0);
  void g;
  const gl = ease(f, T(5, 'This mountain'), 10);
  return (
    <Bg>
      <Grid cols={8} rows={14} s={-5} />
      <Ceils segs={segs} />
      <Dots dots={dots} />
      <Chips chips={chips.map((c) => ({ ...c, glow: c.L === 4 || c.L === 5 ? gl : 0 }))} />
      <Mountain counts={cnt} s={T(5, 'This mountain')} />
      <SlideCard from={[60, 165]} to={[60, 165]} k={[0.8, 0.8]} s={T(0, 'This time')} t0={0} t1={1} color={ORG} w={680}>
        <div style={{ fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap' }}>leg + leg + base ≤ <span style={{ color: ORG }}>16</span></div>
      </SlideCard>
      <Say x={60} y={290} start={T(1, 'Bases under')} end={E(2)} size={50} color={PUR}>base &lt; 2 × legs</Say>
      <Eq x={60} y={290} start={T(2, 'ten plus six')} end={E(3)} tex="10 + 6 = 16" size={56} color={ORG} />
      <Eq x={60} y={290} start={T(3, 'twelve plus four')} end={T(3, 'Legs of seven')} tex="12 + 4" size={56} color={ORG} />
      <Eq x={60} y={290} start={T(3, 'Legs of seven')} end={E(4)} tex="14 + 2" size={56} color={ORG} />
      <Tag x={1360} y={420} start={T(3, 'Legs of eight')} end={E(4)} color={ERR} size={44}>8 + 8 = 16: no room</Tag>
      <Eq x={60} y={380} start={T(4, 'One plus three')} tex="1 + 3 + 5 + 7 = 16" size={56} />
      <Eq x={60} y={470} start={T(4, 'Plus six')} tex="16 + 6 + 4 + 2 = 28" size={56} />
      <Confetti x={330} y={660} start={end4} seed={11} />
      <Badge x={330} y={690} start={end4} text="28" />
      <Chime at={end4} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const T = (i: number, p: string, w = 0) => wt(scene, i, p, w);
  return (
    <Bg>
      <Card x={160} y={160} w={1600} start={at(scene, 0, 0.1)} end={at(scene, 1, 0)} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '22px 40px' }}>
        Fix the equal sides first. Only the base is left to choose.
      </Card>
      <Tri a={5} b={4} x={960} y={720} u={50} s={T(0, 'Then only')} e={at(scene, 2, 0) - 6} lab={['legs', 'legs', 'base']} size={48} off={85} />
      <Card x={160} y={165} w={1600} start={at(scene, 1, 0.05)} end={at(scene, 2, 0)} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', lineHeight: 1.4, padding: '22px 40px', zIndex: 2 }}>
        <span style={{ color: PUR }}>base &lt; 2 × legs</span>
        <span style={{ margin: '0 30px', color: C.muted }}>and</span>
        <span style={{ color: ORG }}>2 × legs + base ≤ limit</span>
      </Card>
      <Tag x={960} y={330} start={T(1, 'The smaller limit wins')} end={at(scene, 2, 0)} color={G} size={64} center>the smaller limit wins</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="Happy triangle hunting!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  rules: Rules,
  table: Table,
  total: Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Sides of <span style={{ color: ERR }}>9</span>:</span>, <span key="b">Just <span style={{ color: ERR }}>ONE</span>?</span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <rect x={20} y={40} width={340} height={64} rx={32} fill={PUR} />
      <text x={190} y={86} textAnchor="middle" fontSize={36} fontWeight={900} fill="#fff" fontFamily="Nunito, sans-serif">perimeter &lt; 20</text>
      {/* squat 5, 5, 9 */}
      <polygon points="20,500 290,500 155,455" fill="rgba(12,194,129,0.12)" />
      <polyline points="20,500 155,455 290,500" fill="none" stroke={C.primary} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      <line x1={20} y1={500} x2={290} y2={500} stroke={PUR} strokeWidth={14} strokeLinecap="round" />
      <line x1={78} y1={470} x2={88} y2={486} stroke={C.primary} strokeWidth={8} strokeLinecap="round" />
      <line x1={222} y1={470} x2={212} y2={486} stroke={C.primary} strokeWidth={8} strokeLinecap="round" />
      {/* tall thin 9, 9, 1 */}
      <polygon points="440,500 470,500 455,130" fill="rgba(12,194,129,0.12)" />
      <polyline points="440,500 455,130 470,500" fill="none" stroke={C.primary} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      <line x1={440} y1={500} x2={470} y2={500} stroke={PUR} strokeWidth={14} strokeLinecap="round" />
      <line x1={440} y1={320} x2={462} y2={316} stroke={C.primary} strokeWidth={8} strokeLinecap="round" />
      <line x1={448} y1={330} x2={470} y2={326} stroke={C.primary} strokeWidth={8} strokeLinecap="round" />
    </svg>
  </ThumbFrame>
);

void Strike;
void GREEN;
void X0;
