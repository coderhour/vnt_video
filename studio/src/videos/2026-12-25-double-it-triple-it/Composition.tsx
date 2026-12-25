import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-double-it-triple-it';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const TEAL = '#0cc281'; // N's own divisors
const PUR = '#7b61ff'; // new from x2
const ORG = '#f59e0b'; // new from x3 (variant: x5)
const GREY = '#8a91a0';
const RED = C.red;
const OK = C.green;

const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const T = (s: string, size = 44) => <Tex tex={s} size={size} />;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- ROW GRID (brief.md): tiles 72, pitch 84, first column x = 460, row y = 300 / 400 / 500 ----------
const gx = (c: number) => 460 + 84 * (c - 1);
const GY = [300, 400, 500];

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number; center?: boolean }> = ({ x, y, tex, start, size = 52, color = C.ink, out, center }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - 900 : x, top: y, width: center ? 1800 : undefined, display: center ? 'flex' : undefined, justifyContent: 'center', whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Words: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; out?: number; w?: number; align?: 'left' | 'center' | 'right'; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, out, w = 900, align = 'left', children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: 900, color, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 120, y, w = 1680, start, out, border, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 48 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Cross: React.FC<{ s?: number; o?: number }> = ({ s = 56, o = 1 }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 3L17 17M17 3L3 17" stroke={RED} strokeWidth={3.6} strokeLinecap="round" fill="none" /></svg>
);

/** A red-bordered trap card with a cross that appears at `mstart`. */
const TrapCard: React.FC<{ x?: number; y: number; start: number; mstart: number; out?: number; children: React.ReactNode; size?: number }> = ({ x = 360, y, start, mstart, out, children, size = 64 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, border: `7px solid ${RED}`, background: C.card, borderRadius: 28, padding: '8px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 28, transform: s.transform, opacity: o }}>
      <span>{children}</span>
      <Cross s={size * 0.9} o={ease(f, mstart, 10)} />
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; letter?: string }> = ({ x, y, value, start, letter }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 96, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {letter && <span style={{ fontSize: 70, opacity: 0.85 }}>{letter}</span>}
      {value}
    </div>
  );
};

const CHV = ['34', '36', '40', '44', '48'];
const ChoiceRow: React.FC<{ y: number; start: number; x?: number; size?: number; vals?: string[] }> = ({ y, start, x = 120, size = 80, vals = CHV }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24 }}>
      {vals.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: C.card, borderRadius: 22, padding: '8px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ opacity: 0.6, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

/** One divisor tile (SVG). Moves from `from` to `to`; blank unless `text`. `split` paints the lower-right half in a second colour. */
const Tl: React.FC<{ to: Pt; from?: Pt; start: number; dur?: number; color: string; text?: string; size?: number; out?: number; split?: string; dash?: boolean; o?: number; rot?: number }> = ({
  to, from, start, dur = 18, color, text, size = 72, out, split, dash, o = 1, rot = 0,
}) => {
  const f = useCurrentFrame();
  const t = ease(f, start, dur);
  const p = from ? lerp(from, to, t) : to;
  const op = (from ? Math.min(1, t * 6) : t) * (out === undefined ? 1 : 1 - ease(f, out, 8)) * o;
  if (op <= 0) return null;
  const h = size / 2;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) rotate(${rot * (1 - t)})`} opacity={op}>
      {dash ? (
        <rect x={-h} y={-h} width={size} height={size} rx={size * 0.2} fill="none" stroke={color} strokeWidth={5} strokeDasharray="12 9" />
      ) : (
        <>
          <rect x={-h} y={-h} width={size} height={size} rx={size * 0.2} fill={color} />
          {split && <path d={`M ${h} ${-h} L ${h} ${h} L ${-h} ${h} Z`} fill={split} />}
          {split && <rect x={-h} y={-h} width={size} height={size} rx={size * 0.2} fill="none" stroke="#fff" strokeWidth={2} />}
        </>
      )}
      {text && <text x={0} y={2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size * 0.5} textAnchor="middle" dominantBaseline="central">{text}</text>}
    </g>
  );
};

const SLbl: React.FC<{ x: number; y: number; text: string; start: number; out?: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ x, y, text, start, out, color = GREY, size = 48, anchor = 'end' }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (o <= 0) return null;
  return <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={800} fontSize={size} textAnchor={anchor} dominantBaseline="central">{text}</text>;
};

const Title: React.FC<{ start: number; out?: number; children: React.ReactNode; x?: number }> = ({ start, out, children, x = 960 }) => (
  <Words x={x - 700} y={92} start={start} out={out} size={64} w={1400} align="center">{children}</Words>
);

/** Loose pile of `n` tiles (seeded jitter, no rows or columns visible). */
const pile = (n: number, cx: number, cy: number): { p: Pt; rot: number }[] =>
  range(n).map((i) => {
    const cc = i % 7, rr = Math.floor(i / 7), rows = Math.ceil(n / 7);
    const j = (k: number) => ((Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1 - 0.5;
    return { p: [cx + (cc - 3) * 96 + j(1) * 12, cy + (rr - (rows - 1) / 2) * 96 + j(2) * 12], rot: j(3) * 12 };
  });

const Pulse: React.FC<{ x: number; y: number; w: number; h: number; a: number; b: number; color: string }> = ({ x, y, w, h, a, b, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 6) * (1 - ease(f, b, 10));
  if (o <= 0) return null;
  return <rect x={x} y={y} width={w} height={h} rx={16} fill="none" stroke={color} strokeWidth={6} opacity={o} />;
};

/** Band: a block of player dots that fades out toward its edges so it can't be counted. */
const Band: React.FC<{ id: string; cx: number; cy: number; cols: number; rows: number; pitch?: number; color: string; o?: number }> = ({ id, cx, cy, cols, rows, pitch = 46, color, o = 1 }) => {
  if (o <= 0) return null;
  const w = cols * pitch, h = rows * pitch;
  return (
    <g opacity={o}>
      <defs>
        <radialGradient id={`g-${id}`}>
          <stop offset="0.35" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <mask id={`m-${id}`}>
          <rect x={cx - w / 2 - 20} y={cy - h / 2 - 20} width={w + 40} height={h + 40} fill={`url(#g-${id})`} />
        </mask>
      </defs>
      <g mask={`url(#m-${id})`}>
        {range(rows).flatMap((r) => range(cols).map((c) => <circle key={`${r}-${c}`} cx={cx - w / 2 + pitch / 2 + c * pitch} cy={cy - h / 2 + pitch / 2 + r * pitch} r={13} fill={color} />))}
      </g>
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const sw = ease(f, c(0, 0.45), 20);
  const slide = ease(f, c(1, 0), 24);
  return (
    <>
      <Chip x={342} y={170} start={2} color={TEAL}>N players</Chip>
      <Chip x={358} y={690} start={c(0, 0.55)} color={TEAL}>20 ways</Chip>
      <Chip x={1260} y={170} start={c(1, 0.1)} color={PUR}>2 × N players</Chip>
      <Chip x={1318} y={690} start={c(1, 0.5)} color={PUR}>24 ways</Chip>
      <Stage>
        <Band id="a1" cx={480} cy={430} cols={12} rows={5} color={TEAL} o={ease(f, 0, 10) * (1 - sw)} />
        <Band id="a2" cx={480} cy={430} cols={10} rows={6} color={TEAL} o={sw} />
        <Band id="b" cx={1440 + (1 - slide) * 700} cy={430} cols={20} rows={6} pitch={40} color={PUR} o={slide} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card y={130} start={0} size={56}>
        A positive integer N has <Mark on={c(0, 0.25)}>20</Mark> positive divisors. <Mark on={c(0, 0.62)}>2N has 24</Mark>, and <Mark on={c(1, 0.05)}>3N has 30</Mark>.{' '}
        <Mark on={c(1, 0.55)}>How many positive divisors does 6N have?</Mark>
      </Card>
      <ChoiceRow y={520} start={c(1, 0.7)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const out1 = c(1, 0);
  const bo = ease(f, 2, 12) * (1 - ease(f, out1, 10));
  const CW = 380, GAP = 50, X0 = 120;
  const cardX = (i: number) => X0 + i * (CW + GAP);
  const cards: [string, string, number, string][] = [['N', '20', c(1, 0.3), TEAL], ['2N', '24', c(1, 0.55), PUR], ['3N', '30', c(1, 0.8), ORG]];
  const glow = ease(f, c(2, 0.15), 10);
  return (
    <>
      <Words x={760} y={300} start={c(0, 0.3)} out={out1} size={56} w={1000} color={TEAL}>number of rows = a divisor of N</Words>
      <Words x={760} y={400} start={c(0, 0.6)} out={out1} size={48} w={1000} color={GREY}>nothing left over</Words>
      {cards.map(([n, v, s, k], i) => (
        <Card key={n} x={cardX(i)} y={330} w={CW} start={s} size={64} border={k}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 900 }}><span>{n}</span><span style={{ color: GREY }}>→</span><span style={{ color: k }}>{v}</span></div>
        </Card>
      ))}
      <Words x={cardX(0) + 20} y={470} start={c(1, 0.4)} size={48} color={GREY} w={340}>N = ?</Words>
      <div style={{ position: 'absolute', left: cardX(3), top: 330, width: CW, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 30px', fontSize: 64, fontWeight: 900, border: `7px solid ${OK}`, boxShadow: `0 0 ${50 * glow}px rgba(33,196,93,${0.6 * glow})`, display: 'flex', justifyContent: 'space-between', ...fadeUp(f, c(2, 0.1)) }}>
        <span>6N</span><span style={{ color: GREY }}>→</span><span style={{ color: OK }}>?</span>
      </div>
      <Eq x={cardX(3) - 40} y={470} start={c(2, 0.5)} size={56} tex={`6N=3\\times2N`} />
      <Stage>
        <Band id="as" cx={460} cy={380} cols={12} rows={5} color={TEAL} o={bo} />
        <g opacity={bo}>
          <path d="M 190 250 L 170 250 L 170 510 L 190 510" fill="none" stroke={TEAL} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 124, width: 1680, textAlign: 'center', fontSize: 46, fontWeight: 800, ...fadeUp(f, 6) }}>
        N has 20 divisors, 2N has 24, 3N has 30. How many divisors does 6N have?
      </div>
      <ChoiceRow y={206} start={10} x={460} size={64} />
      <Countdown scene={scene} seconds={5} x={960} y={570} tick={TICK} />
    </>
  );
};

const Twelve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const RY = [340, 480, 620, 760];
  const CX = [760, 920];
  const lineP = (i: number): Pt => [960 + (i - 2.5) * 160, 250];
  // divisor -> [row, col]
  const D: [string, number, number][] = [['1', 0, 0], ['2', 1, 0], ['3', 0, 1], ['4', 2, 0], ['6', 1, 1], ['12', 2, 1]];
  const order = ['1', '2', '3', '4', '6', '12'];
  return (
    <>
      <Title start={4}>Sort by twos</Title>
      <Eq x={1150} y={300} start={c(3, 0.3)} size={64} tex={`12\\times2=24`} />
      <Eq x={1150} y={420} start={c(4, 0.45)} size={56} tex={`6+2=${col(PUR, '8')}\\text{ divisors}`} />
      <Stage>
        {['no 2s', 'one 2', 'two 2s'].map((t, r) => <SLbl key={t} x={690} y={RY[r]} text={t} start={c(1, 0.3 + 0.08 * r)} />)}
        <SLbl x={690} y={RY[3]} text="three 2s" start={c(3, 0.45)} />
        {D.map(([t, r, k]) => {
          const i = order.indexOf(t);
          return <Tl key={t} from={lineP(i)} to={[CX[k], RY[r]]} start={c(1, 0.1 + 0.06 * (r * 2 + k))} dur={22} color={TEAL} text={t} size={100} o={1} />;
        })}
        {/* first-appearance of the line of six */}
        {order.map((t, i) => <Tl key={`l${t}`} to={lineP(i)} start={4 + i * 4} out={c(1, 0.1)} color={TEAL} text={t} size={100} />)}
        {/* x2 arrows between the rows */}
        {[0, 1].map((r) => {
          const o = ease(f, c(2, 0.15 + 0.18 * r), 10);
          const y0 = RY[r] + 52, y1 = RY[r + 1] - 54;
          return (
            <g key={r} opacity={o}>
              {CX.map((x) => (
                <path key={x} d={`M ${x} ${y0} L ${x} ${y1} M ${x - 11} ${y1 - 12} L ${x} ${y1} L ${x + 11} ${y1 - 12}`} fill="none" stroke={GREY} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
              ))}
              <text x={1020} y={(RY[r] + RY[r + 1]) / 2} fill={GREY} fontFamily={NUNITO} fontWeight={900} fontSize={48} dominantBaseline="central">× 2</text>
            </g>
          );
        })}
        <g opacity={ease(f, c(2, 0.6), 12)}>
          <path d="M 710 268 L 710 252 L 970 252 L 970 268" fill="none" stroke={TEAL} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          <text x={1000} y={252} fill={TEAL} fontFamily={NUNITO} fontWeight={900} fontSize={48} dominantBaseline="central">same length</text>
        </g>
        {/* the new row */}
        {CX.map((x) => <Tl key={`g${x}`} to={[x, RY[3]]} start={c(3, 0.45)} dash color={PUR} out={c(4, 0.1)} />)}
        <Tl to={[CX[0], RY[3]]} start={c(4, 0.15)} color={PUR} text="8" size={100} from={[1500, RY[3] - 120]} />
        <Tl to={[CX[1], RY[3]]} start={c(4, 0.25)} color={PUR} text="24" size={100} from={[1500, RY[3] - 120]} />
      </Stage>
    </>
  );
};

