import { Fragment } from 'react';
import { interpolate, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Choices, Mark } from '../../lib/ui';

export const SLUG = '2026-12-24-exactly-18-divisors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const AMB = '#f59e0b';
const PUR = '#7b61ff';
const GRN = '#0cc281';
const RED = '#ef4343';
const OK = '#21c45d';
const GREY = '#8a91a0';
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ------------------------------------------------------------------ small pieces
/** Fades a block in at `start` (and out at `end`), absolutely positioned (or centred on x). */
const At: React.FC<{ x: number; y: number; start: number; end?: number; center?: boolean; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, start, end, center, children, style }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', ...style }}>{children}</div>;
};
const T: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end, size = 60, color = C.ink, center }) => (
  <At x={x} y={y} start={start} end={end} center={center}><Tex tex={tex} size={size} color={color} /></At>
);
const Note: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, center, children }) => (
  <At x={x} y={y} start={start} end={end} center={center} style={{ fontSize: size, fontWeight: 800, color }}>{children}</At>
);
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; dashed?: boolean; strike?: boolean; pad?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 52, pad = 20, solid, dashed, strike, children }) => (
  <At x={x} y={y} start={start} end={end}>
    <div style={{ position: 'relative', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 999, padding: `2px ${pad}px`, fontSize: size, fontWeight: 900 }}>
      {children}
      {strike && <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 6, background: RED, borderRadius: 3, transform: 'rotate(-12deg)' }} />}
    </div>
  </At>
);
const Badge: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 60 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? OK : RED;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};
const tc = (col: string, s: string) => `{\\color{${col}}${s}}`;

/** The question text; `marks` = frames to sweep "less than N" and "exactly M". */
const QText: React.FC<{ x: number; y: number; w: number; size: number; n: string; d: string; m1: number; m2: number }> = ({ x, y, w, size, n, d, m1, m2 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 600, lineHeight: 1.3, color: C.ink }}>
    How many positive integers <Mark on={m1}>less than {n}</Mark> have <Mark on={m2}>exactly {d}</Mark> positive divisors?
  </div>
);

const Cross: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y }} width={w} height={h} viewBox="0 0 100 100" preserveAspectRatio="none">
      <path d="M8 8 L92 92" stroke={RED} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, p * 2)} />
      <path d="M92 8 L8 92" stroke={RED} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.max(0, p * 2 - 1)} />
    </svg>
  );
};

// ------------------------------------------------------------------ exponent towers
const BLK = 56;
const Tower: React.FC<{ x: number; base: number; n: number; color: string; label: string; start: number; glow?: number; lift?: number; size?: number; labelSize?: number }> = ({ x, base, n, color, label, start, glow = 0, lift = 0, size = BLK, labelSize = 52 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14);
  const big = n > 8; // too tall to draw: two blocks, dots, the top block
  const shown = big ? 3 : n;
  return (
    <div style={{ opacity: o }}>
      {Array.from({ length: shown }, (_, k) => {
        const top = k === shown - 1;
        const lf = top ? lift : 0;
        const slot = big && top ? 3 : k;
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: base - (slot + 1) * (size + 6) - lf * 52, width: size, height: size, borderRadius: 12, background: lf > 0.5 ? '#fff' : color, border: `4px ${lf > 0.5 ? 'dashed' : 'solid'} ${color}`, opacity: lf > 0 ? 1 - 0.35 * lf : 1, boxShadow: glow > 0 ? `0 0 0 ${6 * glow}px ${color}66, 0 0 ${28 * glow}px ${color}` : undefined }} />
        );
      })}
      {big && <div style={{ position: 'absolute', left: x, top: base - 3 * (size + 6) + 8, width: size, textAlign: 'center', fontSize: 40, fontWeight: 900, color: GREY, lineHeight: 1 }}>⋮</div>}
      {big && <div style={{ position: 'absolute', left: x + size + 6, top: base - 3 * (size + 6), fontSize: 56, fontWeight: 900, lineHeight: 1, color }}>{lift > 0.5 ? n - 1 : n}</div>}
      <div style={{ position: 'absolute', left: x - 20, top: base + 8, width: size + 40, textAlign: 'center', fontSize: labelSize, fontWeight: 900, color }}>{label}</div>
    </div>
  );
};

