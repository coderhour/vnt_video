import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-hundred-hypotenuses';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const AMB = C.amber;
const TEAL = '#1a9fc4';
const OK = C.green;
const RED = C.red;
const MUT = C.muted;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = INF, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: fade(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; color?: string }> = ({ x, y, value, start, r = 120, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 0.8, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

/** A family pill (prime or label) with maths after it. */
const PRow: React.FC<{ x: number; y: number; start: number; end?: number; color: string; label: string; tex: string }> = ({ x, y, start, end = INF, color, label, tex }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', opacity: fade(f, start, end), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900, minWidth: 96, textAlign: 'center' }}>{label}</div>
      <Tex tex={tex} size={52} />
    </div>
  );
};

// ---------- figure T: the 3-4-5 shaped right triangle (maths coordinates, y up) ----------
type TriProps = {
  ox: number; oy: number; u: number; a?: number; b?: number; from?: number; end?: number;
  la?: string; lb?: string; lc?: string; lcColor?: string; legColor?: string; hl?: [number, number];
  ghost?: boolean; fs?: number; fill?: string; sw?: number;
};
const Tri: React.FC<TriProps> = ({ ox, oy, u, a = 4, b = 3, from = -99, end = INF, la, lb, lc, lcColor = VIO, legColor = C.ink, hl, ghost = false, fs = 52, fill = 'rgba(12,194,129,0.12)', sw = 6 }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= end) return null;
  const o = ease(f, from, 10) * (1 - ease(f, end - 8, 8));
  const X = (x: number) => ox + x * u;
  const Y = (y: number) => oy - y * u;
  const len = Math.hypot(a, b);
  const nx = b / len, ny = a / len; // outward normal in maths coords
  const mx = X(a / 2) + nx * (fs * 0.95 + 8), my = Y(b / 2) - ny * (fs * 0.95 + 8);
  const hp = hl ? ease(f, hl[0], hl[1] - hl[0]) : 0;
  const txt = (x: number, y: number, t: string, color: string, anchor: 'middle' | 'end' | 'start' = 'middle') => (
    <text x={x} y={y} fontSize={fs} fontWeight={900} fill={color} textAnchor={anchor} dominantBaseline="middle" fontFamily="inherit" fontStyle={/^[a-z]$/.test(t) ? 'italic' : 'normal'}>{t}</text>
  );
  return (
    <Ov>
      <g opacity={o}>
        {ghost && <polygon points={`${X(0)},${Y(0)} ${X(4)},${Y(0)} ${X(0)},${Y(3)}`} fill="none" stroke={MUT} strokeWidth={4} strokeDasharray="12 10" />}
        <polygon points={`${X(0)},${Y(0)} ${X(a)},${Y(0)} ${X(0)},${Y(b)}`} fill={fill} stroke={C.ink} strokeWidth={sw} strokeLinejoin="round" />
        <polyline points={`${X(0) + 0.28 * u},${Y(0)} ${X(0) + 0.28 * u},${Y(0.28)} ${X(0)},${Y(0.28)}`} fill="none" stroke={C.ink} strokeWidth={4} />
        {hl && hp > 0 && <line x1={X(a)} y1={Y(0)} x2={X(a) + (X(0) - X(a)) * hp} y2={Y(0) + (Y(b) - Y(0)) * hp} stroke={GRN} strokeWidth={16} strokeLinecap="round" />}
        {la && txt(X(a / 2), Y(0) + fs * 0.9, la, legColor)}
        {lb && txt(X(0) - 26, Y(b / 2), lb, legColor, 'end')}
        {lc && txt(mx, my, lc, lcColor)}
      </g>
    </Ov>
  );
};