/** Shared rows (N = 20 as two rows of 10). */
const Triple: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const P = pile(20, 760, 320);
  return (
    <>
      <Title start={4}>Sort by threes</Title>
      <Eq x={1480} y={470} start={c(1, 0.5)} size={52} tex={`30-20=${col(ORG, '10')}`} />
      <Eq x={1480} y={300} start={c(2, 0.45)} size={56} tex={`20\\div10=${col(TEAL, '2')}`} />
      <Words x={1480} y={365} start={c(2, 0.55)} size={44} color={GREY} w={400}>rows</Words>
      <Stage>
        {range(20).map((i) => {
          const r = Math.floor(i / 10), cc = i % 10;
          return <Tl key={i} from={P[i].p} rot={P[i].rot} to={[gx(cc + 1), GY[r]]} start={Math.max(c(2, 0.1), 0) + (i % 10) * 2 + r * 3} dur={20} color={TEAL} />;
        })}
        {range(20).map((i) => <Tl key={`p${i}`} to={P[i].p} rot={P[i].rot} start={3 + i} out={c(2, 0.1)} color={TEAL} dur={12} />)}
        {range(10).map((i) => <Tl key={`o${i}`} from={[gx(i + 1) + 120, 700]} to={[gx(i + 1), GY[2]]} start={c(1, 0.15) + i * 2} dur={20} color={ORG} />)}
        {['no 3s', 'one 3', 'two 3s'].map((t, r) => <SLbl key={t} x={395} y={GY[r]} text={t} start={c(2, 0.25 + 0.1 * r)} />)}
      </Stage>
    </>
  );
};