// ------------------------------------------------------------------ scoreboard
type Cnt = { start: number; value: string };
const Score: React.FC<{ counts: (Cnt | null)[]; move?: number; hide?: boolean }> = ({ counts, move = 0, hide }) => {
  const f = useCurrentFrame();
  if (hide) return null;
  const cards = [
    { tex: 'p^8q', col: AMB },
    { tex: 'p^5q^2', col: PUR },
    { tex: 'p^2q^2r', col: GRN },
  ];
  return (
    <>
      {cards.map((c, i) => {
        const cnt = counts[i];
        const shown = cnt && f >= cnt.start;
        const s = cnt ? 1 + 0.12 * (1 - ease(f, cnt.start, 14)) * (f >= cnt.start ? 1 : 0) : 1;
        const x = interpolate(move, [0, 1], [1440, 190 + i * 500]);
        const y = interpolate(move, [0, 1], [150 + i * 180, 360]);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: 400, height: 160, borderRadius: 22, background: '#fff', border: `5px solid ${c.col}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 34px', boxSizing: 'border-box', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${s})` }}>
            <Tex tex={c.tex} size={58} color={c.col} />
            <div style={{ fontSize: 72, lineHeight: 1, fontWeight: 900, color: shown ? c.col : GREY }}>{shown ? cnt!.value : '?'}</div>
          </div>
        );
      })}
    </>
  );
};