// ---------- grid G: 1..100 ----------
const famColor = (n: number) => (n === 5 ? GRN : n === 13 ? VIO : n === 17 ? AMB : TEAL);
const mult = (p: number, lim = 100) => Array.from({ length: Math.floor(lim / p) }, (_, i) => (i + 1) * p);
/** Multiples of each prime in order, keeping only cells not shaded by an earlier prime. */
const newCells = (primes: number[], lim = 100) => {
  const seen = new Set<number>();
  return primes.map((p) => {
    const cs = mult(p, lim).filter((c) => !seen.has(c));
    cs.forEach((c) => seen.add(c));
    return cs;
  });
};
type Shade = { cells: number[]; color: string; start: number; step: number };
type Ring = { n: number; start: number; end?: number; color?: string; pulse?: boolean };
const Grid: React.FC<{ x0?: number; y0?: number; cell?: number; shades?: Shade[]; rings?: Ring[]; nums?: boolean; from?: number; end?: number; strike?: number[]; strikeAt?: number }> = ({
  x0 = 1180, y0 = 175, cell = 62, shades = [], rings = [], nums = true, from = -99, end = INF, strike = [], strikeAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= end) return null;
  const o = ease(f, from, 10) * (1 - ease(f, end - 8, 8));
  const cells = [];
  for (let n = 1; n <= 100; n++) {
    const r = Math.floor((n - 1) / 10), c = (n - 1) % 10;
    let fill = '#fff', tc = MUT, a = 0, fill2 = '', a2 = 0;
    for (const s of shades) {
      const k = s.cells.indexOf(n);
      if (k >= 0) {
        const ak = ease(f, s.start + k * s.step, 8);
        if (a === 0 && !fill2) { a = ak; if (a > 0) { fill = s.color; tc = '#fff'; } }
        else if (ak > 0) { fill2 = s.color; a2 = ak; }
      }
    }
    const x = x0 + c * cell, y = y0 + r * cell;
    cells.push(
      <g key={n}>
        <rect x={x + 2} y={y + 2} width={cell - 4} height={cell - 4} rx={8} fill="#fff" stroke={C.line} strokeWidth={2} />
        {a > 0 && <rect x={x + 2} y={y + 2} width={cell - 4} height={cell - 4} rx={8} fill={fill} opacity={a} />}
        {a2 > 0 && <polygon points={`${x + cell - 2},${y + 2} ${x + cell - 2},${y + cell - 2} ${x + 2},${y + cell - 2}`} fill={fill2} opacity={a2} />}
        {nums && <text x={x + cell / 2} y={y + cell / 2 + 1} fontSize={cell * 0.46} fontWeight={800} fill={a > 0.5 ? '#fff' : MUT} textAnchor="middle" dominantBaseline="middle" fontFamily="inherit">{n}</text>}
        {strike.includes(n) && f >= strikeAt && <line x1={x + 6} y1={y + cell - 6} x2={x + cell - 6} y2={y + 6} stroke={RED} strokeWidth={5} strokeLinecap="round" />}
      </g>,
    );
  }
  return (
    <Ov>
      <g opacity={o}>
        {cells}
        {rings.map((rg, i) => {
          const e = rg.end ?? INF;
          if (f < rg.start || f >= e) return null;
          const r = Math.floor((rg.n - 1) / 10), c = (rg.n - 1) % 10;
          const p = pop(f, rg.start);
          const pulse = rg.pulse ? 0.6 + 0.4 * Math.sin((f - rg.start) / 3) : 1;
          return <rect key={i} x={x0 + c * cell - 2} y={y0 + r * cell - 2} width={cell + 4} height={cell + 4} rx={12} fill="none" stroke={rg.color ?? RED} strokeWidth={8} opacity={pulse * Math.min(1, p)} />;
        })}
      </g>
    </Ov>
  );
};

