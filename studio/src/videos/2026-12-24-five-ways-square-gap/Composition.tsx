import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-five-ways-square-gap';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const soft = (hex: string, a = '26') => `${hex}${a}`;
const SMALL = C.primary; // a - b, the smaller factor
const BIG = C.violet; // a + b, the bigger factor
const RED = C.red;
const GREY = '#9aa1b0';
const BLUE = '#3c83f6';
const AMBER = '#f59f0a';

// ---------- the maths (same as verify.py) ----------
const pairs = (n: number): [number, number][] => range(n).map((i) => i + 1).filter((d) => n % d === 0 && d < n / d).map((d) => [d, n / d]);
const isMixed = ([d, e]: [number, number]) => (d + e) % 2 === 1;
const waysOf = (n: number) => pairs(n).filter((p) => !isMixed(p)).length;
if (waysOf(48) !== 3 || waysOf(96) !== 4 || waysOf(192) !== 5 || waysOf(240) !== 6 || waysOf(405) !== 5 || waysOf(45) !== 3) throw new Error('data mismatch');

// ---------- small helpers ----------
const Abs: React.FC<{ x: number; y: number; w?: number; start?: number; o?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, w, start = 0, o = 1, align = 'left', style, children,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', opacity: p * o, transform: `translateY(${(1 - p) * 24}px)`, ...style }}>
      {children}
    </div>
  );
};

const TexA: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start?: number; o?: number; w?: number; align?: 'left' | 'center' }> = ({
  x, y, tex, size = 56, color, start = 0, o = 1, w, align = 'left',
}) => (
  <Abs x={x} y={y} w={w} align={align} start={start} o={o}>
    <Tex tex={tex} size={size} color={color} />
  </Abs>
);

const Txt: React.FC<{ x: number; y: number; size?: number; color?: string; weight?: number; start?: number; o?: number; w?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, size = 48, color = C.ink, weight = 800, start = 0, o = 1, w, align = 'left', style, children,
}) => (
  <Abs x={x} y={y} w={w} align={align} start={start} o={o} style={{ fontSize: size, fontWeight: weight, color, ...style }}>
    {children}
  </Abs>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Chip: React.FC<{ x: number; y: number; label: React.ReactNode; size?: number; ring?: string; bg?: string; color?: string; o?: number; start?: number; s?: number }> = ({
  x, y, label, size = 52, ring = C.line, bg = C.card, color = C.ink, o = 1, start = 0, s = 1,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s * (0.8 + 0.2 * p)})`, opacity: o * p, background: bg, border: `5px solid ${ring}`, borderRadius: 999, padding: '6px 28px', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      {label}
    </div>
  );
};

const Check: React.FC<{ size?: number; color?: string }> = ({ size = 54, color = C.green }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={color} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Cross: React.FC<{ size?: number }> = ({ size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={C.red} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start?: number; o?: number; ring?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  x, y, w, h, start = 0, o = 1, ring, children, style,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', boxShadow: '0 10px 36px rgba(30,40,80,0.08)', border: ring ? `6px solid ${ring}` : undefined, opacity: p * o, transform: `translateY(${(1 - p) * 24}px)`, ...style }}>
      {children}
    </div>
  );
};

const Pad: React.FC<{ children: React.ReactNode; gap?: number; style?: React.CSSProperties }> = ({ children, gap = 22, style }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', ...style }}>{children}</div>
);

/** A red strike bar drawn across its child once `on` is reached. */
const Struck: React.FC<{ on?: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = on === undefined ? 0 : ease(f, on, 14);
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      {p > 0 && <div style={{ position: 'absolute', left: -8, top: '52%', height: 8, width: `calc(${p * 100}% + 16px)`, background: C.red, borderRadius: 4 }} />}
    </div>
  );
};

const AnsChip: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 130 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Chime start={start} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, background: C.green, color: '#fff', borderRadius: 120, padding: '10px 60px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

/** Highlight sweep behind inline text. */
const Hl: React.FC<{ on?: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const h = on === undefined ? 0 : ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${soft(C.primary, '40')}, ${soft(C.primary, '40')})`, backgroundSize: `${h * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px', fontWeight: h > 0 ? 900 : 700 }}>{children}</span>
  );
};

// ---------- the one pair list, used for 48, 96, 192, 240, 405 and 45 ----------
type PRow = { d: number; e: number; start: number; strike?: number; check?: number; tag?: string; hl?: number; hlOff?: number; note?: string; noteStart?: number };
const PairList: React.FC<{ x: number; y: number; rows: PRow[]; size?: number; gap?: number; tagX?: number; o?: number }> = ({ x, y, rows, size = 58, gap = 76, tagX = 270, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((r, i) => {
        const p = ease(f, r.start, 12);
        if (p <= 0 || o <= 0) return null;
        const hl = r.hl === undefined ? 0 : ease(f, r.hl, 10) * (r.hlOff === undefined ? 1 : 1 - ease(f, r.hlOff, 10));
        const st = r.strike === undefined ? 0 : ease(f, r.strike, 14);
        const ck = r.check === undefined ? 0 : pop(f, r.check);
        const tg = r.strike === undefined ? 0 : ease(f, r.strike + 4, 12);
        const nt = r.noteStart === undefined ? 0 : ease(f, r.noteStart, 14);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + i * gap, height: gap - 8, display: 'flex', alignItems: 'center', opacity: p * o, transform: `translateX(${(1 - p) * -24}px)`, whiteSpace: 'nowrap' }}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14, fontSize: size, fontWeight: 900, padding: '0 14px', borderRadius: 16, background: `rgba(123,97,255,${0.14 * hl})`, outline: hl > 0.5 ? `4px solid ${soft(C.violet, '80')}` : 'none' }}>
              <span style={{ color: SMALL }}>{r.d}</span>
              <span style={{ color: C.muted }}>×</span>
              <span style={{ color: BIG }}>{r.e}</span>
              <div style={{ position: 'absolute', left: 0, top: '52%', height: 8, width: `${st * 100}%`, background: RED, borderRadius: 4 }} />
            </div>
            <div style={{ position: 'absolute', left: tagX, display: 'flex', alignItems: 'center', gap: 14 }}>
              {tg > 0 && <span style={{ opacity: tg, background: soft(RED, '18'), color: RED, borderRadius: 999, padding: '2px 18px', fontSize: 38, fontWeight: 900 }}>{r.tag ?? 'odd × even'}</span>}
              {ck > 0 && <span style={{ transform: `scale(${ck})`, display: 'inline-flex' }}><Check size={52} /></span>}
              {r.note && nt > 0 && <span style={{ opacity: nt, marginLeft: 6 }}><Tex tex={r.note} size={48} color={C.muted} /></span>}
            </div>
          </div>
        );
      })}
    </>
  );
};
const mkRows = (n: number, start: (i: number) => number, extra: (i: number, p: [number, number]) => Partial<PRow> = () => ({})): PRow[] =>
  pairs(n).map((p, i) => ({ d: p[0], e: p[1], start: start(i), ...extra(i, p) }));

// ---------- question card + choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; hlSmall?: number; hlExpr?: number; hlExact?: number; three?: boolean; o?: number }> = ({ x, y, w, size = 52, start = 0, hlSmall, hlExpr, hlExact, three, o = 1 }) => {
  const f = useCurrentFrame();
  const e = hlExpr === undefined ? 0 : ease(f, hlExpr, 18);
  return (
    <Card x={x} y={y} w={w} start={start} o={o} style={{ padding: '26px 44px' }}>
      <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.45 }}>
        What is the <Hl on={hlSmall}>smallest</Hl> positive integer that can be written as{' '}
        <span style={{ whiteSpace: 'nowrap' }}><span style={{ backgroundImage: `linear-gradient(${soft(C.violet, '30')}, ${soft(C.violet, '30')})`, backgroundSize: `${e * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px' }}>
          <Tex tex={T`a^2 - b^2`} size={size} />
        </span>,</span>
        {' '}with <Tex tex="a" size={size} /> and <Tex tex="b" size={size} /> positive integers, in <Hl on={hlExact}>exactly {three ? '3' : '5'}</Hl> different ways?
      </div>
    </Card>
  );
};