const Six: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const aEnd = at(scene, 3, 1);
  return (
    <>
      <Title start={0} out={c(0, 0.3)}>Sort by threes</Title>
      <Title start={c(0, 0.35)} out={c(2, 0.3)}>
        {T(`${col(PUR, '2N')}`, 64)}
      </Title>
      <Title start={c(2, 0.35)}>
        {T(`3\\times${col(PUR, '2N')}=6N`, 64)}
      </Title>
      <Eq x={1480} y={300} start={c(1, 0.45)} size={56} tex={`24\\div2=${col(PUR, '12')}`} />
      <Words x={1480} y={365} start={c(1, 0.55)} size={44} color={GREY} w={400}>in each row</Words>
      <Eq x={1480} y={470} start={c(3, 0.4)} size={56} tex={`24+12=${col(OK, '36')}`} />
      <Badge x={960} y={690} value="36" letter="B" start={at(scene, 3, 0.85)} />
      <Chime start={aEnd} />
      <Stage>
        {range(20).map((i) => <Tl key={i} to={[gx((i % 10) + 1), GY[Math.floor(i / 10)]]} start={0} color={TEAL} />)}
        {range(10).map((i) => <Tl key={`o${i}`} to={[gx(i + 1), GY[2]]} start={0} out={c(0, 0.05) + i} color={ORG} />)}
        {/* purple waits at the side, then lands two per row (columns 11-12) */}
        {range(4).map((i) => {
          const r = i % 2, k = Math.floor(i / 2);
          return <Tl key={`p${i}`} to={[1560 + k * 84, 640 + r * 84]} start={c(0, 0.5) + i * 3} out={c(1, 0.1)} dur={14} color={PUR} />;
        })}
        {range(4).map((i) => {
          const r = i % 2, k = Math.floor(i / 2);
          return <Tl key={`q${i}`} from={[1560 + k * 84, 640 + r * 84]} to={[gx(11 + k), GY[r]]} start={c(1, 0.1) + i * 4} dur={22} color={PUR} />;
        })}
        {['no 3s', 'one 3'].map((t, r) => <SLbl key={t} x={395} y={GY[r]} text={t} start={0} />)}
        <Pulse x={140} y={GY[0] - 40} w={270} h={GY[1] - GY[0] + 80} a={c(0, 0.3)} b={c(0, 0.9)} color={PUR} />
        <SLbl x={395} y={GY[2]} text="two 3s" start={c(2, 0.5)} />
        {range(12).map((i) => <Tl key={`n${i}`} from={[gx(i + 1) + 80, 720]} to={[gx(i + 1), GY[2]]} start={c(2, 0.3) + i * 2} dur={20} color={ORG} />)}
      </Stage>
    </>
  );
};

