import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-digits-hide-integer-roots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PA = '#7b61ff'; // digit a
const PB = '#0cc281'; // digit b
const PC = '#d97706'; // digit c
const INK = '#333333';
const RED = '#ef4343';
const OK = '#21c45d';
const GREY = '#c3c8d4';
const FAINT = '#c9bfff';

// ---------- helpers ----------
const T = (tex: string, size = 56, color?: string) => <Tex tex={tex} size={size} color={color} />;
const col = (c: string, s: string) => `\\textcolor{${c}}{${s}}`;
const a_ = col(PA, 'a');
const b_ = col(PB, 'b');
const c_ = col(PC, 'c');

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Absolute box that fades in at `s` (and out at `e`), rising from `dy` px below. */
const P: React.FC<{ x: number; y: number; s: number; e?: number; w?: number; dy?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s, e, w, dy = 24, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 14);
  const o = e === undefined ? 1 : 1 - ease(f, e, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? undefined : 'nowrap', opacity: p * o, transform: `translateY(${(1 - p) * dy}px)`, ...style }}>
      {children}
    </div>
  );
};

const OkIcon: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={OK} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const NoIcon: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);
const Eq: React.FC<{ x: number; y: number; s: number; e?: number; tex: string; ok?: boolean; size?: number; color?: string }> = ({ x, y, s, e, tex, ok, size = 56, color }) => (
  <P x={x} y={y} s={s} e={e}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
      {T(tex, size, color)}
      {ok === true && <OkIcon />}
      {ok === false && <NoIcon />}
    </div>
  </P>
);
const Note: React.FC<{ x: number; y: number; s: number; e?: number; w?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, s, e, w = 700, size = 40, color = INK, children }) => (
  <P x={x} y={y} s={s} e={e} w={w} style={{ fontSize: size, fontWeight: 800, color, lineHeight: 1.25 }}>{children}</P>
);
const Tag: React.FC<{ x: number; y: number; s: number; e?: number; bg: string; size?: number; children: React.ReactNode }> = ({ x, y, s, e, bg, size = 40, children }) => (
  <P x={x} y={y} s={s} e={e}>
    <div style={{ background: bg, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900 }}>{children}</div>
  </P>
);
const Card: React.FC<{ x: number; y: number; w: number; s: number; e?: number; border?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, s, e, border = 'transparent', children, style }) => (
  <P x={x} y={y} s={s} e={e} w={w} style={{ background: C.card, borderRadius: 28, padding: '24px 40px', border: `6px solid ${border}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', boxSizing: 'border-box', ...style }}>{children}</P>
);

// ---------- digit tiles (the recurring object) ----------
const COLS = [PA, PB, PC];
const Tile: React.FC<{ d: string; color: string; size: number; s: number; red?: boolean }> = ({ d, color, size, s, red }) => {
  const f = useCurrentFrame();
  const k = pop(f, s, 30);
  const cc = red ? RED : color;
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.16, background: C.card, border: `${Math.max(6, size * 0.055)}px solid ${cc}`, color: cc, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * (d.length > 1 ? 0.5 : 0.62), fontWeight: 900, transform: `scale(${k})`, opacity: Math.min(1, k * 2), boxShadow: '0 6px 18px rgba(30,40,80,0.10)' }}>
      {d}
    </div>
  );
};
const Tiles: React.FC<{ x: number; y: number; digits: string[]; size?: number; s: number | number[]; e?: number; red?: number }> = ({ x, y, digits, size = 150, s, e, red }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: e === undefined ? 1 : 1 - ease(f, e, 10) }}>
      {digits.map((d, i) => (
        <Tile key={i} d={d} color={COLS[i]} size={size} s={Array.isArray(s) ? s[i] : s + i * 4} red={red === i} />
      ))}
    </div>
  );
};

// ---------- choices ----------
const ChoiceRow: React.FC<{ x: number; y: number; lit?: (i: number) => number; win?: { i: number; f: number }; bad?: { i: number; f: number }[]; s?: number; size?: number }> = ({ x, y, lit, win: w, bad, s = 0, size = 48 }) => {
  const f = useCurrentFrame();
  const items = ['19', '32', '44', '51', '90'];
  const p = ease(f, s, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: p }}>
      {items.map((v, i) => {
        const isLit = lit && f >= lit(i);
        const isWin = w && w.i === i && f >= w.f;
        const isBad = bad?.some((b) => b.i === i && f >= b.f);
        return (
          <div key={i} style={{ background: isWin ? OK : isBad ? 'rgba(239,67,67,0.14)' : isLit ? C.violetSoft : C.card, color: isWin ? '#fff' : INK, border: `5px solid ${isWin ? OK : isBad ? RED : isLit ? PA : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: isWin ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- starter table (sol2-list, variant-a) ----------
const STARTERS: { lab: string; cells: number[] }[] = [
  { lab: '10 ×', cells: [100, 110, 120, 130, 140, 150, 160, 170, 180, 190] },
  { lab: '11 ×', cells: [121, 132, 143, 154, 165, 176, 187, 198] },
  { lab: '12 ×', cells: [144, 156, 168] },
  { lab: '13 ×', cells: [169] },
];
const SX = 310;
const SY = 150;
type Mark1 = { f: number; set: number[]; mode: 'only' | 'fade' };
const Starters: React.FC<{ appear?: (row: number, j: number) => number; counts: { row: number; text: string; s: number; e?: number }[]; marks?: Mark1[]; labelAt?: number }> = ({ appear = () => -999, counts, marks = [], labelAt = -999 }) => {
  const f = useCurrentFrame();
  const only = [...marks].filter((m) => m.mode === 'only' && f >= m.f).pop();
  const faded = (v: number) => marks.some((m) => m.mode === 'fade' && f >= m.f && m.set.includes(v));
  return (
    <>
      {STARTERS.map((r, i) => (
        <div key={i}>
          <P x={160} y={SY + 85 * i + 8} s={labelAt === -999 ? (appear(i, 0) < -900 ? -999 : appear(i, 0) - 4) : labelAt} style={{ fontSize: 46, fontWeight: 900, color: PA, width: 130 }}>{r.lab}</P>
          {r.cells.map((v, j) => {
            const s = appear(i, j);
            const fd = faded(v);
            const on = only?.set.includes(v) && !fd;
            const o = ease(f, s, 8) * (fd ? 0.14 : only && !on ? 0.25 : 1);
            return (
              <div key={v} style={{ position: 'absolute', left: SX + 125 * j, top: SY + 85 * i, width: 116, height: 64, borderRadius: 16, background: on ? C.primarySoft : C.card, border: `5px solid ${on ? PB : C.line}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 800, color: INK, opacity: o, transform: `scale(${on ? 1 + 0.06 * Math.sin((f - (only?.f ?? 0)) / 5) : 1})` }}>
                {v}
              </div>
            );
          })}
        </div>
      ))}
      {counts.map((c, k) => (
        <P key={k} x={SX + 1250 + 30} y={SY + 85 * c.row + 4} s={c.s} e={c.e} style={{ fontSize: 48, fontWeight: 900, color: PB }}>{c.text}</P>
      ))}
    </>
  );
};
const rowAppear = (i: number, s0: number, s1: number) => (row: number, j: number) => (row === i ? s0 + ((s1 - s0) * j) / Math.max(1, STARTERS[i].cells.length - 1) : -999);
const TY = [505, 572, 639, 706]; // tally rows

// ================= scenes =================
const Intro: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const eq = `{\\color{${FAINT}}1}x^2 + ${col(PB, '5')}x + ${col(PC, '6')} = 0`;
  return (
    <>
      <P x={330} y={380} s={0} dy={0} style={{ fontWeight: 900 }}>{T('12 \\times 13 =', 100)}</P>
      <Tiles x={960} y={345} digits={['1', '5', '6']} size={150} s={[0, 3, 6]} />
      <P x={460} y={610} s={c(0, 0.55)} dy={-160}>{T(eq, 100)}</P>
      <P x={1500} y={560} s={c(0, 0.72)} style={{ fontSize: 120, fontWeight: 900, color: PA }}>?</P>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tiles x={140} y={135} digits={['a', 'b', 'c']} size={120} s={[0, 4, 8]} />
      <P x={640} y={150} s={0}>
        <Mark on={c(1, 0.2)}>{T(`${a_}x^2 + ${b_}x + ${c_} = 0`, 88)}</Mark>
      </P>
      <Card x={140} y={330} w={1640} s={0}>
        <div style={{ fontSize: 54, fontWeight: 700, lineHeight: 1.5 }}>
          A three-digit number has digits a, b, c in that order. For how many such numbers are <Mark on={c(1, 0.6)}>both roots integers</Mark>?{' '}
          <Mark on={c(2, 0.15)}>(They may be equal.)</Mark>
        </div>
      </Card>
      <ChoiceRow x={330} y={680} lit={(i) => c(3, 0.12 + 0.19 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const eq = `{\\color{${FAINT}}1}x^2 + ${col(PB, '5')}x + ${col(PC, '6')} = 0`;
  const rng = (x: number, k: number, d: string, txt: string, s: number) => (
    <P x={x} y={690} s={s}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, background: C.card, borderRadius: 24, padding: '12px 28px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
        <div style={{ width: 84, height: 84, borderRadius: 14, border: `6px solid ${COLS[k]}`, color: COLS[k], fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>{d}</div>
        <span style={{ fontSize: 50, fontWeight: 800 }}>{txt}</span>
      </div>
    </P>
  );
  return (
    <>
      <Tiles x={140} y={135} digits={['1', '5', '6']} size={120} s={0} />
      <P x={680} y={165} s={c(0, 0.35)} dy={-100}>{T(eq, 90)}</P>
      <Eq x={140} y={330} s={c(1, 0.35)} tex="(-2)^2 + 5(-2) + 6 = 4 - 10 + 6 = 0" ok size={52} />
      <Eq x={140} y={430} s={c(1, 0.6)} tex="(-3)^2 + 5(-3) + 6 = 9 - 15 + 6 = 0" ok size={52} />
      <P x={140} y={545} s={c(1, 0.1)}>{T('\\text{roots } {-2} \\text{ and } {-3}', 64)}</P>
      <Tag x={1180} y={565} s={c(1, 0.8)} bg={OK}>156 counts ✓</Tag>
      {rng(140, 0, 'a', '1 to 9', c(2, 0.3))}
      {rng(700, 1, 'b', '0 to 9', c(2, 0.55))}
      {rng(1260, 2, 'c', '0 to 9', c(2, 0.8))}
    </>
  );
};

const QCard: React.FC<{ s: number; size?: number; x?: number; y?: number; w?: number }> = ({ s, size = 44, x = 80, y = 120, w = 1060 }) => (
  <Card x={x} y={y} w={w} s={s} style={{ padding: '20px 36px' }}>
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
      Digits <span style={{ color: PA }}>a</span>, <span style={{ color: PB }}>b</span>, <span style={{ color: PC }}>c</span> make a three-digit number. For how many numbers are both roots of {T(`${a_}x^2 + ${b_}x + ${c_} = 0`, size)} integers (equal allowed)?
    </div>
  </Card>
);

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard s={0} />
    <ChoiceRow x={80} y={520} size={44} />
    <Countdown scene={scene} seconds={5} x={1500} y={560} tick={TICK} />
  </>
);

const NumLine: React.FC<{ s: number; strikeAt: number; dotsAt: number }> = ({ s, strikeAt, dotsAt }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      <g opacity={ease(f, s, 12)}>
        <line x1={140} y1={500} x2={1000} y2={500} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <line x1={640} y1={478} x2={640} y2={522} stroke={INK} strokeWidth={6} />
        <text x={640} y={575} fill={INK} fontFamily={NUNITO} fontWeight={800} fontSize={44} textAnchor="middle">0</text>
        <text x={820} y={575} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={40} textAnchor="middle">positive</text>
        <text x={390} y={575} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={40} textAnchor="middle">negative</text>
      </g>
      <g opacity={ease(f, strikeAt, 10)}>
        <rect x={650} y={488} width={350} height={24} rx={12} fill={RED} opacity={0.85} />
        <path d="M 790 430 L 850 470 M 850 430 L 790 470" stroke={RED} strokeWidth={9} strokeLinecap="round" />
      </g>
      {[300, 480].map((x, i) => (
        <circle key={i} cx={x} cy={500} r={ease(f, dotsAt + i * 12, 10) * 17} fill={PA} />
      ))}
    </Stage>
  );
};

const S1Signs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const term = (tex: string, ann: string, color: string, s: number) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {T(tex, 80)}
      <div style={{ height: 60, opacity: ease(f, s, 10), color, fontWeight: 900 }}>{T(ann, 52, color)}</div>
    </div>
  );
  return (
    <>
      <P x={140} y={130} s={0}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
          {term(`${a_}x^2`, '> 0', RED, c(1, 0.3))}
          {T('+', 80)}
          {term(`${b_}x`, '\\ge 0', INK, c(1, 0.45))}
          {T('+', 80)}
          {term(`${c_}`, '\\ge 0', INK, c(1, 0.6))}
          {T('= 0', 80)}
        </div>
      </P>
      <P x={140} y={320} s={c(1, 0.75)}>{T('\\text{total} > 0 \\text{, not } 0', 56, RED)}</P>
      <NumLine s={c(0, 0.05)} strikeAt={c(1, 0.8)} dotsAt={c(2, 0.3)} />
      <P x={760} y={390} s={c(0, 0.3)} e={c(1, 0.7)} style={{ fontSize: 110, fontWeight: 900, color: PA }}>?</P>
      <P x={290} y={395} s={c(2, 0.4)}>{T('-u', 56)}</P>
      <P x={470} y={395} s={c(2, 0.55)}>{T('-v', 56)}</P>
      <P x={140} y={660} s={c(2, 0.7)}>{T('u \\ge 0,\\; v \\ge 0', 60)}</P>
      <P x={1040} y={140} s={c(3, 0.15)}>{T(`${a_}(x + u)(x + v) = 0`, 72)}</P>
      <P x={1040} y={290} s={c(4, 0.1)}>{T(`= ${a_}x^2 + ${col(PB, 'a(u + v)')}x + ${col(PC, 'a\\,uv')}`, 54)}</P>
      <Eq x={1040} y={410} s={c(4, 0.5)} tex={`${b_} = ${col(PB, 'a(u + v)')}`} size={64} />
      <Eq x={1040} y={520} s={c(5, 0.1)} tex={`${c_} = ${col(PC, 'a \\cdot u \\cdot v')}`} size={64} />
      <P x={1040} y={650} s={c(5, 0.6)}>{T(`${a_} \\text{ divides } ${b_} \\text{ and } ${c_}`, 60)}</P>
    </>
  );
};

const ZR = [
  { a: 1, bs: '0  1  2  3  4  5  6  7  8  9', n: 10 },
  { a: 2, bs: '0  2  4  6  8', n: 5 },
  { a: 3, bs: '0  3  6  9', n: 4 },
  { a: 4, bs: '0  4  8', n: 3 },
  { a: 5, bs: '0 or 5', n: 2 },
  { a: 6, bs: '0 or 6', n: 2 },
  { a: 7, bs: '0 or 7', n: 2 },
  { a: 8, bs: '0 or 8', n: 2 },
  { a: 9, bs: '0 or 9', n: 2 },
];
const S1Zero: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const rowS = (i: number) => (i === 0 ? c(2, 0.15) : i < 4 ? c(3, 0.12 + 0.3 * (i - 1)) : c(4, 0.1 + 0.1 * (i - 4)));
  return (
    <>
      <Tiles x={140} y={135} digits={['a', 'b', '0']} size={110} s={0} />
      <P x={640} y={150} s={c(0, 0.05)} e={c(5, 0.5)}>{T(`${c_} = 0`, 70)}</P>
      <P x={140} y={290} s={c(0, 0.1)}>{T(`${a_}x^2 + ${b_}x = 0`, 64)}</P>
      <P x={140} y={380} s={c(0, 0.35)}>{T(`x(${a_}x + ${b_}) = 0`, 64)}</P>
      <P x={140} y={470} s={c(0, 0.65)}>{T('x = 0', 64)}</P>
      <P x={140} y={575} s={c(1, 0.3)}>{T(`${a_}x + ${b_} = 0 \\;\\Rightarrow\\; x = -\\dfrac{${b_}}{${a_}}`, 56)}</P>
      <Note x={140} y={700} s={c(1, 0.7)} w={780} size={40} color={PB}>b is a multiple of a (0 counts)</Note>
      <Note x={140} y={765} s={c(2, 0.6)} w={780} size={36} color={C.muted}>100: both roots are 0. Equal roots are fine.</Note>
      <P x={1000} y={120} s={c(2, 0.05)} style={{ fontSize: 40, fontWeight: 900, color: C.muted }}>
        <span style={{ display: 'inline-block', width: 100 }}>a</span>
        <span style={{ display: 'inline-block', width: 600 }}>b can be</span>count
      </P>
      {ZR.map((r, i) => (
        <P key={i} x={1000} y={185 + 62 * i} s={rowS(i)} style={{ fontSize: 42, fontWeight: 800, whiteSpace: 'pre' }}>
          <span style={{ display: 'inline-block', width: 100, color: PA, fontWeight: 900 }}>{r.a}</span>
          <span style={{ display: 'inline-block', width: 600, color: i < 4 ? INK : PB }}>{r.bs}</span>
          <span style={{ fontWeight: 900 }}>{r.n}</span>
        </P>
      ))}
      <Eq x={1330} y={500} s={c(4, 0.75)} tex="5 \times 2 = 10" size={48} color={PC} />
      <Eq x={1000} y={760} s={c(5, 0.15)} tex="10 + 5 + 4 + 3 + 10 = 32" size={56} />
      <Tag x={640} y={158} s={c(5, 0.55)} bg={PC} size={44}>c = 0: 32</Tag>
    </>
  );
};

const Chip: React.FC<{ x: number; y: number; s: number; u: number; v: number; bad?: boolean }> = ({ x, y, s, u, v, bad }) => (
  <P x={x} y={y} s={s} dy={10}>
    <div style={{ border: `5px solid ${bad ? RED : PA}`, background: C.card, borderRadius: 16, padding: '2px 8px', fontSize: 48, fontWeight: 800, color: bad ? RED : INK, whiteSpace: 'nowrap' }}>({u},{v})</div>
  </P>
);
const S1Nonzero: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const l9 = c(9, 0);
  const row = (x0: number, y: number, list: [number, number][], s0: number, s1: number) =>
    list.map(([u, v], i) => <Chip key={`${y}-${i}`} x={x0 + 138 * (i % 4)} y={y + 78 * Math.floor(i / 4)} u={u} v={v} s={s0 + ((s1 - s0) * i) / Math.max(1, list.length - 1)} />);
  const lab = (y: number, txt: string, s: number) => <P x={770} y={y + 4} s={s} style={{ fontSize: 44, fontWeight: 900, color: PA }}>{txt}</P>;
  const sums = f >= l9 - 2;
  return (
    <>
      <div style={{ opacity: 1 - ease(f, l9 - 10, 10) }}>
        <P x={140} y={140} s={c(0, 0.35)}>{T('c \\ne 0 \\Rightarrow u \\ge 1,\\; v \\ge 1', 52)}</P>
        <P x={140} y={215} s={c(0, 0.65)}>{T('u \\le v', 52)}</P>
        <Note x={140} y={285} s={c(0, 0.8)} w={600} size={34} color={C.muted}>same pair, other order = same number</Note>
        <P x={140} y={390} s={c(1, 0.35)}>{T(`${b_} = a(u + v) \\le 9`, 52)}</P>
        <P x={140} y={470} s={c(1, 0.6)}>{T(`${c_} = a\\,uv \\le 9`, 52)}</P>
        <Eq x={140} y={560} s={c(4, 0.1)} e={c(5, 0)} tex="2 \times 4 = 8" ok size={52} />
        <Eq x={140} y={640} s={c(4, 0.25)} e={c(5, 0)} tex="2 \times 5 = 10" ok={false} size={52} />
        <P x={140} y={720} s={c(4, 0.4)} e={c(5, 0)}>{T('u + v \\le 4,\\; uv \\le 4', 52)}</P>
        <Tiles x={140} y={560} digits={['4', '8', '4']} size={90} s={c(6, 0.3)} e={c(8, 0)} />
        <P x={140} y={665} s={c(6, 0.5)} e={c(8, 0)}>{T(`4x^2 + 8x + 4`, 48)}</P>
        <P x={140} y={735} s={c(6, 0.7)} e={c(8, 0)}>{T(`= 4(x + 1)(x + 1)`, 48)}</P>
        <Eq x={640} y={785} s={c(7, 0.1)} tex="5 \times (1 + 1) = 10" ok={false} size={48} />

        {lab(175, 'a = 1', c(1, 0.5))}
        {row(905, 175, [[1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 7], [1, 8]], c(2, 0.1), c(2, 0.7))}
        <Eq x={1470} y={253} s={c(2, 0.82)} e={c(4, 0)} tex="1 + 9 = 10" ok={false} size={48} />
        {row(905, 335, [[2, 2], [2, 3], [2, 4], [3, 3]], c(3, 0.1), c(3, 0.4))}
        <Eq x={905} y={475} s={c(3, 0.55)} e={c(4, 0)} tex="2 \times 5 = 10,\; 3 \times 4 = 12" size={50} color={RED} />
        <Eq x={905} y={420} s={c(3, 0.85)} tex="8 + 3 + 1 = 12" size={56} />

        {lab(530, 'a = 2', c(4, 0.3))}
        {row(905, 530, [[1, 1], [1, 2], [1, 3], [2, 2]], c(4, 0.5), c(4, 0.8))}
        <P x={1470} y={527} s={c(4, 0.9)} style={{ fontSize: 48, fontWeight: 800 }}>242 264 286 288</P>
        {lab(610, 'a = 3', c(5, 0.1))}
        {row(905, 610, [[1, 1], [1, 2]], c(5, 0.3), c(5, 0.55))}
        <P x={1470} y={607} s={c(5, 0.7)} style={{ fontSize: 48, fontWeight: 800 }}>363 396</P>
        {lab(690, 'a = 4', c(6, 0.1))}
        {row(905, 690, [[1, 1]], c(6, 0.2), c(6, 0.2))}
        <P x={1470} y={687} s={c(6, 0.7)} style={{ fontSize: 48, fontWeight: 800 }}>484</P>
        <P x={1300} y={772} s={c(7, 0.45)} style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>a = 6 to 9: also too big</P>

        <Tag x={1230} y={96} s={0} bg={PC} size={40}>c = 0: 32</Tag>
        <Tag x={970} y={96} s={c(8, 0.3)} bg={PB} size={40}>c ≠ 0: 19</Tag>
        <Eq x={140} y={580} s={c(8, 0.1)} tex="12 + 4 + 2 + 1 = 19" size={56} />
      </div>
      {sums && (
        <>
          <P x={380} y={190} s={l9 + 4}>{T('32 + 19', 150)}</P>
          <P x={1020} y={190} s={c(9, 0.42)}>{T('= 51', 150)}</P>
          <Confetti x={960} y={520} start={c(9, 0.78)} seed={7} />
          {pop(f, c(9, 0.75)) > 0 && (
            <div style={{ position: 'absolute', left: 660, top: 420, width: 600, height: 240, borderRadius: 120, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${pop(f, c(9, 0.75))})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
              51 · D
            </div>
          )}
          <Chime start={c(9, 1)} />
        </>
      )}
    </>
  );
};

const S2Ten: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const flip = ease(f, c(0, 0.6), 12);
  const l2 = c(2, 0);
  const l4 = c(4, 0);
  const x10 = `10^2 + 5 \\cdot 10 + 6`;
  return (
    <>
      <div style={{ opacity: 1 - ease(f, l2 - 8, 10) }}>
        <Tiles x={140} y={135} digits={['1', '5', '6']} size={120} s={0} />
        <P x={640} y={160} s={0}>{T('12 \\times 13 = 156', 84)}</P>
        <div style={{ position: 'absolute', left: 140, top: 330, opacity: 1 - flip }}>{T(`x^2 + ${col(PB, '5')}x + ${col(PC, '6')}`, 88)}</div>
        <div style={{ position: 'absolute', left: 140, top: 330, opacity: flip }}>{T(`${col(PA, '1')} \\cdot 10^2 + ${col(PB, '5')} \\cdot 10 + ${col(PC, '6')}`, 88)}</div>
        <div style={{ opacity: ease(f, c(1, 0.05), 12) }}>
          <P x={140} y={470} s={c(1, 0.05)}>{T(`${a_} \\cdot 10^2 + ${b_} \\cdot 10 + ${c_}`, 72)}</P>
          <P x={140} y={570} s={c(1, 0.4)}>{T(`= 100${a_} + 10${b_} + ${c_}`, 72)}</P>
          <Tiles x={140} y={690} digits={['a', 'b', 'c']} size={100} s={c(1, 0.7)} />
          <P x={520} y={712} s={c(1, 0.8)} style={{ fontSize: 48, fontWeight: 800 }}>the three-digit number itself</P>
        </div>
      </div>
      <div style={{ opacity: ease(f, l2 + 4, 10) * (1 - ease(f, l4 - 8, 10)) }}>
        <P x={140} y={220} s={l2 + 4} style={{ fontSize: 46, fontWeight: 900, color: C.muted }}>quadratic</P>
        <P x={500} y={195} s={l2 + 4}>{T(`${a_}(x + u)(x + v)`, 88)}</P>
        <P x={140} y={350} s={c(2, 0.4)} style={{ fontSize: 46, fontWeight: 900, color: C.muted }}>number</P>
        <P x={500} y={325} s={c(2, 0.4)}>{T(`${a_}(10 + u)(10 + v)`, 88)}</P>
        <P x={500} y={470} s={c(3, 0.1)}>{T('156 = (10 + 2)(10 + 3)', 76)}</P>
        <P x={500} y={575} s={c(3, 0.45)}>{T('u = 2,\\; v = 3', 66)}</P>
        <P x={500} y={670} s={c(3, 0.7)}>{T('\\text{roots } {-2} \\text{ and } {-3}', 60)}</P>
      </div>
      <P x={140} y={140} s={l4 + 4}>{T('12 \\times 15 = (10 + 2)(10 + 5)', 76)}</P>
      <Tiles x={140} y={300} digits={['1', '7', '10']} size={150} s={c(4, 0.35)} red={2} />
      <P x={140} y={470} s={c(4, 0.35)} w={520} style={{ fontSize: 40, fontWeight: 800, color: C.muted, lineHeight: 1.2 }}>
        hundreds · tens · units
      </P>
      <Eq x={700} y={320} s={c(4, 0.5)} tex="2 \times 5 = 10" ok={false} size={64} color={RED} />
      <P x={700} y={430} s={c(4, 0.6)} style={{ fontSize: 44, fontWeight: 900, color: RED }}>10 won't fit in one digit</P>
      <Note x={140} y={620} s={c(4, 0.8)} w={1300} size={38} color={INK}>
        Side note: 180 is x² + 8x, with roots 0 and −8, so it comes from 10 × 18.
      </Note>
    </>
  );
};

const S2List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const appear = (row: number, j: number) =>
    row === 0 ? rowAppear(0, c(0, 0.15), c(0, 0.85))(0, j)
      : row === 1 ? rowAppear(1, c(1, 0.05), c(1, 0.4))(1, j)
        : row === 2 ? rowAppear(2, c(1, 0.5), c(1, 0.8))(2, j)
          : c(2, 0.1);
  const marks: Mark1[] = [
    { f: c(4, 0.35), mode: 'only', set: [100, 110, 120, 130, 140, 121, 132, 143, 144] },
    { f: c(5, 0.05), mode: 'only', set: [100, 110, 120, 130, 121, 132] },
    { f: c(5, 0.55), mode: 'only', set: [100, 110, 120, 121] },
    { f: c(6, 0.15), mode: 'only', set: [100, 110] },
  ];
  const l8 = c(8, 0);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, l8 - 8, 10) }}>
        <Starters
          appear={appear}
          marks={f >= c(7, 0) ? [] : marks}
          counts={[
            { row: 0, text: '10', s: c(0, 0.9) }, { row: 1, text: '8', s: c(1, 0.42) },
            { row: 2, text: '3', s: c(1, 0.9) }, { row: 3, text: '1', s: c(2, 0.2) },
          ]}
        />
        <Eq x={SX} y={TY[0]} s={c(2, 0.55)} tex="10 + 8 + 3 + 1 = 22" size={56} color={PA} />
        <Eq x={SX} y={TY[1]} s={c(3, 0.55)} e={c(4, 0)} tex="2 \times 132 = 264" size={56} />
        <P x={SX + 700} y={TY[1] + 6} s={c(3, 0.2)} e={c(4, 0)} style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>number = a × starter</P>
        <Eq x={SX} y={TY[1]} s={c(4, 0.1)} tex="\times 2:\; \text{digits} \le 4 \;\to\; 9" size={50} />
        <Eq x={SX} y={TY[2]} s={c(5, 0.05)} tex="\times 3:\; \text{digits} \le 3 \;\to\; 6" size={50} />
        <Eq x={SX} y={TY[3]} s={c(5, 0.55)} tex="\times 4:\; \text{digits} \le 2 \;\to\; 4" size={50} />
        <Eq x={SX + 760} y={TY[1]} s={c(6, 0.15)} tex="\times 5 \text{ to } \times 9:\; \text{digits} \le 1" size={50} />
        <Eq x={SX + 760} y={TY[2]} s={c(6, 0.5)} tex="5 \times 2 = 10" size={50} />
        <Eq x={SX + 760} y={TY[3] - 6} s={c(7, 0.3)} tex="22 + 9 + 6 + 4 + 10 = 51" size={56} color={OK} />
        <Tag x={SX + 760} y={780} s={c(7, 0.6)} bg={OK} size={44}>51 · D</Tag>
      </div>
      <Card x={300} y={220} w={1300} s={c(8, 0.1)} border={PA}>
        <div style={{ fontSize: 56, fontWeight: 800 }}>Bigger coefficients</div>
        <div style={{ fontSize: 56, fontWeight: 900, color: PA }}>factor, then cases</div>
      </Card>
      <Card x={300} y={480} w={1300} s={c(8, 0.55)} border={PB}>
        <div style={{ fontSize: 56, fontWeight: 800 }}>a, b, c are digits</div>
        <div style={{ fontSize: 56, fontWeight: 900, color: PB }}>put in x = 10</div>
      </Card>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const ex = (i: number) => c(i, 0) - 6;
  return (
    <>
      <ChoiceRow x={330} y={125} win={{ i: 3, f: 0 }} bad={[{ i: 0, f: c(0, 0.1) }, { i: 1, f: c(1, 0.1) }, { i: 2, f: c(2, 0.1) }, { i: 4, f: c(3, 0.1) }]} />
      {/* A */}
      <Card x={200} y={290} w={1500} s={c(0, 0.15)} e={ex(1)} border={RED}>
        {T('19 = \\text{only } c \\ne 0', 64)}
      </Card>
      <Eq x={240} y={480} s={c(0, 0.5)} e={ex(1)} tex={`120:\\; x^2 + 2x = 0`} size={64} />
      <Eq x={240} y={590} s={c(0, 0.75)} e={ex(1)} tex="\text{roots } 0 \text{ and } {-2}" ok size={64} />
      {/* B */}
      <Card x={200} y={290} w={1500} s={c(1, 0.15)} e={ex(2)} border={RED}>
        {T('32 = \\text{only } c = 0', 64)}
      </Card>
      <Eq x={240} y={480} s={c(1, 0.5)} e={ex(2)} tex="156:\; x^2 + 5x + 6 = 0" size={64} />
      <P x={240} y={590} s={c(1, 0.75)} e={ex(2)} style={{ fontSize: 56, fontWeight: 900, color: RED }}>156 has c = 6, so it was missed</P>
      {/* C */}
      <Card x={200} y={290} w={1500} s={c(2, 0.15)} e={ex(3)} border={RED}>
        {T('44 = 32 + 12', 64)}
      </Card>
      <P x={240} y={450} s={c(2, 0.4)} e={ex(3)} style={{ fontSize: 50, fontWeight: 800 }}>a = 1 : 12 pairs</P>
      {[['a = 2 : 4', 0.55], ['a = 3 : 2', 0.65], ['a = 4 : 1', 0.75]].map(([t, k], i) => (
        <P key={i} x={240} y={530 + 80 * i} s={c(2, k as number)} e={ex(3)} style={{ fontSize: 50, fontWeight: 800, color: GREY }}>{t}</P>
      ))}
      <P x={760} y={560} s={c(2, 0.8)} e={ex(3)} style={{ fontSize: 56, fontWeight: 900, color: RED }}>forgotten: {T('4 + 2 + 1 = 7', 56, RED)}</P>
      {/* E */}
      <Card x={200} y={290} w={1500} s={c(3, 0.15)} e={ex(4)} border={RED}>
        {T('9 \\times 10 = 90', 64)}
      </Card>
      <Tiles x={240} y={470} digits={['9', '10', '0']} size={150} s={c(3, 0.45)} e={ex(4)} />
      {[['9 values', 0], ['10 values', 1], ['c = 0', 2]].map(([t, i]) => (
        <P key={i as number} x={240 + 166 * (i as number)} y={640} s={c(3, 0.55 + 0.1 * (i as number))} e={ex(4)} style={{ fontSize: 34, fontWeight: 800, color: COLS[i as number], width: 150, textAlign: 'center' }}>{t}</P>
      ))}
      <P x={900} y={520} s={c(3, 0.8)} e={ex(4)} style={{ fontSize: 46, fontWeight: 800 }}>every number that ends in 0</P>
      {/* 230 */}
      <Tiles x={140} y={300} digits={['2', '3', '0']} size={150} s={c(4, 0.1)} />
      <P x={720} y={290} s={c(4, 0.2)}>{T(`2x^2 + 3x = 0`, 64)}</P>
      <P x={720} y={390} s={c(4, 0.4)}>{T(`x(2x + 3) = 0`, 64)}</P>
      <Eq x={720} y={500} s={c(4, 0.7)} tex="x = 0 \text{ or } x = -\dfrac{3}{2}" size={64} />
      <Tag x={720} y={690} s={c(4, 0.85)} bg={RED} size={44}>−3/2 is not an integer</Tag>
    </>
  );
};

const VariantCard: React.FC<{ s: number; marks?: number[]; y?: number; x?: number; w?: number; size?: number }> = ({ s, marks = [-1], y = 250, x = 140, w = 1640, size = 54 }) => (
  <Card x={x} y={y} w={w} s={s}>
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.5 }}>
      Same question, but <Mark on={marks[0]}>each digit is at most 6</Mark>:
      <div style={{ margin: '10px 0' }}>{T(`${a_}x^2 + ${b_}x + ${c_} = 0`, size + 20)}</div>
      How many three-digit numbers have both roots integers (equal allowed)?
    </div>
  </Card>
);
const VariantQ: SceneComponent = ({ scene }) => <VariantCard s={2} marks={[at(scene, 0, 0.6)]} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard s={0} size={42} w={1150} x={80} y={120} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const VariantA: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const fade = [170, 180, 190, 176, 187, 198, 168, 169];
  const marks: Mark1[] = [
    { f: c(0, 0.3), mode: 'fade', set: fade },
    { f: c(1, 0.1), mode: 'only', set: [100, 110, 120, 130, 121, 132] },
    { f: c(1, 0.6), mode: 'only', set: [100, 110, 120, 121] },
    { f: c(2, 0.2), mode: 'only', set: [100, 110] },
  ];
  return (
    <>
      <Starters
        marks={marks}
        counts={[
          { row: 0, text: '10', s: 0, e: c(0, 0.35) }, { row: 1, text: '8', s: 0, e: c(0, 0.35) },
          { row: 2, text: '3', s: 0, e: c(0, 0.35) }, { row: 3, text: '1', s: 0, e: c(0, 0.35) },
          { row: 0, text: '7', s: c(0, 0.45) }, { row: 1, text: '5', s: c(0, 0.6) }, { row: 2, text: '2', s: c(0, 0.75) }, { row: 3, text: '0', s: c(0, 0.85) },
        ]}
      />
      <Tag x={SX + 1000} y={500} s={c(0, 0.05)} e={c(0, 0.35)} bg={PA} size={40}>22 starters</Tag>
      <Eq x={SX} y={TY[0]} s={c(0, 0.88)} tex="7 + 5 + 2 = 14" size={56} color={PA} />
      <Eq x={SX} y={TY[1]} s={c(1, 0.15)} tex="\times 2:\; \text{digits} \le 3 \;\to\; 6" size={50} />
      <Eq x={SX} y={TY[2]} s={c(1, 0.6)} tex="\times 3:\; \text{digits} \le 2 \;\to\; 4" size={50} />
      <Eq x={SX + 760} y={TY[1]} s={c(2, 0.15)} tex="\times 4, \times 5, \times 6:\; \text{digits} \le 1" size={50} />
      <Eq x={SX + 760} y={TY[2]} s={c(2, 0.5)} tex="3 \times 2 = 6" size={50} />
      <P x={SX + 760} y={TY[3] + 4} s={c(2, 0.7)} e={c(3, 0)} style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>a stops at 6</P>
      <Eq x={SX} y={TY[3]} s={c(3, 0.1)} tex="14 + 6 + 4 + 6" size={60} color={OK} />
      <Eq x={SX + 480} y={TY[3]} s={c(3, 0.78)} tex="= 30" size={60} color={OK} />
      {ease(useCurrentFrame(), c(3, 0.88), 6) > 0 && (
        <div style={{ position: 'absolute', left: SX + 690, top: TY[3] + 2, padding: '4px 36px', borderRadius: 999, background: OK, color: '#fff', fontSize: 56, fontWeight: 900 }}>30</div>
      )}
      <Chime start={c(3, 1)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const l1 = c(1, 0);
  const glow = 0.5 + 0.5 * Math.sin(f / 6);
  const box = (x: number, tex: string, sub: string, color: string, s: number, pulse: boolean) => (
    <P x={x} y={400} s={s} w={740} style={{ background: C.card, borderRadius: 32, border: `8px solid ${color}`, padding: '30px 20px', textAlign: 'center', boxSizing: 'border-box', boxShadow: pulse ? `0 0 ${20 + 30 * glow}px ${color}` : '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div>{T(tex, 76)}</div>
      <div style={{ fontSize: 44, fontWeight: 800, marginTop: 10, color: INK }}>{sub}</div>
    </P>
  );
  return (
    <>
      <div style={{ opacity: 1 - ease(f, l1 - 6, 10) }}>
        <P x={240} y={170} s={c(0, 0.05)}>{T(`${a_}x^2 + ${b_}x + ${c_} = ${a_}(x + u)(x + v)`, 80)}</P>
        <Tiles x={760} y={380} digits={['a', 'b', 'c']} size={130} s={c(0, 0.4)} />
        <Stage>
          <g opacity={ease(f, c(0, 0.6), 14)} fill="none" stroke={PA} strokeWidth={8} strokeLinecap="round">
            <path d="M 825 365 C 825 320 971 320 971 365" />
            <path d="M 825 365 C 825 290 1117 290 1117 365" />
          </g>
        </Stage>
        <P x={700} y={560} s={c(0, 0.75)} style={{ fontSize: 60, fontWeight: 900, color: PA }}>a divides both</P>
      </div>
      {box(160, 'c = 0', 'x(ax + b) = 0', PC, l1 + 4, f >= l1 + 8)}
      {box(1020, 'c \\ne 0', 'u ≥ 1 and v ≥ 1', PB, l1 + 14, false)}
      <SignOff start={c(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-signs': S1Signs,
  'sol1-zero': S1Zero,
  'sol1-nonzero': S1Nonzero,
  'sol2-ten': S2Ten,
  'sol2-list': S2List,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Pause2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "What's inside 156?", the digit tiles 1 5 6 with arrows down into x² + 5x + 6 = 0. No roots, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["What's", 'inside', <span key="p" style={{ color: RED }}>156?</span>]}>
    <svg viewBox="0 0 660 620" style={{ width: '100%', height: '100%' }}>
      {[PA, PB, PC].map((cc, i) => (
        <g key={i}>
          <rect x={40 + 205 * i} y={40} width={180} height={180} rx={32} fill="#fff" stroke={cc} strokeWidth={14} />
          <text x={130 + 205 * i} y={133} fill={cc} fontFamily={NUNITO} fontWeight={900} fontSize={130} textAnchor="middle" dominantBaseline="central">{['1', '5', '6'][i]}</text>
          <path d={`M ${130 + 205 * i} 250 L ${130 + 205 * i} 370 M ${100 + 205 * i} 342 L ${130 + 205 * i} 376 L ${160 + 205 * i} 342`} stroke={cc} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      <text x={330} y={500} fontFamily={NUNITO} fontWeight={900} fontSize={84} textAnchor="middle" fill={INK}>
        <tspan fill={PA}>1</tspan>x² + <tspan fill={PB}>5</tspan>x + <tspan fill={PC}>6</tspan> = 0
      </text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