// ---------- shared bits ----------
const CH_VALS = ['11', '20', '37', '42', '44'];
const ChoiceRow: React.FC<{ x: number; y: number; show: (i: number) => number; lit?: number; red?: number; ok?: number }> = ({ x, y, show, lit = -1, red = -1, ok = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CH_VALS.map((c, i) => {
        const on = i === lit, bad = i === red, good = i === ok;
        return (
          <div key={i} style={{ ...fadeUp(f, show(i), 10), background: bad ? RED : good ? OK : on ? GRN : C.card, color: bad || good || on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 22px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: bad || good || on ? '#fff' : MUT, fontSize: 38, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; h: number; t: number; mk?: [number, number]; showChoices?: boolean; chT?: (i: number) => number; lit?: number }> = ({ x, y, w, h, t, mk = [INF, INF], showChoices = true, chT = () => -99, lit = -1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, t, 12) }} />
      <div style={{ position: 'absolute', left: x + 40, top: y + 28, width: w - 80, fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, t + 4, 12) }}>
        Take each whole number <i>n</i> from 1 to 100. Is there a right triangle with <Mark on={mk[0]}>whole-number sides</Mark> and <Mark on={mk[1]}>hypotenuse <i>n</i></Mark>? For how many <i>n</i> is the answer yes?
      </div>
      {showChoices && <ChoiceRow x={x + 40} y={y + h - 110} show={chT} lit={lit} />}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const pill = (x: number, color: string, text: string, st: number) => (
    <div style={{ position: 'absolute', left: x, top: 690, transform: `scale(${f >= st ? pop(f, st) : 0})`, background: color, color: '#fff', borderRadius: 999, padding: '10px 50px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.15)' }}>{text}</div>
  );
  return (
    <>
      <Label x={90} y={140} start={4} size={56} weight={900}>Which <i>n</i> can be the long side?</Label>
      <Tri ox={250} oy={640} u={120} lc="n ?" fs={76} />
      <Grid />
      {pill(150, GRN, 'Work ?', S(0, 0.55))}
      {pill(560, RED, 'Fail ?', S(0, 0.75))}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const chT = (i: number) => S(3, [0.3, 0.44, 0.56, 0.7, 0.86][i]);
  const f = useCurrentFrame();
  const lit = [0, 1, 2, 3, 4].filter((i) => f >= chT(i) && f < (i < 4 ? chT(i + 1) : chT(4) + 24))[0] ?? -1;
  return (
    <>
      <QCard x={60} y={150} w={1300} h={350} t={S(0, 0.15)} mk={[S(2, 0.12), S(2, 0.5)]} chT={chT} lit={lit} />
      <Tri ox={1480} oy={440} u={80} lc="n" fs={60} from={S(0, 0.3)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const labels = f >= S(1, 0.0);
  return (
    <>
      <Tri ox={150} oy={640} u={110} la={labels ? '4' : undefined} lb={labels ? '3' : undefined} lc={labels ? '5' : 'n'} lcColor={labels ? GRN : VIO} fs={64} hl={[S(0, 0.15), S(0, 0.75)]} />
      <Chip x={780} y={150} start={S(0, 0.2)} end={S(1, 0)} color={GRN} size={50}>longest side, opposite the right angle</Chip>
      <Eq x={800} y={250} tex={T`3^2+4^2=5^2`} start={S(1, 0.3)} size={72} />
      <Eq x={800} y={380} tex={T`9+16=25`} start={S(1, 0.55)} size={72} color={OK} />
      <Chip x={800} y={520} start={S(1, 0.7)} color={GRN} size={52}>5 works!</Chip>
      <div style={{ position: 'absolute', left: 800, top: 650, width: 1050, fontSize: 52, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, S(2, 0.1), 12) }}>
        Count every <i>n</i> that is the hypotenuse of <Mark on={S(2, 0.45)}>SOME</Mark> triangle.
      </div>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1150} h={420} t={-99} chT={() => -99} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// ---------- sol1-scale ----------
const Sol1Scale: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const sc = lerp(1, 2, ease(f, S(1, 0.1), Math.round(S(1, 0.45) - S(1, 0.1)))) - (f >= S(3, 0.2) ? ease(f, S(3, 0.2), Math.round(S(3, 0.55) - S(3, 0.2))) : 0);
  const big = sc >= 1.5;
  const m5 = mult(5);
  const step = (S(2, 0.85) - S(2, 0.2)) / 20;
  return (
    <>
      <Chip x={130} y={130} start={S(0, 0.25)} color={VIO} size={46}>Strategy: building blocks first</Chip>
      <Tri ox={130} oy={680} u={70} a={4 * sc} b={3 * sc} la={big ? '8' : '4'} lb={big ? '6' : '3'} lc={big ? '10' : '5'} ghost={sc > 1.03} fs={52} />
      <Eq x={730} y={260} tex={T`6^2+8^2=10^2`} start={S(1, 0.5)} end={S(3, 0.1)} size={52} />
      <Eq x={730} y={360} tex={T`36+64=100`} start={S(1, 0.75)} end={S(3, 0.1)} size={52} color={OK} />
      <Label x={1180} y={105} start={S(2, 0.1)} size={42} color={GRN} weight={900}>multiples of 5</Label>
      <Grid shades={[{ cells: m5, color: GRN, start: S(2, 0.2), step }]} />
      <Chip x={130} y={760} start={S(3, 0.35)} color={C.ink} size={46}>basic = no common factor</Chip>
    </>
  );
};

// ---------- sol1-recipe ----------
const Sol1Recipe: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chip x={120} y={150} start={S(0, 0.5)} color={VIO} size={56}>m &gt; k</Chip>
      <Eq x={120} y={270} tex={T`\text{legs: } m^2-k^2,\ \ 2mk`} start={S(1, 0.35)} size={60} />
      <Eq x={120} y={390} tex={T`\text{hypotenuse: } m^2+k^2`} start={S(2, 0.35)} size={60} color={GRN} />
      <Chip x={120} y={510} start={S(3, 0.35)} color={TEAL} size={46} soft>no common factor</Chip>
      <Chip x={720} y={510} start={S(3, 0.65)} color={AMB} size={46} soft>one odd, one even</Chip>
      <Label x={120} y={630} start={S(4, 0.25)} size={46} color={VIO} weight={900}>m = 2, k = 1</Label>
      <Eq x={560} y={620} tex={T`4-1=3,\ \ 2\cdot2\cdot1=4,\ \ 4+1=5`} start={S(4, 0.4)} size={52} />
      <Tri ox={1330} oy={500} u={90} la="4" lb="3" lc="5" lcColor={GRN} from={S(4, 0.5)} fs={56} />
      <Label x={1330} y={720} start={S(4, 0.7)} size={44} color={OK} weight={900}>✓ a basic triangle</Label>
    </>
  );
};

// ---------- sol1-table ----------
const PAIRS: [number, number][] = [[2, 1], [3, 2], [4, 1], [4, 3], [5, 2], [6, 1], [5, 4], [7, 2], [6, 5], [7, 4], [8, 1], [8, 3], [9, 2], [7, 6], [8, 5], [9, 4]];
const VALS = [5, 13, 17, 25, 29, 37, 41, 53, 61, 65, 73, 85, 89, 97];
const Sol1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const tm = (v: number) => {
    const j1 = [5, 13, 17, 25, 29, 37, 41].indexOf(v);
    if (j1 >= 0) return S(1, 0.1 + j1 * 0.12);
    return S(2, 0.08 + [53, 61, 65, 73, 85, 89, 97].indexOf(v) * 0.125);
  };
  const tx = 100, cw = 100, rh = 66, ty = 140;
  const dimAt = S(3, 0.35);
  const strikeV = [25, 65, 85];
  const tags: [string, string][] = [[T`25=5\times5`, '25'], [T`65=5\times13`, '65'], [T`85=5\times17`, '85']];
  return (
    <>
      <Label x={30} y={ty} start={S(0, 0.3)} size={40} color={MUT} weight={900}>m \ k</Label>
      {[1, 2, 3, 4, 5, 6, 7, 8].map((k) => <Label key={k} x={tx + 70 + (k - 1) * cw + cw / 2} y={ty} center start={S(0, 0.3)} size={44} color={MUT} weight={900}>{k}</Label>)}
      {[2, 3, 4, 5, 6, 7, 8, 9].map((m, r) => <Label key={m} x={tx + 18} y={ty + 64 + r * rh + 8} start={S(0, 0.3)} size={44} color={MUT} weight={900}>{m}</Label>)}
      <Ov>
        <g opacity={ease(f, S(0, 0.3), 12)}>
          {[2, 3, 4, 5, 6, 7, 8, 9].map((m, r) => Array.from({ length: m - 1 }, (_, c) => (
            <rect key={`${m}-${c}`} x={tx + 70 + c * cw + 4} y={ty + 64 + r * rh + 4} width={cw - 8} height={rh - 8} rx={12} fill="#fff" stroke={C.line} strokeWidth={2} />
          )))}
        </g>
      </Ov>
      {PAIRS.map(([m, k]) => {
        const v = m * m + k * k;
        const st = tm(v);
        const dim = strikeV.includes(v) && f >= dimAt;
        return (
          <Label key={`${m}-${k}`} x={tx + 70 + (k - 1) * cw + cw / 2} y={ty + 64 + (m - 2) * rh + 8} center start={st} size={46} color={dim ? MUT : C.ink} weight={900}>{v}</Label>
        );
      })}
      {/* sorted strip */}
      {VALS.map((v, i) => {
        const x = 1130 + (i % 7) * 108, y = 170 + Math.floor(i / 7) * 92;
        const st = tm(v);
        const struck = strikeV.includes(v) && f >= S(3, 0.35);
        const boxed = !strikeV.includes(v) && f >= S(4, 0.2);
        return (
          <div key={v}>
            <Label x={x} y={y} start={st} size={48} color={struck ? MUT : C.ink} weight={900} w={96}>
              <div style={{ width: 96, height: 68, boxSizing: 'border-box', border: `5px solid ${boxed ? GRN : struck ? C.line : C.line}`, background: boxed ? C.primarySoft : '#fff', borderRadius: 16, textAlign: 'center', lineHeight: '58px', position: 'relative' }}>
                {v}
                {struck && <div style={{ position: 'absolute', left: 6, right: 6, top: 28, height: 6, background: RED, borderRadius: 3, transform: 'rotate(-12deg)' }} />}
              </div>
            </Label>
          </div>
        );
      })}
      {tags.map(([t, v], i) => <Eq key={v} x={1130} y={400 + i * 84} tex={t} start={S(3, 0.4 + i * 0.1)} size={52} />)}
      <Label x={1130} y={690} start={S(4, 0.3)} size={46} color={GRN} weight={900}>11 base numbers, all prime</Label>
    </>
  );
};

// ---------- sol1-count ----------
const PRIMES11 = [5, 13, 17, 29, 37, 41, 53, 61, 73, 89, 97];
const buildShades = (S: (i: number, t?: number) => number, idxs: number[], ts: number[][], steps: number[]): Shade[] => {
  const nc = PRIMES11.map((p) => mult(p)); // full lists: 65 and 85 carry two colours
  const out: Shade[] = [];
  // groups: 5, 13, 17, 29, 37, 41, then the last five primes (one cell each, staggered)
  const groups: [number[], string, number, number][] = [
    [nc[0], famColor(5), S(idxs[0], ts[0][0]), steps[0]],
    [nc[1], famColor(13), S(idxs[1], ts[1][0]), 8],
    [nc[2], famColor(17), S(idxs[2], ts[2][0]), 8],
    [nc[3], famColor(29), S(idxs[3], ts[3][0]), 8],
    [nc[4], famColor(37), S(idxs[4], ts[4][0]), 8],
    [nc[5], famColor(41), S(idxs[5], ts[5][0]), 8],
    [[53, 61, 73, 89, 97], TEAL, S(idxs[6], ts[6][0]), Math.round((S(idxs[6], 0.9) - S(idxs[6], ts[6][0])) / 5)],
  ];
  groups.forEach(([cells, color, start, step]) => out.push({ cells, color, start, step }));
  return out;
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const rowY = (k: number) => 140 + k * 68;
  const rows: [string, string, string, number][] = [
    ['5', GRN, T`20\text{ multiples}`, S(1, 0.14)],
    ['13', VIO, T`7\text{ multiples}`, S(1, 0.46)],
    ['17', AMB, T`5\text{ multiples}`, S(1, 0.76)],
    ['29', TEAL, T`3\text{ multiples}`, S(2, 0.2)],
    ['37', TEAL, T`2\text{ multiples}`, S(2, 0.52)],
    ['41', TEAL, T`2\text{ multiples}`, S(2, 0.8)],
    ['53 61 73 89 97', TEAL, T`1\text{ each}`, S(3, 0.5)],
  ];
  const shades = buildShades(S, [1, 1, 1, 2, 2, 2, 3], [[0.05], [0.38], [0.68], [0.12], [0.5], [0.75], [0.5]], [Math.round((0.3 * scene.lines[1].frames) / 20)]);
  return (
    <>
      <Grid shades={shades} rings={[{ n: 65, start: S(5, 0.25), end: S(7, 0.9) }, { n: 85, start: S(6, 0.25), end: S(7, 0.9) }]} />
      {rows.map(([lab, col, tex, st], k) => <PRow key={k} x={80} y={rowY(k)} start={st} color={col} label={lab} tex={tex} />)}
      <Eq x={80} y={680} tex={T`20+7+5+3+2+2+5=44`} start={S(4, 0.3)} end={S(8, 0)} size={58} />
      <Eq x={640} y={170} tex={T`65=5\times13`} start={S(5, 0.45)} size={48} color={RED} />
      <Eq x={640} y={250} tex={T`85=5\times17`} start={S(6, 0.4)} size={48} color={RED} />
      <Eq x={620} y={350} tex={T`5\times29=145>100`} start={S(7, 0.2)} size={48} />
      <Eq x={620} y={430} tex={T`13\times17=221>100`} start={S(7, 0.55)} size={48} />
      <Eq x={80} y={680} tex={T`44-2=42`} start={S(8, 0.25)} end={S(9, 0)} size={64} color={OK} />
      <Badge x={1000} y={730} r={110} value="D 42" start={S(8, 0.78)} />
      <Chime start={at(scene, 8, 1) - 2} />
      <Eq x={80} y={680} tex={T`100-42=58`} start={S(9, 0.25)} size={64} />
      <Pill2 x={1190} y={105} start={S(9, 0.15)} color={OK} text="Work 42" hide />
      <Pill2 x={1500} y={105} start={S(9, 0.25)} color={RED} text="Fail 58" grow />
    </>
  );
};

const Pill2: React.FC<{ x: number; y: number; start: number; color: string; text: string; grow?: boolean; hide?: boolean }> = ({ x, y, start, color, text, grow }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const g = grow ? 0.75 + 0.25 * ease(f, start + 6, 20) : 1;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start) * g})`, transformOrigin: '0 0', background: color, color: '#fff', borderRadius: 999, padding: '4px 32px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{text}</div>;
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const px = (i: number) => 100 + i * 158;
  const nc = newCells(PRIMES11);
  const shades: Shade[] = [
    { cells: nc[0], color: GRN, start: S(4, 0.35), step: 4 },
    { cells: nc[1], color: VIO, start: S(5, 0.3), step: 8 },
    { cells: nc[2], color: AMB, start: S(6, 0.3), step: 8 },
    { cells: nc[3], color: TEAL, start: S(7, 0.05), step: 8 },
    { cells: nc[4], color: TEAL, start: S(7, 0.2), step: 8 },
    { cells: nc[5], color: TEAL, start: S(7, 0.35), step: 8 },
    { cells: [53, 61, 73, 89, 97], color: TEAL, start: S(7, 0.55), step: 14 },
  ];
  const rows: [string, string, string, number][] = [
    ['5', GRN, T`+20`, S(4, 0.4)],
    ['13', VIO, T`+6`, S(5, 0.35)],
    ['17', AMB, T`+4`, S(6, 0.35)],
    ['29', TEAL, T`+3`, S(7, 0.08)],
    ['37', TEAL, T`+2`, S(7, 0.24)],
    ['41', TEAL, T`+2`, S(7, 0.38)],
    ['53 61 73 89 97', TEAL, T`+1\text{ each}`, S(7, 0.6)],
  ];
  const first = S(4, 0) - 8;
  return (
    <>
      <Win from={0} to={first}>
        {PRIMES11.map((p, i) => (
          <div key={p}>
            <Label x={px(i)} y={200} start={S(0, 0.25 + i * 0.05)} size={56} color={C.ink} weight={900} w={130}>
              <div style={{ width: 130, height: 84, boxSizing: 'border-box', background: '#fff', border: `5px solid ${famColor(p)}`, borderRadius: 20, textAlign: 'center', lineHeight: '74px' }}>{p}</div>
            </Label>
            <Label x={px(i) + 65} y={305} center start={S(1, 0.15 + i * 0.06)} size={48} color={OK} weight={900}>R 1</Label>
          </div>
        ))}
        <Chip x={960} y={105} center start={S(1, 0.05)} color={GRN} size={48}>÷ 4</Chip>
        <Eq x={140} y={395} tex={T`5=4+1`} start={S(1, 0.5)} size={56} />
        <Eq x={620} y={395} tex={T`13=12+1`} start={S(1, 0.62)} size={56} />
        <Eq x={1120} y={395} tex={T`17=16+1`} start={S(1, 0.74)} size={56} />
        <Eq x={1560} y={395} tex={T`\dots`} start={S(1, 0.86)} size={56} />
        <Box x={100} y={490} w={1720} h={190} start={S(2, 0.25)} color={GRN}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 40px', textAlign: 'center', fontSize: 54, fontWeight: 900, lineHeight: 1.25 }}>
            <span><i>n</i> works ⇔ it has a prime factor that leaves remainder 1 when divided by 4</span>
          </div>
        </Box>
        {[3, 7, 11].map((p, i) => (
          <div key={p}>
            <Label x={140 + i * 470} y={720} start={S(3, 0.2 + i * 0.12)} size={56} color={C.ink} weight={900} w={130}>
              <div style={{ width: 130, height: 84, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 20, textAlign: 'center', lineHeight: '74px' }}>{p}</div>
            </Label>
            <Label x={300 + i * 470} y={728} start={S(3, 0.25 + i * 0.12)} size={52} color={RED} weight={900}>R 3</Label>
          </div>
        ))}
        <Label x={1500} y={735} start={S(3, 0.7)} size={42} color={RED} weight={900}>no triangle alone</Label>
      </Win>
      <Grid from={first} shades={shades} rings={[
        { n: 65, start: S(5, 0.35), end: S(6, 0), color: AMB, pulse: true },
        { n: 85, start: S(6, 0.4), end: S(7, 0), color: AMB, pulse: true },
      ]} />
      <Win from={first} to={S(9, 0)}>
        {rows.map(([lab, col, tex, st], k) => <PRow key={k} x={80} y={140 + k * 68} start={st} color={col} label={lab} tex={tex} />)}
        <Label x={640} y={170} start={S(5, 0.45)} end={S(6, 0)} size={44} color={AMB} weight={900}>65 is already shaded</Label>
        <Label x={640} y={170} start={S(6, 0.5)} end={S(7, 0)} size={44} color={AMB} weight={900}>85 is already shaded</Label>
        <Eq x={80} y={680} tex={T`20+6+4+3+2+2+5=42`} start={S(8, 0.3)} size={58} />
        <Chip x={80} y={765} start={S(8, 0.65)} color={OK} size={44}>same answer ✓</Chip>
      </Win>
      <Box x={80} y={170} w={1020} h={170} start={S(9, 0.35)} color={VIO}>
        <div style={{ position: 'absolute', left: 30, top: 14, fontSize: 56, fontWeight: 900, color: VIO }}>Recipe table</div>
        <div style={{ position: 'absolute', left: 30, top: 92, fontSize: 46, fontWeight: 700 }}>finds the base numbers</div>
      </Box>
      <Box x={80} y={400} w={1020} h={170} start={S(9, 0.6)} color={GRN}>
        <div style={{ position: 'absolute', left: 30, top: 14, fontSize: 56, fontWeight: 900, color: GRN }}>Prime rule</div>
        <div style={{ position: 'absolute', left: 30, top: 92, fontSize: 46, fontWeight: 700 }}>skip the table</div>
      </Box>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to?: number; title: string; children: React.ReactNode }> = ({ from, to = INF, title, children }) => (
  <Win from={from} to={to}>
    <Box x={150} y={250} w={1620} h={540} start={from} color={RED}>
      <div style={{ position: 'absolute', left: 40, top: 16, fontSize: 56, fontWeight: 900, color: RED }}>{title}</div>
    </Box>
    {children}
  </Win>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const bounds = [S(0, 0), S(1, 0), S(2, 0), S(4, 0)];
  const red = f < bounds[1] ? 0 : f < bounds[2] ? 1 : f < bounds[3] ? 2 : 4;
  const keep = [5, 13, 17, 29, 37, 41];
  const miss = [53, 61, 73, 89, 97];
  const chip = (v: number, x: number, y: number, st: number, color: string) => (
    <Label key={v} x={x} y={y} start={st} size={48} color={color} weight={900} w={96}>
      <div style={{ width: 96, height: 68, boxSizing: 'border-box', border: `5px solid ${color}`, background: '#fff', borderRadius: 16, textAlign: 'center', lineHeight: '58px' }}>{v}</div>
    </Label>
  );
  return (
    <>
      <ChoiceRow x={470} y={125} show={() => -99} red={red} ok={3} />
      <TrapCard from={S(0, 0)} to={S(1, 0)} title="A · 11">
        <Tri ox={260} oy={720} u={64} a={4} b={3} la="8" lb="6" lc="10" lcColor={GRN} fs={48} from={S(0, 0.45)} />
        <Label x={760} y={350} start={S(0, 0.15)} size={50} color={RED} weight={900}>only the 11 primes</Label>
        <Eq x={760} y={450} tex={T`6^2+8^2=10^2`} start={S(0, 0.55)} size={56} />
        <Label x={760} y={580} start={S(0, 0.7)} size={46} color={OK} weight={900}>10 is not prime, but it works ✓</Label>
      </TrapCard>
      <TrapCard from={S(1, 0)} to={S(2, 0)} title="B · 20">
        <Label x={420} y={350} start={S(1, 0.15)} size={50} color={RED} weight={900} w={600}>only the multiples of 5</Label>
        <Tri ox={480} oy={722} u={24} a={5} b={12} la="5" lb="12" lc="13" lcColor={RED} fs={46} from={S(1, 0.4)} />
        <Label x={720} y={560} start={S(1, 0.7)} size={46} color={RED} weight={900} w={440}>13 works too, but it is missed</Label>
        <Grid x0={1230} y0={330} cell={44} nums={false} shades={[{ cells: mult(5), color: GRN, start: S(1, 0.1), step: 4 }]} />
      </TrapCard>
      <TrapCard from={S(2, 0)} to={S(4, 0)} title="C · 37">
        {keep.map((v, i) => chip(v, 220 + i * 126, 380, S(2, 0.1 + i * 0.07), C.ink))}
        <Label x={220} y={480} start={S(2, 0.55)} size={46} color={RED} weight={900}>table stops at 50</Label>
        {miss.map((v, i) => chip(v, 220 + (6 + i) * 126, 380, S(3, 0.15 + i * 0.1), RED))}
        <Ov>{f >= S(2, 0.5) && <line x1={220 + 6 * 126 - 14} y1={360} x2={220 + 6 * 126 - 14} y2={470} stroke={RED} strokeWidth={6} strokeDasharray="12 8" />}</Ov>
        <Label x={220 + 6 * 126} y={480} start={S(3, 0.55)} size={46} color={RED} weight={900}>missing: 5 numbers</Label>
        <Eq x={220} y={600} tex={T`42-5=37`} start={S(3, 0.6)} size={72} color={RED} />
      </TrapCard>
      <TrapCard from={S(4, 0)} title="E · 44">
        <Eq x={260} y={340} tex={T`20+7+5+3+2+2+5=44`} start={S(4, 0.15)} size={64} />
        {[[65, 'multiple of 5 and 13', 0], [85, 'multiple of 5 and 17', 1]].map(([v, txt, i]) => (
          <div key={String(v)}>
            {chip(v as number, 260, 480 + (i as number) * 120, S(4, 0.4 + (i as number) * 0.2), C.ink)}
            {chip(v as number, 380, 480 + (i as number) * 120, S(4, 0.5 + (i as number) * 0.2), RED)}
            <Label x={520} y={490 + (i as number) * 120} start={S(4, 0.5 + (i as number) * 0.2)} size={44} color={C.ink} weight={800}>{txt as string}: counted twice</Label>
          </div>
        ))}
        <Label x={260} y={680} start={S(4, 0.8)} size={52} color={OK} weight={900}>remove the doubles!</Label>
        <Ov>{[0, 1].map((i) => f >= S(4, 0.78) && <line key={i} x1={388} y1={510 + i * 120} x2={470} y2={494 + i * 120} stroke={RED} strokeWidth={7} strokeLinecap="round" />)}</Ov>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VariantCard: React.FC<{ start: number; fig?: boolean }> = ({ start, fig = true }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 190, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '32px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, start, 12) }}>
        For how many <i>n</i> from <span style={{ color: VIO, fontWeight: 900 }}>1 to 70</span> is there a right triangle with whole-number sides and hypotenuse <i>n</i>?
      </div>
      {fig && <Tri ox={1430} oy={480} u={80} lc="n" fs={60} from={start} />}
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => <VariantCard start={at(scene, 0, 0.05)} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={-99} fig={false} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const ps = [5, 13, 17, 29, 37, 41, 53, 61];
  const cs = [14, 5, 4, 2, 1, 1, 1, 1];
  const px = (i: number) => 110 + i * 215;
  const st = (i: number) => (i < 6 ? S(0, 0.25 + i * 0.11) : S(1, 0.2 + (i - 6) * 0.3));
  return (
    <>
      <Label x={110} y={125} start={S(0, 0.1)} size={42} color={MUT} weight={900}>n up to 70</Label>
      {ps.map((p, i) => (
        <div key={p}>
          <Label x={px(i)} y={190} start={st(i)} size={56} color={C.ink} weight={900} w={130}>
            <div style={{ width: 130, height: 84, boxSizing: 'border-box', background: '#fff', border: `5px solid ${famColor(p)}`, borderRadius: 20, textAlign: 'center', lineHeight: '74px' }}>{p}</div>
          </Label>
          <Label x={px(i) + 65} y={300} center start={S(2, 0.22 + i * 0.07)} size={56} color={famColor(p)} weight={900}>{cs[i]}</Label>
        </div>
      ))}
      <Chip x={960} y={415} center start={S(1, 0.7)} color={GRN} size={46}>8 base primes</Chip>
      <Eq x={110} y={500} tex={T`14+5+4+2+1+1+1+1=29`} start={S(2, 0.8)} size={60} />
      <Chip x={110} y={595} start={S(3, 0.15)} color={RED} size={46} soft>65 counted twice</Chip>
      <Chip x={720} y={595} start={S(3, 0.35)} color={RED} size={46} soft><span style={{ textDecoration: 'line-through' }}>85</span> &gt; 70: out</Chip>
      <Eq x={110} y={700} tex={T`29-1=28`} start={S(3, 0.5)} size={70} color={OK} />
      <Badge x={1500} y={720} r={105} value="28" start={S(3, 0.86)} />
      <Chime start={at(scene, 3, 1) - 2} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const sc = lerp(1, 2, ease(f, S(0, 0.3), 40));
  const big = sc >= 1.5;
  const boxes: [string, string, number][] = [['base primes', VIO, 0.1], ['count multiples', GRN, 0.35], ['no doubles', RED, 0.6]];
  return (
    <>
      <Tri ox={300} oy={520} u={50} a={4 * sc} b={3 * sc} la={big ? '8' : '4'} lb={big ? '6' : '3'} lc={big ? '10' : '5'} ghost={sc > 1.03} fs={48} />
      <Label x={1000} y={250} start={S(0, 0.5)} size={56} weight={900}>scale up a basic triangle</Label>
      {boxes.map(([t, col, tt], i) => (
        <div key={t}>
          <Box x={110 + i * 600} y={640} w={500} h={140} start={S(1, tt)} color={col}>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>{t}</div>
          </Box>
          {i < 2 && <Label x={620 + i * 600} y={660} start={S(1, tt + 0.1)} size={80} color={MUT} weight={900}>→</Label>}
        </div>
      ))}
      <SignOff start={S(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-scale': Sol1Scale,
  'sol1-recipe': Sol1Recipe,
  'sol1-table': Sol1Table,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): big 3-4-5 shaped triangle with "n", a neutral 10x10 grid. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['More Yes,', <span key="u" style={{ color: RED }}>or No?</span>]}>
    <svg width={680} height={600} viewBox="0 0 680 600" style={{ display: 'block' }}>
      <polygon points="20,560 400,560 20,275" fill="rgba(12,194,129,0.16)" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
      <polyline points="48,560 48,532 20,532" fill="none" stroke={C.ink} strokeWidth={6} />
      <text x={300} y={380} fontSize={130} fontWeight={900} fill={VIO} textAnchor="middle" fontFamily="inherit" fontStyle="italic">n</text>
      {Array.from({ length: 100 }, (_, i) => {
        const r = Math.floor(i / 10), c = i % 10;
        return <rect key={i} x={380 + c * 29} y={20 + r * 29} width={25} height={25} rx={5} fill="#fff" stroke="#c9cfdc" strokeWidth={2.5} />;
      })}
      <text x={530} y={190} fontSize={150} fontWeight={900} fill={MUT} textAnchor="middle" fontFamily="inherit" opacity={0.55}>?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