const Choices2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const BX = [480, 960, 1440];
  const boxes: [string, string, string, string, number][] = [
    ['twos', '0, 1, 2, …, x', 'x+1', PUR, c(1, 0.2)],
    ['threes', '0, 1, …, y', 'y+1', ORG, c(2, 0.2)],
    ['others', 'all together', 'k', GREY, c(2, 0.65)],
  ];
  return (
    <>
      <Eq x={960} y={135} center start={4} out={c(3, 0)} size={60} tex={`N=${col(PUR, '2^{x}')}\\cdot${col(ORG, '3^{y}')}\\cdot(\\text{other primes})`} />
      <Eq x={960} y={135} center start={c(3, 0.1)} size={64} tex={`(${col(PUR, 'x+1')})(${col(ORG, 'y+1')})\\cdot${col(GREY, 'k')}=20`} />
      {boxes.map(([n, s, r, k, st], i) => (
        <div key={n}>
          <div style={{ position: 'absolute', left: BX[i] - 200, top: 290, width: 400, height: 200, boxSizing: 'border-box', border: `7px solid ${k}`, background: C.card, borderRadius: 28, padding: '14px 18px', textAlign: 'center', ...fadeUp(f, st) }}>
            <div style={{ fontSize: 52, fontWeight: 900, color: k }}>{n}</div>
            <div style={{ fontSize: 48, fontWeight: 800, marginTop: 14 }}>{s}</div>
          </div>
          <div style={{ position: 'absolute', left: BX[i] - 200, top: 530, width: 400, display: 'flex', justifyContent: 'center', ...fadeUp(f, st + 12) }}>
            <Tex tex={col(k, r)} size={80} />
          </div>
        </div>
      ))}
      {[720, 1200].map((x, i) => (
        <div key={x} style={{ position: 'absolute', left: x - 40, top: 360, width: 80, textAlign: 'center', fontSize: 72, fontWeight: 900, color: GREY, ...fadeUp(f, c(3, 0.25 + 0.2 * i)) }}>×</div>
      ))}
      <Words x={460} y={730} start={c(3, 0.5)} size={48} color={GREY} w={1000} align="center">any choice goes with any other</Words>
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const o4 = c(3, 0);
  const fr = `\\dfrac{(${col(PUR, 'x+2')})\\cancel{(y+1)}\\;\\cancel{k}}{(${col(PUR, 'x+1')})\\cancel{(y+1)}\\;\\cancel{k}}=\\dfrac{24}{20}=\\dfrac{6}{5}`;
  const arc = (x0: number, x1: number, y: number, o: number) => (
    <g opacity={o}>
      <path d={`M ${x0} ${y} Q ${(x0 + x1) / 2} ${y - 70} ${x1} ${y}`} fill="none" stroke={PUR} strokeWidth={6} strokeLinecap="round" />
      <path d={`M ${x1 - 14} ${y - 12} L ${x1} ${y} L ${x1 - 16} ${y + 8}`} fill="none" stroke={PUR} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <text x={(x0 + x1) / 2} y={y - 60} fill={PUR} fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="middle">+1</text>
    </g>
  );
  return (
    <>
      <Eq x={120} y={135} start={0} size={60} tex={`(${col(PUR, 'x+1')})(${col(ORG, 'y+1')})\\cdot${col(GREY, 'k')}=20`} />
      <Eq x={120} y={225} start={c(0, 0.25)} out={o4} size={60} tex={`(${col(PUR, 'x+2')})(${col(ORG, 'y+1')})\\cdot${col(GREY, 'k')}=24`} />
      <Eq x={120} y={345} start={c(1, 0.25)} out={o4} size={56} tex={fr} />
      <Words x={120} y={625} start={c(2, 0.2)} out={o4} size={52} color={PUR} w={500}>x+1 → x+2</Words>
      <Words x={680} y={625} start={c(2, 0.2)} out={o4} size={52} color={PUR} w={300}>5 → 6</Words>
      <Eq x={1180} y={590} start={c(2, 0.6)} out={o4} size={64} tex={`${col(PUR, 'x+1=5')}`} />
      <Card x={120} y={730} w={1000} start={c(2, 0.7)} out={o4} size={44} border={GREY}>
        12/10 would be a jump of 2
      </Card>
      <Eq x={120} y={235} start={c(3, 0.2)} size={60} tex={`\\dfrac{${col(ORG, 'y+2')}}{${col(ORG, 'y+1')}}=\\dfrac{30}{20}=\\dfrac{3}{2}`} />
      <Eq x={120} y={430} start={c(3, 0.65)} size={64} tex={col(ORG, 'y+1=2')} />
      <Eq x={120} y={550} start={c(4, 0.15)} size={64} tex={`5\\times2\\times${col(GREY, 'k')}=20`} />
      <Eq x={120} y={670} start={c(4, 0.6)} size={64} tex={col(GREY, 'k=2')} />
      <Card x={1230} y={320} w={590} start={c(3, 0.15)} size={46} border={PUR}>twos: <b>5</b> choices</Card>
      <Card x={1230} y={470} w={590} start={c(3, 0.8)} size={46} border={ORG}>threes: <b>2</b> choices</Card>
      <Card x={1230} y={620} w={590} start={c(4, 0.7)} size={46} border={GREY}>others: <b>2</b> choices</Card>
      <Stage>
        {arc(130, 340, 600, ease(f, c(2, 0.2), 10) * (1 - ease(f, o4, 10)))}
        {arc(690, 830, 600, ease(f, c(2, 0.35), 10) * (1 - ease(f, o4, 10)))}
      </Stage>
    </>
  );
};