const CH = ['48', '96', '192', '240', '405'];
const ChoiceRow: React.FC<{ x: number; y: number; items: string[]; pulseAt?: (i: number) => number; size?: number; gap?: number; o?: number }> = ({ x, y, items, pulseAt, size = 64, gap = 26, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: o }}>
      {items.map((tx, i) => {
        const s = pulseAt ? pulseAt(i) : -999;
        const p = Math.max(0, Math.min(1, 1 - Math.abs(f - s - 8) / 10)); // short pulse, never stays lit
        return (
          <div key={i} style={{ background: C.card, border: `5px solid ${p > 0.4 ? C.violet : C.line}`, borderRadius: 22, padding: '10px 28px', display: 'flex', alignItems: 'center', gap: 14, transform: `scale(${1 + 0.07 * p})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: p > 0.4 ? C.violet : C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{tx}</span>
          </div>
        );
      })}
    </div>
  );
};

const PauseChoices: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <>
    <ChoiceRow x={x} y={y} items={CH.slice(0, 3)} size={58} gap={20} />
    <div style={{ position: 'absolute', left: x, top: y + 125, display: 'flex', gap: 20 }}>
      {CH.slice(3).map((tx, i) => (
        <div key={i} style={{ background: C.card, border: `5px solid ${C.line}`, borderRadius: 22, padding: '10px 28px', display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ color: C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[3 + i]}</span>
          <span style={{ fontSize: 58, fontWeight: 900 }}>{tx}</span>
        </div>
      ))}
    </div>
  </>
);

// ---------- lanes (the three families) ----------
const Lane: React.FC<{ x?: number; y: number; w?: number; h?: number; small?: boolean; title: React.ReactNode; start?: number; ring?: string; o?: number; children?: React.ReactNode }> = ({ x = 90, y, w = 1740, h = 215, small, title, start = 0, ring = C.line, o = 1, children }) => (
  <Card x={x} y={y} w={w} h={h} start={start} o={o} ring={ring} style={{ padding: 0 }}>
    <div style={{ position: 'absolute', left: 30, top: 18, width: small ? 640 : 480, fontSize: small ? 40 : 44, fontWeight: 900, lineHeight: 1.15 }}>{title}</div>
    {children}
  </Card>
);
const T_ODD = 'odd';
const T_TWO = '2 more than a multiple of 4';
const T_FOUR = 'multiple of 4';

// ---------- SVG helpers ----------
const Svg: React.FC<{ o?: number; children: React.ReactNode }> = ({ o = 1, children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
    {children}
  </svg>
);

// =====================================================================
// intro
// =====================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x = ease(f, at(scene, 0, 0.55), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 170, top: 270, width: 560, height: 360, borderRadius: 56, background: C.card, border: `8px solid ${C.violet}`, boxShadow: '0 16px 50px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 240, fontWeight: 900, color: C.violet }}>48</div>
      <Svg o={x}>
        <g transform={`translate(450 450) scale(${1.6 - 0.6 * x})`}>
          <path d="M-190 -140 L190 140 M190 -140 L-190 140" stroke={RED} strokeWidth={36} strokeLinecap="round" />
        </g>
      </Svg>
      <PairList x={930} y={200} size={78} gap={102} tagX={440} rows={[[1, 48], [2, 24], [3, 16], [4, 12], [6, 8]].map(([d, e]) => ({ d, e, start: -40 }))} />
      <Chip x={1380} y={760} label="5 factor pairs" size={62} ring={C.violet} bg={soft(C.violet, '14')} color={C.violet} start={at(scene, 1, 0.15)} />
      <Txt x={1670} y={720} size={110} weight={900} color={C.muted} start={at(scene, 1, 0.65)}>?</Txt>
    </>
  );
};

// =====================================================================
// question
// =====================================================================
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={210} y={140} w={1500} size={54} start={-30} hlSmall={at(scene, 0, 0.7)} hlExpr={at(scene, 1, 0.05)} hlExact={at(scene, 1, 0.62)} />
    <ChoiceRow x={330} y={610} items={CH} pulseAt={(i) => at(scene, 2, 0.12 + i * 0.17)} />
  </>
);

// =====================================================================
// asked
// =====================================================================
const Asked: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard x={210} y={135} w={1500} size={44} start={-30} hlExact={l(1, 0.6)} />
      <TexA x={560} y={420} tex={T`${col(SMALL, '8')}^2 - ${col(BIG, '4')}^2 = 64 - 16 = 48`} size={84} start={l(0, 0.3)} />
      <Chip x={700} y={600} label={<Tex tex="a = 8" size={56} />} ring={SMALL} bg={soft(SMALL, '14')} start={l(0, 0.6)} />
      <Chip x={1000} y={600} label={<Tex tex="b = 4" size={56} />} ring={BIG} bg={soft(BIG, '14')} start={l(0, 0.7)} />
      <Chip x={1420} y={600} label="way 1 for 48" size={50} ring={C.green} bg={soft(C.green, '14')} color={C.green} start={l(1, 0.15)} />
      <Chip x={960} y={740} label={<span>goal: smallest <Tex tex="n" size={56} /> with exactly 5 ways</span>} size={52} ring={C.violet} bg={soft(C.violet, '14')} start={l(1, 0.55)} />
    </>
  );
};

// =====================================================================
// try1
// =====================================================================
const TryOne: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={130} w={1180} size={46} start={-30} />
    <PauseChoices x={90} y={560} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// =====================================================================
// sol1-key: the square with a corner cut out becomes a rectangle
// =====================================================================
const U = 56;
const OX = 200;
const OY = 780;
const cx = (x: number) => OX + x * U;
const cy = (y: number) => OY - y * U;
const Cells: React.FC<{ x0: number; y0: number; w: number; h: number; fill: string; tx?: number; ty?: number; o?: number }> = ({ x0, y0, w, h, fill, tx = 0, ty = 0, o = 1 }) => (
  <g transform={`translate(${tx} ${ty})`} opacity={o}>
    {range(w * h).map((k) => {
      const i = k % w;
      const j = Math.floor(k / w);
      return <rect key={k} x={cx(x0 + i)} y={cy(y0 + j + 1)} width={U} height={U} fill={fill} stroke="#fff" strokeWidth={3} />;
    })}
  </g>
);

const Sol1Key: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const hole = 1 - ease(f, l(0, 0.45), 20);
  const holeLine = 1 - ease(f, l(1, 0.75), 14);
  const slide1 = ease(f, l(1, 0.3), 24);
  const slide2 = ease(f, l(1, 0.6), 24);
  const cut = ease(f, l(1, 0.02), 12) * (1 - ease(f, l(1, 0.3), 10));
  const sideO = fadeTo(f, l(1, 0), 0, 10);
  const lab1 = ease(f, l(1, 0.85), 14);
  const eqO = fadeTo(f, l(3, 0), 0, 10);
  const isCol = f >= l(2, 0.1);
  return (
    <>
      <Svg>
        <Cells x0={0} y0={0} w={8} h={4} fill="rgba(60,131,246,0.28)" />
        <Cells x0={4} y0={4} w={4} h={4} fill="rgba(60,131,246,0.28)" o={hole} />
        <Cells x0={0} y0={4} w={4} h={4} fill="rgba(245,159,10,0.38)" tx={8 * U * slide1} ty={4 * U * slide2} />
        <rect x={cx(4)} y={cy(8)} width={4 * U} height={4 * U} fill="none" stroke={GREY} strokeWidth={5} strokeDasharray="14 10" opacity={holeLine * ease(f, l(0, 0.3), 12)} />
        <path d={`M${cx(0) - 16} ${cy(4)} L${cx(4) + 16} ${cy(4)}`} stroke={RED} strokeWidth={6} strokeDasharray="12 8" opacity={cut} />
      </Svg>
      <Txt x={cx(4) - 60} y={cy(8) - 76} w={120} align="center" size={56} o={sideO} start={l(0, 0.1)}>8</Txt>
      <Txt x={OX - 90} y={cy(4) - 36} w={60} align="center" size={56} o={sideO} start={l(0, 0.1)}>8</Txt>
      <Abs x={cx(6) - 40} y={cy(6) - 44} w={80} align="center" start={l(0, 0.45)} o={holeLine} style={{ color: GREY }}><Tex tex={T`4^2`} size={60} color={GREY} /></Abs>
      <Txt x={OX - 90} y={cy(2) - 36} w={60} align="center" size={56} start={l(1, 0.85)} color={isCol ? SMALL : C.ink} style={{ opacity: lab1 }}>4</Txt>
      <Txt x={cx(6) - 60} y={cy(4) - 82} w={120} align="center" size={56} start={l(1, 0.85)} color={isCol ? BIG : C.ink} style={{ opacity: lab1 }}>12</Txt>
      {/* right column */}
      <TexA x={960} y={300} tex={T`8^2 - 4^2`} size={84} start={l(0, 0.3)} o={eqO} />
      <Chip x={1230} y={470} label="still 48 squares" size={52} ring={AMBER} bg={soft(AMBER, '18')} start={l(1, 0.55)} o={eqO} />
      <TexA x={960} y={540} tex={T`${col(SMALL, '4 = 8 - 4')}`} size={64} start={l(2, 0.35)} o={eqO} />
      <TexA x={960} y={630} tex={T`${col(BIG, '12 = 8 + 4')}`} size={64} start={l(2, 0.62)} o={eqO} />
      <TexA x={960} y={730} tex={T`${col(SMALL, '4')} \times ${col(BIG, '12')} = 48`} size={72} start={l(2, 0.85)} o={eqO} />
      <Card x={960} y={290} w={880} start={l(3, 0.3)} ring={C.violet} style={{ padding: '14px 30px' }}>
        <Tex tex={T`a^2 - b^2 = (a - b)(a + b)`} size={64} />
      </Card>
      <TexA x={960} y={470} tex={T`(a - b)(a + b) = a^2 + \cancel{ab} - \cancel{ab} - b^2`} size={52} start={l(3, 0.62)} />
      <Abs x={960} y={600} start={l(4, 0.25)}>
        <Pad gap={14} style={{ alignItems: 'flex-start' }}>
          <Tex tex="n =" size={72} />
          <div style={{ textAlign: 'center' }}>
            <Tex tex={col(SMALL, T`(a - b)`)} size={72} />
            <div style={{ fontSize: 44, fontWeight: 900, color: SMALL }}>smaller</div>
          </div>
          <Tex tex={T`\times`} size={72} />
          <div style={{ textAlign: 'center' }}>
            <Tex tex={col(BIG, T`(a + b)`)} size={72} />
            <div style={{ fontSize: 44, fontWeight: 900, color: BIG }}>bigger</div>
          </div>
        </Pad>
      </Abs>
    </>
  );
};

// =====================================================================
// sol1-48: which pairs of 48 give whole a and b?
// =====================================================================
const NLine: React.FC<{ max: number; y: number; x0?: number; x1?: number; start?: number; o?: number; step?: number }> = ({ max, y, x0 = 930, x1 = 1830, start = 0, o = 1, step = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16) * o;
  return (
    <Svg o={p}>
      <path d={`M${x0} ${y} L${x1} ${y}`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      {range(Math.floor(max / step) + 1).map((k) => {
        const px = x0 + ((x1 - x0) * k * step) / max;
        return <path key={k} d={`M${px} ${y - 10} L${px} ${y + 10}`} stroke={C.ink} strokeWidth={3} />;
      })}
    </Svg>
  );
};
const NDot: React.FC<{ v: number; max: number; y: number; color: string; start: number; above?: React.ReactNode; below?: React.ReactNode; o?: number; x0?: number; x1?: number; r?: number }> = ({ v, max, y, color, start, above, below, o = 1, x0 = 930, x1 = 1830, r = 17 }) => {
  const f = useCurrentFrame();
  const px = x0 + ((x1 - x0) * v) / max;
  const s = pop(f, start);
  if (s <= 0 || o <= 0) return null;
  return (
    <>
      <Svg o={o}>
        <circle cx={px} cy={y} r={r * s} fill={color} />
      </Svg>
      {above && <Abs x={px - 120} y={y - 92} w={240} align="center" start={start + 4} o={o}>{above}</Abs>}
      {below && <Abs x={px - 120} y={y + 32} w={240} align="center" start={start + 8} o={o}>{below}</Abs>}
    </>
  );
};

const Sol1_48: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const A = fadeTo(f, l(3, 0), 0, 10); // first number line, until the 1 x 48 line
  const B = fadeTo(f, l(4, 0), 0, 10); // second number line
  const arrow = (v: number) => {
    const x0 = 930 + (900 * 13) / 26;
    const x1 = 930 + (900 * v) / 26;
    const dir = x1 > x0 ? 1 : -1;
    const len = Math.abs(x1 - x0) * ease(f, l(2, 0.1), 22);
    const end = x0 + dir * len;
    return (
      <>
        <path d={`M${x0} 480 L${end} 480`} stroke={C.violet} strokeWidth={8} strokeLinecap="round" />
        {len > 20 && <path d={`M${end} 480 l${-dir * 22} -16 M${end} 480 l${-dir * 22} 16`} stroke={C.violet} strokeWidth={8} strokeLinecap="round" />}
      </>
    );
  };
  return (
    <>
      <Txt x={90} y={125} size={50} color={C.muted} start={l(0, 0.5)}>whole a and b?</Txt>
      <PairList
        x={90} y={200} size={60} gap={86} tagX={290}
        rows={[
          { d: 1, e: 48, start: l(0, 0.1), hl: l(3, 0.05), hlOff: l(4, 0), strike: l(5, 0.5) },
          { d: 2, e: 24, start: l(0, 0.2), hl: l(1, 0.1), hlOff: l(3, 0), check: l(2, 0.8), note: T`13^2 - 11^2`, noteStart: l(6, 0.2) },
          { d: 3, e: 16, start: l(0, 0.3), strike: l(5, 0.7) },
          { d: 4, e: 12, start: l(0, 0.4), check: l(6, 0.35), note: T`8^2 - 4^2`, noteStart: l(6, 0.4) },
          { d: 6, e: 8, start: l(0, 0.5), check: l(6, 0.5), note: T`7^2 - 1^2`, noteStart: l(6, 0.6) },
        ]}
      />
      {/* number line 0..26 for 2 x 24 */}
      <NLine max={26} y={330} start={l(1, 0.15)} o={A} />
      <NDot v={2} max={26} y={330} color={SMALL} start={l(1, 0.35)} o={A} above={<Tex tex={col(SMALL, 'a - b')} size={52} />} below={<Tex tex={col(SMALL, '2')} size={56} />} />
      <NDot v={24} max={26} y={330} color={BIG} start={l(1, 0.5)} o={A} above={<Tex tex={col(BIG, 'a + b')} size={52} />} below={<Tex tex={col(BIG, '24')} size={56} />} />
      <NDot v={13} max={26} y={330} color={AMBER} start={l(1, 0.7)} o={A} above={<Tex tex={col(AMBER, 'a')} size={56} />} below={<Tex tex={col(AMBER, '13')} size={56} />} r={21} />
      <TexA x={930} y={600} tex={T`(2 + 24) \div 2 = 13`} size={60} start={l(1, 0.78)} o={A} />
      <Svg o={A * ease(f, l(2, 0.1), 6)}>{arrow(2)}{arrow(24)}</Svg>
      <Txt x={930 + 900 * (7.5 / 26) - 100} y={505} w={200} align="center" size={50} color={BIG} start={l(2, 0.35)} o={A}><Tex tex={col(BIG, 'b = 11')} size={52} /></Txt>
      <Txt x={930 + 900 * (18.5 / 26) - 100} y={505} w={200} align="center" size={50} color={BIG} start={l(2, 0.4)} o={A}><Tex tex={col(BIG, 'b = 11')} size={52} /></Txt>
      <TexA x={930} y={690} tex={T`13^2 - 11^2 = 169 - 121 = 48`} size={60} start={l(2, 0.7)} o={A} />
      {/* number line 0..50 for 1 x 48 */}
      <NLine max={50} y={330} start={l(3, 0.1)} o={B} step={2} />
      <NDot v={1} max={50} y={330} color={SMALL} start={l(3, 0.2)} o={B} above={<Tex tex={col(SMALL, '1')} size={56} />} />
      <NDot v={48} max={50} y={330} color={BIG} start={l(3, 0.3)} o={B} above={<Tex tex={col(BIG, '48')} size={56} />} />
      <NDot v={24.5} max={50} y={330} color={RED} start={l(3, 0.6)} o={B} above={<div style={{ transform: 'translateY(-30px)' }}><Tex tex={col(RED, T`24\tfrac12`)} size={56} /></div>} r={21} />
      <Chip x={1380} y={520} label="not whole" size={54} ring={RED} bg={soft(RED, '14')} color={RED} start={l(3, 0.75)} o={B} />
      {/* rule card */}
      <Card x={910} y={190} w={930} start={l(4, 0.2)} ring={C.violet} style={{ padding: '18px 36px' }}>
        <div style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.5 }}>
          <div>odd + odd = even</div>
          <div>even + even = even</div>
          <div style={{ color: C.green }}>middle is whole</div>
          <div style={{ marginTop: 10 }}>odd + even = odd</div>
          <div style={{ color: RED }}>middle is not whole</div>
        </div>
      </Card>
      <Chip x={1370} y={745} label="48: 3 ways, not 5" size={64} ring={RED} bg={soft(RED, '14')} color={RED} start={l(6, 0.72)} />
    </>
  );
};

// =====================================================================
// sol1-climb: 96, then 192
// =====================================================================
const Sol1Climb: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const oldO = fadeTo(f, l(4, 0.2), 0, 12);
  const five = [[49, 47], [26, 22], [19, 13], [16, 8], [14, 2]];
  const pulseC = Math.max(0, Math.min(1, 1 - Math.abs(f - l(3, 0.85) - 8) / 10));
  const cOn = f >= l(4, 0.88);
  return (
    <>
      <Chip x={760} y={80} label="48 → 3 ways" size={50} ring={C.line} start={l(0, 0.05)} />
      <Txt x={90} y={205} size={66} weight={900} start={l(0, 0.1)} o={oldO}>96</Txt>
      <PairList
        x={80} y={290} size={56} gap={74} tagX={250} o={oldO}
        rows={mkRows(96, (i) => l(0, 0.2 + i * 0.1), (i) => (i === 0 || i === 2 ? { strike: l(1, 0.4 + (i === 2 ? 0.15 : 0)) } : {}))}
      />
      <Chip x={500} y={760} label="96 → 4 ways" size={54} ring={RED} bg={soft(RED, '14')} color={RED} start={l(1, 0.8)} o={oldO} />
      <Txt x={750} y={205} size={66} weight={900} start={l(2, 0.1)}>192</Txt>
      <PairList
        x={740} y={290} size={56} gap={74} tagX={250}
        rows={mkRows(192, (i) => l(2, 0.15 + i * 0.07), (i) => (i === 0 || i === 2 ? { strike: l(2, 0.72 + (i === 2 ? 0.08 : 0)) } : { check: l(3, 0.05 + [0, 0, 1, 2, 3, 4, 5][i] * 0.1) }))}
      />
      {/* five ways, in the 96 column's place */}
      {five.map(([a, b], i) => (
        <TexA key={i} x={90} y={290 + i * 90} tex={T`${a}^2 - ${b}^2`} size={60} start={l(4, 0.3 + i * 0.08)} />
      ))}
      <Chip x={1230} y={770} label="5 ways" size={56} ring={C.green} bg={soft(C.green, '14')} color={C.green} start={l(3, 0.62)} />
      {/* the choices, in increasing order */}
      {[['A', '48', '3 ways', RED], ['B', '96', '4 ways', RED], ['C', '192', '', C.green]].map(([ch, v, w, c], i) => {
        const on = i === 2 ? cOn : false;
        return (
          <Abs key={i} x={1400} y={235 + i * 112} start={l(3, 0.2 + i * 0.2)}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: on ? C.green : C.card, color: on ? '#fff' : C.ink, border: `5px solid ${on ? C.green : i === 2 && pulseC > 0.4 ? C.violet : C.line}`, borderRadius: 22, padding: '8px 26px', transform: `scale(${1 + (i === 2 ? 0.07 * pulseC : 0)})`, fontSize: 56, fontWeight: 900, width: 400, boxSizing: 'border-box', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ color: on ? '#fff' : C.muted, fontSize: 44 }}>{ch}</span>
              <span>{v}</span>
              <span style={{ marginLeft: 'auto', fontSize: 38, color: c as string }}>{w}</span>
            </div>
          </Abs>
        );
      })}
      <Txt x={1380} y={585} size={36} color={C.muted} start={l(3, 0.75)}>choices in increasing order</Txt>
      <AnsChip x={1600} y={730} value="C  192" start={l(4, 1)} size={110} />
    </>
  );
};

// =====================================================================
// sol2-families
// =====================================================================
const LY = [135, 370, 605];
const Sol2Families: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const Pair: React.FC<{ x: number; y: number; d: number; e: number; start: number; strike?: number; check?: number; size?: number }> = ({ x, y, d, e, start, strike, check, size = 52 }) => (
    <Abs x={x} y={y} start={start}>
      <Pad gap={12}>
        <Struck on={strike}>
          <span style={{ fontSize: size, fontWeight: 900, padding: '0 6px' }}>
            <span style={{ color: SMALL }}>{d}</span> <span style={{ color: C.muted }}>×</span> <span style={{ color: BIG }}>{e}</span>
          </span>
        </Struck>
        {check !== undefined && <CheckAt start={check} />}
      </Pad>
    </Abs>
  );
  return (
    <>
      <Lane y={LY[0]} title={T_ODD} start={l(0, 0.35)} ring={C.green}>
        <TexA x={650} y={62} tex="15 =" size={64} start={l(1, 0.15)} />
        <Pair x={860} y={72} d={1} e={15} start={l(1, 0.35)} check={l(1, 0.55)} />
        <Pair x={1160} y={72} d={3} e={5} start={l(1, 0.5)} check={l(1, 0.7)} />
        <Txt x={30} y={130} size={42} color={C.green} start={l(1, 0.75)}>every pair works</Txt>
      </Lane>
      <Lane y={LY[1]} title={T_TWO} start={l(0, 0.45)} ring={RED}>
        {[6, 10, 14].map((n, i) => (
          <Chip key={n} x={700 + i * 150} y={55} label={n} size={52} ring={RED} bg={soft(RED, '10')} start={l(2, 0.5 + i * 0.12)} />
        ))}
        <Pair x={640} y={110} d={1} e={6} start={l(3, 0.05)} strike={l(3, 0.3)} />
        <Pair x={880} y={110} d={2} e={3} start={l(3, 0.1)} strike={l(3, 0.4)} />
        <Pair x={1130} y={110} d={1} e={10} start={l(3, 0.2)} strike={l(3, 0.5)} />
        <Pair x={1400} y={110} d={2} e={5} start={l(3, 0.25)} strike={l(3, 0.6)} />
        <Chip x={1560} y={55} label="0 ways" size={52} ring={RED} bg={soft(RED, '14')} color={RED} start={l(3, 0.7)} />
        <TexA x={30} y={135} tex={T`n = 2 \times \text{odd}`} size={48} color={C.muted} start={l(3, 0.55)} />
      </Lane>
      <Lane y={LY[2]} title={T_FOUR} start={l(0, 0.55)} ring={BIG}>
        <FamilyFour scene={scene} />
      </Lane>
    </>
  );
};
const CheckAt: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return <span style={{ transform: `scale(${s})`, display: 'inline-flex', opacity: s > 0 ? 1 : 0 }}><Check size={48} /></span>;
};
const FamilyFour: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const p4 = fadeTo(f, l(5, 0.05), 0, 10);
  const p5 = fadeTo(f, l(6, 0.1), 0, 10);
  const pr = (d: number, e: number) => (
    <span style={{ whiteSpace: 'nowrap' }}>
      <span style={{ color: SMALL }}>{d}</span> <span style={{ color: C.muted }}>×</span> <span style={{ color: BIG }}>{e}</span>
    </span>
  );
  const ring = (a: number) => ({ outline: `5px solid ${soft(C.violet, '90')}`, background: `rgba(123,97,255,${0.12 * a})`, borderRadius: 14, padding: '0 8px' });
  const h = ease(f, l(5, 0.7), 12);
  return (
    <>
      <TexA x={620} y={40} tex={T`48 = 4 \times 12 = (2 \cdot 2) \times (2 \cdot 6)`} size={56} start={l(4, 0.3)} o={p4} />
      <Txt x={620} y={130} size={44} color={C.muted} start={l(4, 0.6)} o={p4}>the two 2s lift out as one 4</Txt>
      <Txt x={30} y={130} size={40} color={C.muted} start={l(4, 0.75)} o={p4}>n is even: odd × odd is out</Txt>
      <TexA x={30} y={68} tex={T`n = 4 \times (n/4)`} size={48} color={C.muted} start={l(5, 0.1)} o={p5} />
      <TexA x={30} y={128} tex={T`48 \div 4 = 12`} size={48} start={l(5, 0.2)} o={p5} />
      <Abs x={560} y={30} start={l(5, 0.2)} o={p5} style={{ fontSize: 52, fontWeight: 900 }}>
        <Pad gap={36}>
          <span style={{ width: 90 }}>12</span>
          <span style={ring(h)}>{pr(1, 12)}</span>
          <span>{pr(2, 6)}</span>
          <span style={ring(h)}>{pr(3, 4)}</span>
          <span style={{ color: C.green, fontSize: 40 }}>mixed is fine</span>
        </Pad>
      </Abs>
      <Abs x={560} y={125} start={l(5, 0.45)} o={p5} style={{ fontSize: 52, fontWeight: 900 }}>
        <Pad gap={36}>
          <span style={{ width: 90 }}>48</span>
          <span>{pr(2, 24)}</span>
          <span>{pr(4, 12)}</span>
          <span>{pr(6, 8)}</span>
          <span style={{ color: C.muted, fontSize: 44 }}>×2 each</span>
        </Pad>
      </Abs>
      {/* tie */}
      <TexA x={520} y={30} tex={T`144 = 12 \times 12`} size={56} start={l(6, 0.25)} />
      <TexA x={520} y={115} tex={T`144 \div 4 = 36 = 6 \times 6`} size={56} color={GREY} start={l(6, 0.45)} />
      <Chip x={1470} y={100} label={<span><Tex tex={T`a = 12,\ b = 0`} size={52} color={RED} /> ✗</span>} color={RED} ring={RED} bg={soft(RED, '14')} start={l(6, 0.7)} />
    </>
  );
};

// =====================================================================
// sol2-count: ten factors
// =====================================================================
const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const s0 = fadeTo(f, l(1, 0), 0, 10);
  const sA = fadeTo(f, l(4, 0), 0, 10);
  const colsX = (i: number) => 560 + i * 230;
  const row1 = [1, 2, 4, 8, 16];
  const row2 = [3, 6, 12, 24, 48];
  const slot = (i: number, lone = false) => (
    <Abs key={i} x={140 + i * 210} y={250} start={lone ? l(0, 0.55) : l(0, 0.1 + i * 0.1)} o={s0}>
      <div style={{ width: 170, height: 120, borderRadius: 24, border: `6px ${lone ? 'dashed' : 'solid'} ${lone ? RED : C.violet}`, background: lone ? soft(RED, '10') : soft(C.violet, '10'), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
        <span style={{ width: 34, height: 34, borderRadius: 17, background: lone ? RED : SMALL }} />
        {!lone && <span style={{ width: 34, height: 34, borderRadius: 17, background: BIG }} />}
      </div>
    </Abs>
  );
  return (
    <>
      <Txt x={130} y={125} size={44} color={C.muted} start={l(0, 0.05)} o={s0}>odd family: factors of n · multiples of 4: factors of n/4</Txt>
      {range(5).map((i) => slot(i))}
      {slot(5, true)}
      <TexA x={140} y={420} tex={T`5 \times 2 = 10 \text{ factors}`} size={72} start={l(0, 0.45)} o={s0} />
      <Txt x={1190} y={395} size={50} color={RED} start={l(0, 0.6)} o={s0} w={600}>tie: skip it, +1</Txt>
      <TexA x={1190} y={470} tex={T`10 + 1 = 11`} size={72} color={RED} start={l(0, 0.8)} o={s0} />
      {/* 48 = 2^4 x 3 */}
      <TexA x={140} y={130} tex={T`48 = 2^4 \times 3`} size={80} start={l(1, 0.2)} o={sA} />
      {[2, 2, 2, 2, 3].map((p, i) => (
        <Chip key={i} x={720 + i * 140} y={165} label={p} size={64} ring={p === 2 ? SMALL : BIG} bg={soft(p === 2 ? SMALL : BIG, '18')} start={l(1, 0.4 + i * 0.1)} o={sA} />
      ))}
      {range(5).map((i) => (
        <TexA key={i} x={colsX(i) - 40} y={265} w={160} align="center" tex={`2^{${i}}`} size={60} color={SMALL} start={l(2, 0.2 + i * 0.08)} o={sA} />
      ))}
      <Txt x={110} y={365} size={44} color={C.muted} start={l(2, 0.2)} o={sA}>no 3</Txt>
      <Txt x={110} y={475} size={44} color={C.muted} start={l(3, 0.1)} o={sA}>one 3</Txt>
      {row1.map((v, i) => (
        <Chip key={v} x={colsX(i) + 40} y={395} label={v} size={60} ring={SMALL} bg={soft(SMALL, '14')} start={l(2, 0.45 + i * 0.1)} o={sA} />
      ))}
      {row2.map((v, i) => (
        <Chip key={v} x={colsX(i) + 40} y={505} label={v} size={60} ring={BIG} bg={soft(BIG, '14')} start={l(3, 0.15 + i * 0.1)} o={sA} />
      ))}
      <Txt x={700} y={580} size={44} color={SMALL} start={l(2, 0.8)} o={sA}>5 options for the 2s</Txt>
      <Txt x={110} y={580} size={44} color={BIG} start={l(3, 0.3)} o={sA}>2 options for the 3</Txt>
      <TexA x={560} y={660} tex={T`5 \times 2 = 10`} size={88} color={C.green} start={l(3, 0.78)} o={sA} />
      {/* p^4 q or p^9 */}
      <TexA x={140} y={160} tex={T`10 = 5 \times 2 \;\to\; p^4 \times q`} size={72} start={l(4, 0.2)} />
      <TexA x={140} y={270} tex={T`10 = 10 \;\to\; p^9`} size={72} start={l(4, 0.5)} />
      <Chip x={1420} y={300} label={<Tex tex={T`2^9 = 512`} size={64} />} ring={C.line} start={l(4, 0.75)} />
      <Txt x={140} y={375} size={44} color={C.muted} start={l(4, 0.85)}>exponent + 1 = number of options</Txt>
      <TexA x={140} y={470} tex={T`11 = 11 \;\to\; p^{10}`} size={72} start={l(5, 0.2)} />
      <Chip x={1420} y={500} label={<Tex tex={T`2^{10} = 1024`} size={64} />} ring={C.line} start={l(5, 0.55)} />
      {[[T`2^4 \times 3 = 48`, 0], [T`3^4 \times 2 = 162`, 1], ['512', 2], ['1024', 3]].map(([t, i], k) => {
        const glow = k === 0 ? ease(f, l(6, 0.55), 14) : 0;
        return (
          <Chip key={k} x={[330, 800, 1180, 1480][k]} y={690} label={<Tex tex={String(t)} size={56} />} ring={k === 0 && glow > 0.5 ? C.green : C.line} bg={k === 0 ? soft(C.green, `${Math.round(glow * 40 + 10).toString(16).padStart(2, '0')}`) : C.card} s={k === 0 ? 1 + 0.12 * glow : 1} start={l(6, 0.1 + (i as number) * 0.1)} />
        );
      })}
      <Txt x={420} y={770} size={44} color={C.green} start={l(6, 0.7)}>small prime, big exponent</Txt>
    </>
  );
};

// =====================================================================
// sol2-finish
// =====================================================================
const Sol2Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const seg = (i: number) => ease(f, l(2, 0.55 + i * 0.07), 12);
  return (
    <>
      <Lane y={LY[0]} w={1190} title={T_ODD} start={l(1, 0.1)} ring={C.green}>
        <TexA x={470} y={60} tex={T`3^4 \times 5 = 81 \times 5 = 405`} size={56} start={l(1, 0.35)} />
      </Lane>
      <Lane y={LY[1]} w={1190} title={T_TWO} start={l(1, 0.15)} ring={RED}>
        <Txt x={470} y={62} size={56} color={RED} start={l(1, 0.5)}>none</Txt>
      </Lane>
      <Lane y={LY[2]} w={1190} title={T_FOUR} start={l(0, 0.1)} ring={BIG}>
        <TexA x={470} y={20} tex={T`n \div 4 = 48`} size={56} start={l(0, 0.3)} />
        <TexA x={470} y={110} tex={T`n = ${col(BIG, '4')} \times 48 = 192`} size={64} start={l(0, 0.7)} />
      </Lane>
      <TexA x={1330} y={130} tex={T`192 < 405`} size={72} start={l(2, 0.1)} />
      <Chip x={1590} y={325} label="same answer" size={50} ring={C.green} bg={soft(C.green, '18')} color={C.green} start={l(2, 0.35)} />
      <Abs x={1310} y={400} start={l(2, 0.5)}>
        <div style={{ display: 'flex', gap: 8 }}>
          {range(4).map((i) => (
            <div key={i} style={{ width: 125, height: 90, borderRadius: 14, background: i === 0 ? soft(C.green, '60') : soft(C.green, '30'), border: `4px solid ${C.green}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: seg(i) }}>48</div>
          ))}
        </div>
      </Abs>
      <Txt x={1310} y={505} size={44} color={C.muted} start={l(2, 0.8)}>192 = four 48s</Txt>
      <Card x={1300} y={580} w={570} start={l(3, 0.15)} ring={C.violet} style={{ padding: '10px 26px' }}>
        <div style={{ fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>Choices? <span style={{ color: C.violet }}>Test them.</span></div>
      </Card>
      <Card x={1300} y={700} w={570} start={l(3, 0.55)} ring={C.green} style={{ padding: '10px 26px' }}>
        <div style={{ fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>No choices? <span style={{ color: C.green }}>Build it.</span></div>
      </Card>
    </>
  );
};

// =====================================================================
// traps
// =====================================================================
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const Strip: React.FC<{ y: number; ch: string; v: string; start: number; children: React.ReactNode }> = ({ y, ch, v, start, children }) => (
    <Card x={90} y={y} w={1740} h={160} start={start} ring={RED} style={{ padding: '4px 30px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 30, height: '100%' }}>
        <div style={{ width: 230, display: 'flex', alignItems: 'center', gap: 14, fontSize: 64, fontWeight: 900, flex: 'none' }}>
          <span style={{ color: RED, fontSize: 48 }}>{ch}</span>
          {v}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{children}</div>
      </div>
    </Card>
  );
  const P: React.FC<{ d: number; e: number; strike?: number; ok?: boolean; at0?: number; size?: number }> = ({ d, e, strike, ok, at0 = 0, size = 52 }) => (
    <Struck on={strike}>
      <span style={{ fontSize: size, fontWeight: 900, padding: '0 6px', display: 'inline-flex', gap: 10, alignItems: 'center' }}>
        <span style={{ color: SMALL }}>{d}</span><span style={{ color: C.muted }}>×</span><span style={{ color: BIG }}>{e}</span>
        {ok && <CheckAt start={at0} />}
      </span>
    </Struck>
  );
  const gap = { display: 'flex', alignItems: 'center', gap: 36 } as const;
  return (
    <>
      <Strip y={125} ch="A" v="48" start={l(0, 0.05)}>
        <div style={gap}>
          <P d={1} e={48} strike={l(0, 0.45)} />
          <P d={3} e={16} strike={l(0, 0.6)} />
          <span style={{ fontSize: 40, fontWeight: 900, color: RED }}>odd × even</span>
        </div>
        <Tex tex={T`5 \text{ pairs} - 2 \text{ mixed} = 3 \text{ ways}`} size={52} />
      </Strip>
      <Strip y={293} ch="B" v="96" start={l(1, 0.05)}>
        <div style={gap}>
          <Struck on={l(1, 0.4)}><Tex tex={T`2 \times 48 = 96`} size={52} /></Struck>
          <Tex tex={T`4 \times 48 = 192`} size={52} />
          <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>both factors give back a 2</span>
        </div>
        <Tex tex={T`96: 6 \text{ pairs} - 2 \text{ mixed} = 4 \text{ ways}`} size={52} />
      </Strip>
      <Strip y={461} ch="D" v="240" start={l(2, 0.05)}>
        <div style={gap}>
          <Tex tex={T`5 \times 48 = 240`} size={52} />
          <P d={1} e={240} strike={l(2, 0.55)} />
          <P d={3} e={80} strike={l(2, 0.62)} />
          <P d={5} e={48} strike={l(2, 0.69)} />
          <P d={15} e={16} strike={l(2, 0.76)} />
        </div>
        <Tex tex={T`10 \text{ pairs} - 4 \text{ mixed} = 6 \text{ ways}`} size={52} />
      </Strip>
      <Strip y={629} ch="E" v="405" start={l(3, 0.05)}>
        <div style={gap}>
          {[[1, 405], [3, 135], [5, 81], [9, 45], [15, 27]].map(([d, e], i) => (
            <P key={i} d={d} e={e} ok at0={l(3, 0.3 + i * 0.06)} size={46} />
          ))}
        </div>
        <Tex tex={T`405 \text{ works, but } 192 < 405`} size={52} />
      </Strip>
    </>
  );
};

// =====================================================================
// variant
// =====================================================================
const VariantScene: SceneComponent = ({ scene }) => (
  <>
    <QCard x={210} y={280} w={1500} size={58} start={at(scene, 0, 0.05)} three hlExact={at(scene, 0, 0.55)} hlSmall={at(scene, 0, 0.4)} />
  </>
);

const MiniLanes: React.FC<{ y: number; start: number }> = ({ y, start }) => (
  <>
    {[[T_ODD, C.green], [T_TWO, RED], [T_FOUR, BIG]].map(([t, c], i) => (
      <Card key={i} x={90 + i * 400} y={y} w={380} h={250} start={start + i * 6} ring={c as string} style={{ padding: '14px 22px' }}>
        <div style={{ fontSize: 44, fontWeight: 900, lineHeight: 1.15 }}>{t as string}</div>
        <div style={{ position: 'absolute', left: 22, right: 22, bottom: 24, height: 90, borderRadius: 18, border: `5px dashed ${C.line}` }} />
      </Card>
    ))}
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={130} w={1180} size={46} start={-30} three />
    <MiniLanes y={500} start={at(scene, 0, 0.1)} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// =====================================================================
// variant-solve
// =====================================================================
const VSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = ease(f, l(4, 0.3), 14);
  return (
    <>
      <Txt x={90} y={130} size={50} start={l(0, 0.15)}>3 pairs → 6 factors (7 with a tie)</Txt>
      <TexA x={1180} y={118} tex={T`6 = 3 \times 2 \;\to\; p^2 \times q`} size={60} start={l(0, 0.55)} />
      <Lane y={205} w={1260} h={300} small title={T_ODD} start={l(0, 0.7)} ring={C.green}>
        <TexA x={600} y={6} tex={T`3^2 \times 5 = 45`} size={56} start={l(2, 0.3)} />
        {[[1, 45, T`23^2 - 22^2`], [3, 15, T`9^2 - 6^2`], [5, 9, T`7^2 - 2^2`]].map(([d, e, nt], i) => (
          <Abs key={i} x={600} y={78 + i * 68} start={l(3, 0.1 + i * 0.12)}>
            <Pad gap={22}>
              <span style={{ fontSize: 56, fontWeight: 900, width: 230 }}>
                <span style={{ color: SMALL }}>{d as number}</span> <span style={{ color: C.muted }}>×</span> <span style={{ color: BIG }}>{e as number}</span>
              </span>
              <CheckAt start={l(3, 0.25 + i * 0.12)} />
              <Tex tex={nt as string} size={50} color={C.muted} />
            </Pad>
          </Abs>
        ))}
      </Lane>
      <Lane y={520} w={1260} h={100} small title={T_TWO} start={l(0, 0.8)} ring={RED}>
        <Txt x={700} y={14} size={50} color={RED} start={l(0, 0.85)}>none</Txt>
      </Lane>
      <Lane y={635} w={1260} h={185} small title={T_FOUR} start={l(0, 0.9)} ring={BIG}>
        <TexA x={600} y={14} tex={T`2^2 \times 3 = 12`} size={56} start={l(1, 0.25)} />
        <TexA x={600} y={96} tex={T`4 \times 12 = 48`} size={56} start={l(1, 0.65)} />
      </Lane>
      <TexA x={1420} y={290} tex={T`45 < 48`} size={80} start={l(4, 0.15)} />
      <AnsChip x={1600} y={520} value="45" start={l(4, 1)} size={150} />
      {g > 0 && <div style={{ position: 'absolute', left: 90, top: 205, width: 1260, height: 300, borderRadius: 32, border: `8px solid ${C.green}`, opacity: g, boxSizing: 'border-box' }} />}
    </>
  );
};

// =====================================================================
// recap
// =====================================================================
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={310} y={125} w={1300} start={l(0, 0.2)} ring={C.violet} style={{ textAlign: 'center' }}>
        <Tex tex={T`n = ${col(SMALL, '(a - b)')} \times ${col(BIG, '(a + b)')}`} size={72} />
        <div style={{ fontSize: 52, fontWeight: 800, color: C.muted, marginTop: 6 }}>odd × odd, or even × even</div>
      </Card>
      <Chip x={960} y={420} label={<span>odd: <Tex tex="n" size={52} /></span>} size={52} ring={C.green} bg={soft(C.green, '14')} start={l(1, 0.2)} />
      <Chip x={960} y={530} label="2 more than a multiple of 4: none" size={50} ring={RED} bg={soft(RED, '10')} color={RED} start={l(1, 0.35)} />
      <Chip x={960} y={660} label={<span>multiple of 4: <Tex tex="n/4" size={52} /></span>} size={52} ring={C.violet} bg={soft(C.violet, '14')} start={l(1, 0.5)} />
      <Chip x={960} y={780} label="then compare the smallest" size={54} ring={C.violet} bg={C.violet} color="#fff" start={l(1, 0.75)} />
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

// =====================================================================
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: TryOne,
  'sol1-key': Sol1Key,
  'sol1-48': Sol1_48,
  'sol1-climb': Sol1Climb,
  'sol2-families': Sol2Families,
  'sol2-count': Sol2Count,
  'sol2-finish': Sol2Finish,
  traps: Traps,
  variant: VariantScene,
  try2: Pause2,
  'variant-solve': VSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Only 5 Ways?" and a green square with a corner cut out (a² − b²). No numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Only', <span style={{ color: C.red }}>5 Ways?</span>]}>
    <div style={{ position: 'relative', width: 460, height: 460 }}>
      <svg width={460} height={460} viewBox="0 0 460 460" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <path d="M0 0 L260 0 L260 200 L460 200 L460 460 L0 460 Z" fill={C.primary} />
        <rect x={262} y={2} width={196} height={196} fill="none" stroke={C.red} strokeWidth={10} strokeDasharray="22 14" />
      </svg>
      <div style={{ position: 'absolute', left: 20, top: 262, width: 200, fontSize: 110, fontWeight: 900, color: '#fff', textAlign: 'center', lineHeight: 1 }}>
        <Tex tex="a^2" size={110} />
      </div>
      <div style={{ position: 'absolute', left: 262, top: 56, width: 196, fontSize: 90, fontWeight: 900, textAlign: 'center', lineHeight: 1 }}>
        <Tex tex="b^2" size={90} color={C.red} />
      </div>
      <svg width={460} height={460} viewBox="0 0 460 460" style={{ position: 'absolute', left: 0, top: 0 }}>
        <rect x={196} y={214} width={84} height={22} rx={8} fill="#fff" />
      </svg>
    </div>
  </ThumbFrame>
);