// ================================================================== scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, L(scene, 1, 0.02), 22);
  const cx = interpolate(p, [0, 1], [960, 500]);
  const r = interpolate(p, [0, 1], [0, 125]);
  const fs = interpolate(p, [0, 1], [300, 130]);
  return (
    <>
      <At x={960} y={150} start={0} center style={{ fontSize: 60, fontWeight: 800, background: '#fff', borderRadius: 24, padding: '10px 36px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>less than 1000, exactly 18 divisors</At>
      <div style={{ position: 'absolute', left: cx - r, top: 430 - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: GRN }} />
      <div style={{ position: 'absolute', left: cx - 200, top: 430 - fs * 0.7, width: 400, textAlign: 'center', fontSize: fs, fontWeight: 900, lineHeight: 1.2, color: interpolateColors(p, [0, 1], [C.ink, '#ffffff']) }}>13</div>
      <Cross x={cx - 150} y={430 - 150 * (1 - p)} w={300} h={300 * (1 - p)} start={L(scene, 0, 0.55)} />
      <Note x={500} y={590} start={L(scene, 1, 0.3)} center color={GRN} size={52}>one family</Note>
      {[1000, 1500].map((x, i) => (
        <At key={x} x={x} y={300} start={L(scene, 1, 0.55 + i * 0.2)} center>
          <div style={{ width: 250, height: 250, borderRadius: '50%', border: `8px dashed ${GREY}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: GREY }}>?</div>
        </At>
      ))}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QText x={120} y={150} w={1680} size={64} n="1000" d="18" m1={L(scene, 0, 0.45)} m2={L(scene, 0, 0.75)} />
    <Choices x={120} y={620} start={(i) => (i < 3 ? L(scene, 1, 0.15 + i * 0.3) : L(scene, 2, 0.1 + (i - 3) * 0.45))} items={['13', '15', '17', '18', '19'].map((s) => <Tex key={s} tex={s} size={52} />)} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const d = [1, 2, 3, 4, 6, 12];
  return (
    <>
      <T x={120} y={190} tex="12" size={140} start={L(scene, 0, 0.1)} />
      {d.map((v, i) => <Chip key={v} x={420 + i * 200} y={220} start={L(scene, 0, 0.38 + i * 0.09)} color={GRN} size={64}>{v}</Chip>)}
      <Note x={420} y={400} start={L(scene, 0, 0.93)} color={GRN} size={64}>6 divisors</Note>
      <Chip x={120} y={620} start={L(scene, 1, 0.15)} color={PUR} size={64}><Tex tex="n<1000" size={64} /></Chip>
      <Chip x={620} y={620} start={L(scene, 1, 0.5)} color={PUR} size={64}>exactly 18 divisors</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QText x={120} y={150} w={1250} size={56} n="1000" d="18" m1={0} m2={0} />
    <Choices x={120} y={620} start={() => 0} items={['13', '15', '17', '18', '19'].map((s) => <Tex key={s} tex={s} size={52} />)} />
    <Countdown scene={scene} seconds={5} x={1665} y={520} tick={TICK} />
  </>
);

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cols = ['2^0=1', '2^1=2', '2^2=4'];
  const rows = ['3^0=1', '3^1=3'];
  const vals = [['1', '2', '4'], ['3', '6', '12']];
  const cx = (c: number) => 760 + c * 300;
  const ry = (r: number) => 450 + r * 140;
  const colOn = win(f, L(scene, 1, 0.55), L(scene, 2, 0));
  const rowOn = win(f, L(scene, 2, 0.4), L(scene, 3, 0));
  const flash = win(f, L(scene, 3, 0.7), L(scene, 3, 0.95));
  return (
    <>
      <T x={120} y={150} tex="12=2^2\times3^1" size={84} start={0} />
      {cols.map((t, c) => (
        <At key={t} x={cx(c)} y={330} start={L(scene, 1, 0.2 + c * 0.15)} center>
          <div style={{ background: PUR + (colOn > 0 ? '33' : '00'), borderRadius: 16, padding: '4px 22px' }}><Tex tex={t} size={56} color={PUR} /></div>
        </At>
      ))}
      {rows.map((t, r) => (
        <At key={t} x={460} y={ry(r) - 40} start={L(scene, 2, 0.15 + r * 0.25)} center>
          <div style={{ background: AMB + (rowOn > 0 ? '33' : '00'), borderRadius: 16, padding: '4px 22px' }}><Tex tex={t} size={56} color={AMB} /></div>
        </At>
      ))}
      {vals.map((row, r) => row.map((v, c) => {
        const st = L(scene, 3, 0.05 + (r * 3 + c) * 0.07);
        return (
          <At key={`${r}${c}`} x={cx(c)} y={ry(r) - 38} start={st} center>
            <div style={{ width: 200, height: 96, borderRadius: 18, background: '#fff', border: `4px solid ${GRN}`, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.ink, lineHeight: '88px' }}>{v}</div>
          </At>
        );
      }))}
      <At x={120} y={730} start={L(scene, 3, 0.5)}>
        <Tex tex={`(${tc(PUR, '2+1')})\\times(${tc(AMB, '1+1')})=3\\times2=6`} size={flash > 0 ? 70 : 64} />
      </At>
    </>
  );
};

const Shapes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = ['18', '9\\times2', '6\\times3', '3\\times3\\times2'];
  const exps = ['17', '8,\\ 1', '5,\\ 2', '2,\\ 2,\\ 1'];
  const shapes = ['p^{17}', 'p^8q', 'p^5q^2', 'p^2q^2r'];
  const cols = [GREY, AMB, PUR, GRN];
  const pulse = win(f, L(scene, 3, 0.25), L(scene, 3, 0.7));
  return (
    <>
      <T x={120} y={170} tex="18=?" size={110} start={0} end={L(scene, 1, 0.05)} />
      {rows.map((t, i) => (
        <Fragment key={i}>
          <T x={160} y={190 + i * 120} tex={t} size={68} start={L(scene, 1, 0.12 + i * 0.22)} />
          <T x={720} y={190 + i * 120} tex={`\\to\\ ${exps[i]}`} size={68} start={L(scene, 2, 0.15 + i * 0.12)} color={cols[i]} />
          <At x={1250} y={190 + i * 120} start={L(scene, 2, 0.45 + i * 0.12)} style={{ transform: `scale(${1 + 0.18 * pulse})`, transformOrigin: 'left center' }}>
            <Tex tex={shapes[i]} size={72} color={cols[i]} />
          </At>
        </Fragment>
      ))}
      <Note x={160} y={700} start={L(scene, 3, 0.2)} color={C.ink} size={56}>p, q, r: different primes</Note>
    </>
  );
};

const Eight: SceneComponent = ({ scene }) => (
  <>
    <T x={120} y={160} tex="2^{17}=131072" size={68} start={L(scene, 0, 0.3)} color={RED} />
    <Badge x={820} y={170} ok={false} start={L(scene, 0, 0.85)} />
    <T x={120} y={290} tex="p^8q:\ 2^8=256" size={68} start={L(scene, 1, 0.3)} color={AMB} />
    <T x={120} y={420} tex="256\times3=768" size={68} start={L(scene, 2, 0.35)} />
    <Chip x={640} y={430} start={L(scene, 2, 0.6)} color={AMB} solid>works</Chip>
    <T x={120} y={550} tex="256\times5=1280" size={68} start={L(scene, 3, 0.2)} />
    <Badge x={700} y={558} ok={false} start={L(scene, 3, 0.4)} />
    <T x={120} y={680} tex="3^8=6561" size={68} start={L(scene, 3, 0.5)} />
    <Badge x={540} y={688} ok={false} start={L(scene, 3, 0.65)} />
    <Score counts={[{ start: L(scene, 3, 0.85), value: '1' }, null, null]} />
  </>
);

const Five: SceneComponent = ({ scene }) => (
  <>
    <T x={100} y={160} tex="2^5=32" size={68} start={L(scene, 0, 0.3)} color={PUR} />
    <T x={100} y={290} tex="3^2:\ 32\times9=288" size={54} start={L(scene, 1, 0.3)} />
    <Badge x={620} y={290} ok start={L(scene, 1, 0.45)} size={56} />
    <T x={100} y={400} tex="5^2:\ 32\times25=800" size={54} start={L(scene, 1, 0.55)} />
    <Badge x={680} y={400} ok start={L(scene, 1, 0.7)} size={56} />
    <T x={100} y={510} tex="7^2:\ 32\times49=1568" size={54} start={L(scene, 1, 0.82)} />
    <Badge x={676} y={510} ok={false} start={L(scene, 1, 0.95)} size={56} />
    <At x={680} y={160} start={L(scene, 2, 0.1)} style={{ fontSize: 76, fontWeight: 900, color: PUR }}>⇄</At>
    <T x={780} y={160} tex="3^5=243" size={68} start={L(scene, 2, 0.35)} color={PUR} />
    <T x={780} y={290} tex="2^2:\ 243\times4=972" size={54} start={L(scene, 3, 0.2)} />
    <Badge x={1330} y={290} ok start={L(scene, 3, 0.5)} size={56} />
    <T x={780} y={400} tex="5^2:\ 243\times25=6075" size={50} start={L(scene, 3, 0.62)} color={GREY} />
    <T x={780} y={500} tex="5^5=3125" size={50} start={L(scene, 3, 0.74)} color={GREY} />
    <Badge x={1140} y={505} ok={false} start={L(scene, 3, 0.85)} size={50} />
    <Score counts={[{ start: 0, value: '1' }, { start: L(scene, 3, 0.9), value: '3' }, null]} />
  </>
);

const Squares: SceneComponent = ({ scene }) => {
  const Y = [280, 362, 444, 526, 608];
  const pairs = ['2,\\ 3', '2,\\ 5', '2,\\ 7', '3,\\ 5', '3,\\ 7'];
  const sq = ['36', '100', '196', '225', '441'];
  const cnt = ['7', '2', '2', '1', '1'];
  const rowStart = [L(scene, 1, 0.1), L(scene, 3, 0.1), L(scene, 4, 0.1), L(scene, 5, 0.1), L(scene, 6, 0.1)];
  const cntStart = [L(scene, 2, 0.85), L(scene, 3, 0.8), L(scene, 4, 0.8), L(scene, 5, 0.8), L(scene, 6, 0.8)];
  const rs: [number, string[]][] = [[L(scene, 3, 0.45), ['3', '7']], [L(scene, 4, 0.45), ['3', '5']], [L(scene, 5, 0.45), ['2']], [L(scene, 6, 0.45), ['2']]];
  const primes = ['2', '3', '5', '7', '11', '13', '17', '19', '23'];
  const px = (i: number) => 560 + [0, 63, 126, 189, 252, 344, 436, 528, 620][i];
  return (
    <>
      <T x={120} y={120} tex="p^2\times q^2\times r" size={60} start={L(scene, 0, 0.3)} color={GRN} />
      <Note x={120} y={215} start={L(scene, 1, 0.05)} color={GREY} size={40}>pair</Note>
      <Note x={300} y={215} start={L(scene, 1, 0.05)} color={GREY} size={40}>square part</Note>
      <Note x={560} y={215} start={L(scene, 1, 0.05)} color={GREY} size={40}>third prime r</Note>
      <Note x={1230} y={215} start={L(scene, 1, 0.05)} color={GREY} size={40}>how many</Note>
      {pairs.map((p, i) => (
        <Fragment key={i}>
          <T x={120} y={Y[i]} tex={p} size={54} start={rowStart[i]} />
          <T x={300} y={Y[i]} tex={sq[i]} size={54} start={rowStart[i]} color={GRN} />
          <At x={1300} y={Y[i] - 6} start={cntStart[i]} style={{ fontSize: 60, fontWeight: 900, color: GRN }}>{cnt[i]}</At>
        </Fragment>
      ))}
      {/* row 1: bound on r, then the primes */}
      <T x={560} y={Y[0]} tex="36\times27=972,\ 36\times28=1008" size={48} start={L(scene, 1, 0.55)} end={L(scene, 2, 0.05)} />
      <At x={560} y={Y[0] + 64} start={L(scene, 1, 0.85)} end={L(scene, 2, 0.05)} style={{ fontSize: 44, fontWeight: 800, color: GRN }}>r ≤ 27</At>
      {primes.map((p, i) => (
        <Chip key={p} x={px(i)} y={Y[0] - 6} start={L(scene, 2, 0.12 + i * 0.06)} color={i < 2 ? GREY : GRN} size={48} pad={8} strike={i < 2 && true} dashed={i < 2}>{p}</Chip>
      ))}
      {rs.map(([st, ch], i) => ch.map((p, j) => <Chip key={`${i}${p}`} x={560 + j * 100} y={Y[i + 1] - 6} start={st + j * 6} color={GRN} size={48}>{p}</Chip>))}
      <T x={800} y={Y[2]} tex="196\times5=980" size={48} start={L(scene, 4, 0.6)} color={GREY} />
      <T x={680} y={Y[3]} tex="225\times7=1575" size={48} start={L(scene, 5, 0.6)} color={RED} />
      <T x={680} y={Y[4]} tex="441\times2=882" size={48} start={L(scene, 6, 0.6)} color={GREY} />
      {/* L8: struck rows */}
      <T x={120} y={695} tex="2,11:\ 484\times3=1452" size={48} start={L(scene, 7, 0.2)} color={RED} />
      <T x={770} y={695} tex="3,11:\ 1089" size={48} start={L(scene, 7, 0.45)} color={RED} />
      <T x={1120} y={695} tex="5,7:\ 1225" size={48} start={L(scene, 7, 0.65)} color={RED} />
      <T x={120} y={760} tex="7+2+2+1+1=13" size={64} start={L(scene, 8, 0.35)} color={GRN} />
      <Score counts={[{ start: 0, value: '1' }, { start: 0, value: '3' }, { start: L(scene, 8, 0.55), value: '13' }]} />
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mv = ease(f, L(scene, 0, 0.1), 24);
  return (
    <>
      <Score counts={[{ start: 0, value: '1' }, { start: 0, value: '3' }, { start: 0, value: '13' }]} move={mv} />
      <T x={600} y={350} tex="+" size={80} start={L(scene, 0, 0.5)} />
      <T x={1100} y={350} tex="+" size={80} start={L(scene, 0, 0.5)} />
      <T x={500} y={600} tex="=\ 17" size={170} start={L(scene, 1, 0.1)} color={GRN} />
      <Answer x={1500} y={700} value="C" start={L(scene, 1, 0.9)} chime={CHIME} />
    </>
  );
};

type Fam = { ex: number[]; letters: string; color: string; x0: number; odd: number };
const FAMS: Fam[] = [
  { ex: [17], letters: 'p', color: GREY, x0: 110, odd: 0 },
  { ex: [8, 1], letters: 'pq', color: AMB, x0: 280, odd: 1 },
  { ex: [5, 2], letters: 'pq', color: PUR, x0: 520, odd: 0 },
  { ex: [2, 2, 1], letters: 'pqr', color: GRN, x0: 760, odd: 2 },
];
const Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = win(f, L(scene, 0, 0.5), L(scene, 1, 0.1)) * (0.6 + 0.4 * Math.sin(f / 5));
  const lift = ease(f, L(scene, 1, 0.1), 22);
  const BASE = 660;
  return (
    <>
      {FAMS.map((fm, a) =>
        fm.ex.map((n, c) => (
          <Tower key={`${a}${c}`} x={fm.x0 + c * 70} base={BASE} n={n} color={fm.color} label={fm.letters[c]} start={L(scene, 0, 0.05 + a * 0.08)} glow={c === fm.odd ? glow : 0} lift={c === fm.odd ? lift : 0} />
        )),
      )}
      <Note x={120} y={750} start={L(scene, 1, 0.5)} color={GRN} size={50}>what is left: a perfect square</Note>
      <T x={1060} y={180} tex="n=\text{square}\times\text{prime}" size={58} start={L(scene, 2, 0.15)} />
      <T x={1060} y={290} tex="\text{square}\times2\le n<1000" size={58} start={L(scene, 2, 0.5)} />
      <T x={1060} y={400} tex="\text{square}<500" size={64} start={L(scene, 2, 0.8)} color={PUR} />
      <T x={1060} y={540} tex="22^2=484" size={64} start={L(scene, 3, 0.3)} />
      <Badge x={1460} y={548} ok start={L(scene, 3, 0.5)} />
      <T x={1060} y={650} tex="23^2=529" size={64} start={L(scene, 3, 0.6)} />
      <Badge x={1460} y={658} ok={false} start={L(scene, 3, 0.8)} />
    </>
  );
};

const Scan: SceneComponent = ({ scene }) => {
  const nums = [6, 10, 12, 14, 15, 18, 20, 21, 22];
  const grn = new Set([6, 10, 14, 15, 21]);
  const pur = new Set([12, 18, 20]);
  const cnts: Record<number, string> = { 6: '7', 10: '2', 14: '2', 15: '1', 21: '1' };
  const f = useCurrentFrame();
  const xs = [120, 260, 440, 620, 800, 980, 1160, 1340, 1520].slice(0, 9);
  const colOf = (n: number) => (f >= L(scene, 2, 0.1) && grn.has(n) ? GRN : f >= L(scene, 3, 0.1) && pur.has(n) ? PUR : GREY);
  return (
    <>
      <T x={120} y={150} tex="16^2\times3=2^8\times3=768" size={64} start={L(scene, 0, 0.3)} color={AMB} />
      <Note x={120} y={250} start={L(scene, 0, 0.55)} end={L(scene, 1, 0)} color={C.ink} size={48}>one prime: only p⁸q is left</Note>
      <Note x={120} y={250} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} color={C.ink} size={48}>numbers to square</Note>
      {nums.map((n, i) => (
        <Chip key={n} x={xs[i]} y={340} start={L(scene, 1, 0.3 + i * 0.06)} color={colOf(n)} size={56} solid={colOf(n) !== GREY} dashed={colOf(n) === GREY} strike={n === 22 && f >= L(scene, 4, 0.4)}>{n}</Chip>
      ))}
      {Object.entries(cnts).map(([n, v], i) => (
        <At key={n} x={xs[nums.indexOf(+n)] + 30} y={440} start={L(scene, 2, 0.2 + i * 0.1)} style={{ fontSize: 52, fontWeight: 900, color: GRN }}>{v}</At>
      ))}
      <T x={120} y={510} tex="7+2+2+1+1=13" size={60} start={L(scene, 2, 0.7)} color={GRN} />
      {/* line 4: doubled primes */}
      <T x={120} y={605} tex="12^2\times2=144\times2=288" size={52} start={L(scene, 3, 0.2)} end={L(scene, 4, 0)} color={PUR} />
      <T x={120} y={680} tex="18^2\times3=324\times3=972" size={52} start={L(scene, 3, 0.45)} end={L(scene, 4, 0)} color={PUR} />
      <T x={120} y={755} tex="20^2\times2=400\times2=800" size={52} start={L(scene, 3, 0.7)} end={L(scene, 4, 0)} color={PUR} />
      <T x={1020} y={605} tex="12=2^2\times3" size={52} start={L(scene, 3, 0.25)} end={L(scene, 4, 0)} />
      <T x={1020} y={680} tex="12^2=2^4\times3^2" size={52} start={L(scene, 3, 0.4)} end={L(scene, 4, 0)} />
      <T x={1020} y={755} tex="2^4\times2=2^5" size={52} start={L(scene, 3, 0.6)} end={L(scene, 4, 0)} color={PUR} />
      <T x={120} y={620} tex="22^2\times3=484\times3=1452" size={56} start={L(scene, 4, 0.35)} end={L(scene, 5, 0)} color={RED} />
      <Badge x={1000} y={625} ok={false} start={L(scene, 4, 0.6)} end={L(scene, 5, 0)} size={56} />
      <T x={120} y={620} tex="1+13+3=17" size={84} start={L(scene, 5, 0.3)} color={GRN} />
      <At x={120} y={760} start={L(scene, 6, 0.2)} style={{ fontSize: 50, fontWeight: 800, color: AMB }}>shapes: build the list</At>
      <At x={820} y={760} start={L(scene, 6, 0.55)} style={{ fontSize: 50, fontWeight: 800, color: PUR }}>squares: check the list</At>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const head = (letter: string, tex: string, i: number, end?: number) => (
    <>
      <At x={120} y={150} start={L(scene, i, 0.05)} end={end}><div style={{ background: RED, color: '#fff', borderRadius: 18, padding: '0 28px', fontSize: 84, fontWeight: 900 }}>{letter}</div></At>
      <T x={280} y={150} tex={tex} size={90} start={L(scene, i, 0.1)} end={end} color={RED} />
    </>
  );
  const primes = ['2', '3', '5', '7', '11', '13', '17', '19', '23'];
  return (
    <>
      {head('A', '13', 0, L(scene, 1, 0))}
      {[['p^8q', AMB], ['p^5q^2', PUR]].map(([t, c], i) => (
        <At key={t} x={120 + i * 560} y={360} start={L(scene, 0, 0.45 + i * 0.12)} end={L(scene, 1, 0)}>
          <div style={{ width: 500, height: 170, borderRadius: 22, border: `6px dashed ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30 }}><Tex tex={t} size={64} color={c} /><span style={{ fontSize: 64, fontWeight: 900, color: GREY }}>?</span></div>
        </At>
      ))}
      <At x={1240} y={360} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)}>
        <div style={{ width: 500, height: 170, borderRadius: 22, border: `6px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30 }}><Tex tex="p^2q^2r" size={64} color={GRN} /><span style={{ fontSize: 72, fontWeight: 900, color: GRN }}>13</span></div>
      </At>

      {head('B', '13+2=15', 1, L(scene, 2, 0))}
      {['288', '800'].map((v, i) => <Chip key={v} x={120 + i * 260} y={360} start={L(scene, 1, 0.35 + i * 0.15)} end={L(scene, 2, 0)} color={PUR} solid size={64}>{v}</Chip>)}
      {[['768', AMB], ['972', PUR]].map(([v, c], i) => (
        <At key={v} x={750 + i * 400} y={360} start={L(scene, 1, 0.6 + i * 0.15)} end={L(scene, 2, 0)}>
          <div style={{ textAlign: 'center' }}><Chip x={0} y={0} start={0} color={GREY} dashed size={64}>{v}</Chip><div style={{ marginTop: 100, fontSize: 48, fontWeight: 800, color: RED }}>missing</div></div>
        </At>
      ))}

      {head('D', '17+1=18', 2, L(scene, 3, 0))}
      <T x={120} y={330} tex="36\times27=972" size={64} start={L(scene, 2, 0.35)} end={L(scene, 3, 0)} />
      <T x={120} y={450} tex="27=3\times3\times3" size={64} start={L(scene, 2, 0.5)} end={L(scene, 3, 0)} color={RED} />
      <At x={800} y={350} start={L(scene, 2, 0.65)} end={L(scene, 3, 0)} style={{ fontSize: 80, fontWeight: 900, color: RED }}>→</At>
      <T x={1000} y={330} tex="243\times4=972" size={64} start={L(scene, 2, 0.65)} end={L(scene, 3, 0)} color={PUR} />
      <Note x={1000} y={450} start={L(scene, 2, 0.8)} end={L(scene, 3, 0)} color={RED} size={56}>same number</Note>

      {head('E', '17+2=19', 3)}
      <T x={120} y={290} tex="36\times r" size={64} start={L(scene, 3, 0.25)} />
      {primes.map((p, i) => <Chip key={p} x={400 + [0, 95, 190, 285, 380, 500, 620, 740, 860][i]} y={290} start={L(scene, 3, 0.3 + i * 0.04)} color={i < 2 ? RED : GRN} size={48} solid={i < 2}>{p}</Chip>)}
      <T x={120} y={480} tex="36\times2=72=2^3\times3^2" size={60} start={L(scene, 4, 0.15)} />
      <T x={120} y={580} tex="4\times3=12\ \text{divisors}" size={60} start={L(scene, 4, 0.45)} color={RED} />
      <T x={120} y={700} tex="36\times3=108:\ 12\ \text{divisors too}" size={52} start={L(scene, 4, 0.75)} color={GREY} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <QText x={120} y={200} w={1680} size={68} n="100" d="12" m1={L(scene, 0, 0.5)} m2={L(scene, 0, 0.75)} />
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QText x={120} y={150} w={1250} size={56} n="100" d="12" m1={0} m2={0} />
    <Countdown scene={scene} seconds={5} x={1665} y={520} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => (
  <>
    {['12\\to p^{11}', '6\\times2\\to p^5q', '4\\times3\\to p^3q^2', '3\\times2\\times2\\to p^2qr'].map((t, i) => (
      <T key={i} x={120} y={150 + i * 100} tex={t} size={56} start={L(scene, 0, 0.2 + i * 0.2)} />
    ))}
    <T x={760} y={150} tex="2^{11}=2048" size={52} start={L(scene, 1, 0.1)} color={RED} />
    <Badge x={1150} y={152} ok={false} start={L(scene, 1, 0.25)} size={52} />
    <T x={640} y={250} tex="32\times3=96" size={52} start={L(scene, 1, 0.4)} />
    <Badge x={978} y={252} ok start={L(scene, 1, 0.55)} size={52} />
    <T x={1100} y={250} tex="32\times5=160" size={52} start={L(scene, 1, 0.7)} color={GREY} />
    <Badge x={1472} y={252} ok={false} start={L(scene, 1, 0.85)} size={52} />
    <T x={600} y={350} tex="8\times9=72" size={52} start={L(scene, 2, 0.15)} />
    <Badge x={902} y={352} ok start={L(scene, 2, 0.3)} size={52} />
    <T x={985} y={350} tex="27\times4=108" size={52} start={L(scene, 2, 0.45)} color={GREY} />
    <Badge x={1355} y={352} ok={false} start={L(scene, 2, 0.55)} size={52} />
    <T x={1440} y={350} tex="8\times25=200" size={48} start={L(scene, 2, 0.65)} color={GREY} />
    <Badge x={1785} y={352} ok={false} start={L(scene, 2, 0.75)} size={48} />
    <T x={120} y={560} tex="4\times3\times5=60" size={56} start={L(scene, 3, 0.25)} />
    <T x={640} y={560} tex="4\times3\times7=84" size={56} start={L(scene, 3, 0.5)} />
    <T x={1160} y={560} tex="9\times2\times5=90" size={56} start={L(scene, 3, 0.7)} />
    <T x={120} y={650} tex="4\times3\times11=132" size={48} start={L(scene, 3, 0.75)} color={GREY} />
    <T x={640} y={650} tex="9\times2\times7=126" size={48} start={L(scene, 3, 0.85)} color={GREY} />
    <T x={120} y={730} tex="1+1+3=5" size={76} start={L(scene, 3, 0.9)} color={GRN} />
    <Answer x={1770} y={690} value="5" start={L(scene, 3, 0.99)} chime={CHIME} />
  </>
);

const Recap: SceneComponent = ({ scene }) => (
  <>
    {['find every shape', 'list from the smallest primes', 'stop at the limit'].map((t, i) => (
      <At key={t} x={120} y={160 + i * 100} start={L(scene, 0, 0.1 + i * 0.25)} style={{ fontSize: 52, fontWeight: 900, color: '#fff', background: [PUR, GRN, AMB][i], borderRadius: 999, padding: '10px 34px' }}>{t}</At>
    ))}
    {[['p^8q', AMB], ['p^5q^2', PUR], ['p^2q^2r', GRN]].map(([t, c], i) => (
      <T key={t} x={300 + i * 480} y={540} tex={t} size={90} start={L(scene, 0, 0.2 + i * 0.12)} color={c} />
    ))}
    <SignOff start={L(scene, 1, 0.1)} text="You have got this!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rule': Rule,
  'sol1-shapes': Shapes,
  'sol1-eight': Eight,
  'sol1-five': Five,
  'sol1-squares': Squares,
  'sol1-total': Total,
  'sol2-idea': Idea,
  'sol2-scan': Scan,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'var-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: solid green 2, 2, 1 towers beside two dashed "?" towers of equal height. No answer. */
export const Thumb: React.FC = () => {
  const B = 118;
  const col = (x: number, n: number, color: string, label?: string) => (
    <>
      {Array.from({ length: n }, (_, k) => <div key={k} style={{ position: 'absolute', left: x, top: 470 - (k + 1) * (B + 8), width: B, height: B, borderRadius: 22, background: color }} />)}
      {label && <div style={{ position: 'absolute', left: x, top: 484, width: B, textAlign: 'center', fontSize: 64, fontWeight: 900, color }}>{label}</div>}
    </>
  );
  const ghost = (x: number) => (
    <div style={{ position: 'absolute', left: x, top: 470 - 2 * (B + 8) + 8, width: B, height: 2 * (B + 8) - 8, borderRadius: 22, border: `8px dashed ${GREY}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, color: GREY }}>?</div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}><span style={{ color: RED }}>Missed</span> a</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}>Shape?</span>]}>
      <div style={{ position: 'relative', width: 700, height: 620 }}>
        {col(0, 2, GRN, 'p')}
        {col(138, 2, GRN, 'q')}
        {col(276, 1, GRN, 'r')}
        {ghost(444)}
        {ghost(582)}
        <div style={{ position: 'absolute', left: 0, top: 80, fontSize: 64, fontWeight: 900, color: '#fff', background: PUR, borderRadius: 999, padding: '2px 34px', fontFamily: NUNITO }}>18 divisors</div>
      </div>
    </ThumbFrame>
  );
};