const Answer2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const BX = [480, 960, 1440];
  const o3 = c(2, 0);
  const o5 = c(4, 0);
  const boxes: [string, string, string, string][] = [['twos', '5', '6', PUR], ['threes', '2', '3', ORG], ['others', '2', '2', GREY]];
  const rowO = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));
  const NP: Pt[] = [[700, 210], [1220, 210], [700, 510], [1220, 510]];
  const tile = (p: Pt, label: string, val: string, k: string, show: number) => (
    <div style={{ position: 'absolute', left: p[0] - 150, top: p[1] - 80, width: 300, height: 160, boxSizing: 'border-box', border: `7px solid ${k}`, background: C.card, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px', fontSize: 62, fontWeight: 900, opacity: show }}>
      <span>{label}</span><span style={{ color: k }}>{val}</span>
    </div>
  );
  const tagMove = ease(f, c(2, 0.7), 24);
  return (
    <>
      {boxes.map(([n, a, b, k], i) => {
        const sw = ease(f, c(0, 0.45), 10);
        return (
          <div key={n} style={{ position: 'absolute', left: BX[i] - 190, top: 150, width: 380, height: 190, boxSizing: 'border-box', border: `7px solid ${k}`, background: C.card, borderRadius: 28, textAlign: 'center', padding: 14, opacity: ease(f, 2, 10) * (1 - ease(f, o3, 10)) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: k }}>{n}</div>
            <div style={{ fontSize: 90, fontWeight: 900, lineHeight: 1.1 }}>
              {sw < 0.5 ? a : <span style={{ color: k }}>{b}</span>}
            </div>
          </div>
        );
      })}
      <Eq x={960} y={400} center start={c(1, 0.1)} out={o3} size={96} tex={`${col(PUR, '6')}\\times${col(ORG, '3')}\\times${col(GREY, '2')}=${col(OK, '36')}`} />
      <Chime start={at(scene, 1, 1)} />
      {/* arrow square */}
      <div style={{ opacity: rowO(c(2, 0.1), o5) }}>
        {tile(NP[0], 'N', '20', TEAL, 1)}
        {tile(NP[1], '2N', '24', PUR, ease(f, c(2, 0.3), 10))}
        {tile(NP[2], '3N', '30', ORG, ease(f, c(2, 0.5), 10))}
        {tile(NP[3], '6N', ease(f, c(3, 0.55), 8) > 0.5 ? '36' : '?', OK, ease(f, c(2, 0.9), 10))}
      </div>
      <Words x={880} y={140} start={c(2, 0.3)} out={o5} size={48} w={160} align="center" color={PUR}>×2</Words>
      <Words x={560} y={310} start={c(2, 0.5)} out={o5} size={48} w={130} align="right" color={ORG}>×3</Words>
      <Words x={1080} y={310} start={c(3, 0.2)} out={o5} size={48} w={130} align="right" color={ORG}>×3</Words>
      <div style={{ position: 'absolute', left: 740 + (1260 - 740) * tagMove, top: 297, opacity: ease(f, c(2, 0.7), 8) * (1 - ease(f, o5, 10)) }}>
        <div style={{ background: OK, color: '#fff', borderRadius: 60, padding: "0 26px" }}><Tex tex="\times\dfrac{3}{2}" size={52} color="#fff" /></div>
      </div>
      <Eq x={960} y={600} center start={c(3, 0.2)} out={o5} size={64} tex={`24\\times\\dfrac{3}{2}=${col(OK, '36')}`} />
      <Stage>
        <g opacity={rowO(c(2, 0.3), o5)}>
          {[[860, 210, 1060, 210], [700, 295, 700, 425], [1220, 295, 1220, 425]].map(([x0, y0, x1, y1], i) => {
            const dx = Math.sign(x1 - x0), dy = Math.sign(y1 - y0);
            return (
              <path key={i} d={`M ${x0} ${y0} L ${x1} ${y1} M ${x1 - dx * 22 - dy * 14} ${y1 - dy * 22 - dx * 14} L ${x1} ${y1} L ${x1 - dx * 22 + dy * 14} ${y1 - dy * 22 + dx * 14}`} fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            );
          })}
        </g>
      </Stage>
      {/* table */}
      {[['240', '20'], ['480', '24'], ['720', '30'], ['1440', '36']].map(([n, v], i) => (
        <div key={n} style={{ position: 'absolute', left: 360, top: 140 + i * 98, ...fadeUp(f, c(4, 0.1 + 0.12 * i)) }}>
          <Tex tex={`\\text{${i === 0 ? '' : ''}}${n}\\;\\to\\;${col([TEAL, PUR, ORG, OK][i], v)}\\text{ divisors}`} size={60} />
        </div>
      ))}
      <Eq x={1180} y={180} start={c(4, 0.6)} size={56} tex={`240=2^{4}\\cdot3\\cdot5`} />
      <Words x={1180} y={280} start={c(4, 0.7)} size={46} color={GREY} w={600}>one possible N</Words>
      <Card x={120} y={600} w={800} start={c(5, 0.15)} size={46} border={TEAL}>Rows: fast for a count</Card>
      <Card x={980} y={600} w={820} start={c(5, 0.5)} size={46} border={PUR}>Choices: finds the powers too</Card>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const oA = c(2, 0);
  const gridO = ease(f, 2, 8) * (1 - ease(f, oA, 10));
  const aTile = (cols: number[], r: number, color: string, st: number) => cols.map((cc, i) => <Tl key={`${r}-${cc}`} from={[gx(cc) + 90, GY[r] + 60]} to={[gx(cc), GY[r]]} start={st + i * 2} dur={18} color={color} out={oA} />);
  const circO = ease(f, c(4, 0.1), 12) * (1 - ease(f, c(5, 0), 10));
  return (
    <>
      <TrapCard x={420} y={110} start={c(0, 0.1)} mstart={c(1, 0.3)} out={oA} size={60}>A · 20 + 4 + 10 = 34</TrapCard>
      <Eq x={1480} y={300} start={c(0, 0.4)} out={oA} size={56} tex={`20+${col(PUR, '4')}+${col(ORG, '10')}`} />
      <Eq x={1480} y={375} start={c(1, 0.5)} out={oA} size={56} tex={`+\\,2`} />
      <Words x={1020} y={590} start={c(1, 0.6)} out={oA} size={44} color={GREY} w={560} align="center">extra 2 and extra 3</Words>
      <TrapCard x={470} y={250} start={c(2, 0.4)} mstart={c(2, 0.7)} out={c(3, 0)} size={72}>C · 4 × 10 = 40</TrapCard>
      <Card x={310} y={430} w={1300} start={c(2, 0.75)} out={c(3, 0)} size={46} border={RED}>4 and 10 are new divisors: add them, don't multiply</Card>
      <TrapCard x={470} y={130} start={c(3, 0.15)} mstart={c(3, 0.7)} out={c(5, 0)} size={64}>D · 20 + 24 = 44</TrapCard>
      <Words x={1260} y={600} start={c(4, 0.4)} out={c(5, 0)} size={56} color={RED} w={640}>counted twice</Words>
      <TrapCard x={470} y={150} start={c(5, 0.1)} mstart={c(5, 0.7)} out={c(6, 0)} size={64}>E · 24 × 2 = 48</TrapCard>
      <Card x={120} y={400} w={800} start={c(6, 0.2)} size={46} border={TEAL}>
        <div style={{ color: TEAL, fontWeight: 900 }}>no 3s</div>1 row → 2 rows <b style={{ color: RED }}>(doubles)</b>
      </Card>
      <Card x={980} y={400} w={820} start={c(6, 0.6)} size={46} border={ORG}>
        <div style={{ color: ORG, fontWeight: 900 }}>one 3</div>2 rows → 3 rows
      </Card>
      <Stage>
        <g opacity={gridO}>
          {aTile(range(10).map((i) => i + 1), 0, TEAL, c(0, 0.1))}
        </g>
        <g opacity={1}>
          {range(10).map((i) => <Tl key={`t${i}`} to={[gx(i + 1), GY[1]]} start={c(0, 0.15) + i} from={[gx(i + 1) + 60, GY[1] + 50]} dur={16} color={TEAL} out={oA} />)}
          {aTile([11, 12], 0, PUR, c(0, 0.2))}
          {aTile([11, 12], 1, PUR, c(0, 0.25))}
          {aTile(range(10).map((i) => i + 1), 2, ORG, c(0, 0.3))}
          <Tl to={[gx(11), GY[2]]} dash color={GREY} start={c(0, 0.5)} out={c(1, 0.2)} />
          <Tl to={[gx(12), GY[2]]} dash color={GREY} start={c(0, 0.5)} out={c(1, 0.2)} />
          <Tl to={[gx(11), GY[2]]} from={[gx(11) + 80, GY[2] + 90]} start={c(1, 0.3)} split={ORG} color={PUR} out={oA} />
          <Tl to={[gx(12), GY[2]]} from={[gx(12) + 80, GY[2] + 90]} start={c(1, 0.35)} split={ORG} color={PUR} out={oA} />
        </g>
        {/* D: 2N's circle holds all of N's circle */}
        <g opacity={circO}>
          <circle cx={980} cy={620} r={210} fill={PUR} fillOpacity={0.14} stroke={PUR} strokeWidth={7} />
          <circle cx={900} cy={650} r={100} fill={TEAL} fillOpacity={0.2} stroke={TEAL} strokeWidth={7} />
          <text x={900} y={650} fill={TEAL} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">N: 20</text>
          <text x={1090} y={570} fill={PUR} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">2N: 24</text>
        </g>
      </Stage>
    </>
  );
};

const VTEXT = 'N has 12 positive divisors, 2N has 16, and 5N has 18. How many positive divisors does 10N have?';

const Variant: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const items: [string, string, number, string][] = [['N', '12', c(0, 0.5), TEAL], ['2N', '16', c(1, 0.2), PUR], ['5N', '18', c(1, 0.45), ORG], ['10N', '?', c(1, 0.8), OK]];
  return (
    <>
      <Card x={120} y={130} w={1680} start={4} size={56} border={PUR}>{VTEXT}</Card>
      {items.map(([n, v, s, k], i) => (
        <Card key={n} x={120 + i * 430} y={520} w={380} start={s} size={64} border={k}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 900 }}><span>{n}</span><span style={{ color: GREY }}>→</span><span style={{ color: k }}>{v}</span></div>
        </Card>
      ))}
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Card x={120} y={124} w={1680} start={4} size={46} border={PUR}>{VTEXT}</Card>
    <Countdown scene={scene} seconds={5} x={960} y={570} tick={TICK} />
  </>
);

const VAns: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const P = pile(12, 700, 330);
  const aEnd = at(scene, 3, 1);
  return (
    <>
      <Title start={2}>Sort by fives</Title>
      <Eq x={1240} y={300} start={c(0, 0.45)} size={56} tex={`18-12=${col(ORG, '6')}`} />
      <Eq x={1240} y={420} start={c(2, 0.45)} size={56} tex={`16\\div2=${col(PUR, '8')}`} />
      <Words x={1240} y={485} start={c(2, 0.55)} size={44} color={GREY} w={500}>in each row</Words>
      <Eq x={1240} y={580} start={c(3, 0.4)} size={56} tex={`16+8=${col(OK, '24')}`} />
      <Chime start={aEnd} />
      <Stage>
        {range(12).map((i) => <Tl key={`p${i}`} to={P[i].p} rot={P[i].rot} start={3 + i * 2} out={c(1, 0.1)} color={TEAL} dur={12} />)}
        {range(12).map((i) => {
          const r = Math.floor(i / 6), cc = i % 6;
          return <Tl key={`t${i}`} from={P[i].p} rot={P[i].rot} to={[gx(cc + 1), GY[r]]} start={c(1, 0.1) + cc * 2 + r * 3} dur={20} color={TEAL} />;
        })}
        {range(6).map((i) => <Tl key={`o${i}`} from={[gx(i + 1) + 120, 700]} to={[gx(i + 1), GY[2]]} start={c(0, 0.15) + i * 2} dur={20} color={ORG} out={c(2, 0.05) + i} />)}
        {range(4).map((i) => {
          const r = i % 2, k = Math.floor(i / 2);
          return <Tl key={`q${i}`} from={[1500 + k * 84, 700 + r * 84]} to={[gx(7 + k), GY[r]]} start={c(2, 0.15) + i * 4} dur={22} color={PUR} />;
        })}
        {range(8).map((i) => <Tl key={`n${i}`} from={[gx(i + 1) + 80, 720]} to={[gx(i + 1), GY[2]]} start={c(3, 0.15) + i * 2} dur={20} color={ORG} />)}
        {['no 5s', 'one 5'].map((t, r) => <SLbl key={t} x={395} y={GY[r]} text={t} start={c(1, 0.3 + 0.1 * r)} />)}
        <SLbl x={395} y={GY[2]} text="two 5s" start={c(3, 0.3)} />
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const o2 = c(1, 0);
  const R12 = [[1, 3], [2, 6], [4, 12]];
  return (
    <>
      <Words x={960 - 800} y={640} start={c(0, 0.5)} out={o2} size={60} color={PUR} w={1600} align="center">× prime → 1 new row</Words>
      <Eq x={960} y={640} center start={c(1, 0.5)} size={60} tex={`\\text{new row }${col(ORG, '10')}\\;\\to\\;20\\div10=${col(TEAL, '2')}\\text{ old rows}`} />
      <Stage>
        <g opacity={1 - ease(f, o2, 10)}>
          {R12.map((row, r) => row.map((v, k) => <Tl key={v} to={[800 + k * 120, 200 + r * 120]} start={4 + r * 6 + k * 3} color={TEAL} text={String(v)} size={100} out={o2} />))}
          {[8, 24].map((v, k) => <Tl key={v} from={[800 + k * 120, 40]} to={[800 + k * 120, 560]} start={c(0, 0.25) + k * 4} dur={26} color={PUR} text={String(v)} size={100} out={o2} />)}
        </g>
        {range(20).map((i) => <Tl key={`n${i}`} to={[gx((i % 10) + 1) + 20, 230 + Math.floor(i / 10) * 100]} start={c(1, 0.05) + (i % 10)} dur={12} color={TEAL} size={72} />)}
        {range(10).map((i) => <Tl key={`o${i}`} from={[gx(i + 1) + 20, 130]} to={[gx(i + 1) + 20, 430]} start={c(1, 0.25) + i} dur={20} color={ORG} size={72} />)}
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-twelve': Twelve,
  'sol1-triple': Triple,
  'sol1-six': Six,
  'sol2-choices': Choices2,
  'sol2-solve': Solve,
  'sol2-answer': Answer2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Now Do Both", the arrow square 20 -> 24 / 30 -> ?. No answer, no rows.
export const Thumb: React.FC = () => {
  const tile = (x: number, y: number, v: string, k: string, sub?: string) => (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-130} y={-95} width={260} height={190} rx={34} fill={k} />
      <text x={0} y={sub ? -4 : 0} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={v === '?' ? 160 : 130} textAnchor="middle" dominantBaseline="central">{v}</text>
      {sub && <text x={0} y={62} fill="#fff" fontFamily={NUNITO} fontWeight={800} fontSize={42} textAnchor="middle" dominantBaseline="central">{sub}</text>}
    </g>
  );
  const ar = (x0: number, y0: number, x1: number, y1: number, label: string, lx: number, ly: number) => (
    <g>
      <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
      <path d={x1 > x0 ? `M ${x1 - 26} ${y1 - 24} L ${x1} ${y1} L ${x1 - 26} ${y1 + 24}` : `M ${x1 - 24} ${y1 - 26} L ${x1} ${y1} L ${x1 + 24} ${y1 - 26}`} fill="none" stroke={C.ink} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      <text x={lx} y={ly} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={64} textAnchor="middle" dominantBaseline="central">{label}</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Now Do', <span style={{ color: RED }}>Both</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        {tile(150, 120, '20', TEAL, 'divisors')}
        {tile(550, 120, '24', PUR)}
        {tile(150, 520, '30', ORG)}
        {tile(550, 520, '?', C.ink)}
        {ar(300, 120, 400, 120, '', 0, 0)}
        {ar(150, 235, 150, 405, '', 0, 0)}
        <text x={350} y={58} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={60} textAnchor="middle" dominantBaseline="central">× 2</text>
        <text x={246} y={320} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={60} textAnchor="middle" dominantBaseline="central">× 3</text>
      </svg>
    </ThumbFrame>
  );
};
