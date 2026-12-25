import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { interpolate } from 'remotion';

export const SLUG = '2026-12-24-no-escape-up-or-down';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const UP = '#0cc281'; // rising chain / up score
const DN = '#7b61ff'; // falling chain / down score
const RED = C.red;
const GREY = '#c9ccd3';
const TEALD = '#0e7490'; // Low team
const ORG = '#f59e0b'; // Climb team
const INK = C.ink;
const MUT = '#6b7280';

// ---------- building blocks ----------
const op = (f: number, s: number, e = INF) => ease(f, s, 10) * (1 - ease(f, e - 8, 8));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

/** Absolutely placed HTML text; x is the left edge, or the centre when center. */
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; bg?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = INK, weight = 800, center = false, w, bg, style, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(${center ? '-50%' : '0'}, ${(1 - p) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: op(f, start, end),
      textAlign: center && w ? 'center' : 'left', ...(bg ? { background: bg, borderRadius: 16, padding: '2px 16px' } : {}), ...style }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 64, color = INK, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: op(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: op(f, from, to) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Bar: React.FC<{ cx: number; v: number; k: number; w?: number; fill?: string; o?: number; dy?: number; lab?: boolean; labCol?: string; stroke?: string; fs?: number; base?: number }> = ({
  cx, v, k, w = 96, fill = GREY, o = 1, dy = 0, lab = true, labCol = INK, stroke, fs = 52, base = 720,
}) => (
  <g opacity={o} transform={`translate(0 ${dy})`}>
    <rect x={cx - w / 2} y={base - k * v} width={w} height={k * v} rx={8} fill={fill} stroke={stroke} strokeWidth={stroke ? 6 : 0} />
    {lab && <text x={cx} y={base + fs + 6} textAnchor="middle" fontSize={fs} fontWeight={900} fill={labCol}>{v}</text>}
  </g>
);

type P = [number, number];
/** Polyline that draws itself from `from`, with a dot at each vertex. */
const Chain: React.FC<{ pts: P[]; color: string; from: number; to?: number; dur?: number; width?: number; dash?: string; dots?: boolean }> = ({ pts, color, from, to = INF, dur = 26, width = 9, dash, dots = true }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = segs.reduce((a, b) => a + b, 0);
  const p = ease(f, from, dur) * total;
  const d = pts.map((q, i) => `${i ? 'L' : 'M'}${q[0]} ${q[1]}`).join(' ');
  let acc = 0;
  return (
    <Svg>
      <g opacity={1 - ease(f, to - 8, 8)}>
        <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash ?? total} strokeDashoffset={dash ? 0 : total - p} opacity={dash ? ease(f, from, dur) * 0.7 : 1} />
        {dots && pts.map((q, i) => {
          const need = acc;
          if (i > 0) acc += segs[i - 1];
          return p >= (i === 0 ? 0 : acc) - 0.5 ? <circle key={i} cx={q[0]} cy={q[1]} r={width + 3} fill={color} stroke="#fff" strokeWidth={3} /> : (void need, null);
        })}
      </g>
    </Svg>
  );
};

const Cross: React.FC<{ cx: number; cy: number; r: number; start: number; end?: number }> = ({ cx, cy, r, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  return (
    <Svg>
      <g stroke={RED} strokeWidth={12} strokeLinecap="round" opacity={p * (1 - ease(f, end - 8, 8))}>
        <line x1={cx - r} y1={cy - r} x2={cx - r + 2 * r * p} y2={cy - r + 2 * r * p} />
        <line x1={cx + r} y1={cy - r} x2={cx + r - 2 * r * p} y2={cy - r + 2 * r * p} />
      </g>
    </Svg>
  );
};

const Shield: React.FC<{ x: number; y: number; color: string; start: number }> = ({ x, y, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <Svg>
      <g transform={`translate(${x} ${y}) scale(${p * 1.3})`}>
        <path d="M0 -28 L24 -18 V6 C24 20 10 30 0 36 C-10 30 -24 20 -24 6 V-18 Z" fill={color} />
        <path d="M-10 4 L-3 11 L11 -7" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </Svg>
  );
};

/** A highlight sweep for words inside the question card. */
const Hl: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 16);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>
  );
};
const UPS = 'rgba(12,194,129,0.28)';
const DNS = 'rgba(123,97,255,0.25)';
const YEL = 'rgba(245,159,10,0.30)';

type QHl = { fewest: number; sure: number; up: number; down: number; br: number };
const QCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: Partial<QHl> }> = ({ x, y, w, size, hl = {} }) => {
  const f = useCurrentFrame();
  const h = { fewest: INF, sure: INF, up: INF, down: INF, br: INF, ...hl };
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: ease(f, 0, 14), background: C.card, borderRadius: 28, padding: '26px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Maya lists some different numbers in a row. What is the <Hl on={h.fewest} color={YEL}>fewest</Hl> numbers she must list{' '}
      <Hl on={h.sure} color={YEL}>to be sure</Hl> that the list has <Hl on={h.up} color={UPS}>3 numbers increasing</Hl> from left to right or{' '}
      <Hl on={h.down} color={DNS}>4 numbers decreasing</Hl> from left to right?{' '}
      <Hl on={h.br} color="rgba(138,145,160,0.25)"><span style={{ color: MUT }}>(These numbers need not be next to each other.)</span></Hl>
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulse?: (i: number) => number; wrong?: number; wrongFrom?: number; tickFrom?: number; showFrom?: number }> = ({
  x, y, size = 56, pulse, wrong = -1, wrongFrom = 0, tickFrom = INF, showFrom = 0,
}) => {
  const f = useCurrentFrame();
  const items = [6, 7, 8, 12, 13];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, opacity: ease(f, showFrom, 12) }}>
      {items.map((n, i) => {
        const isB = i === 1 && f >= tickFrom;
        const isW = i === wrong && f >= wrongFrom;
        const pf = pulse ? pulse(i) : INF;
        const bump = f >= pf ? 1 - ease(f, pf + 4, 14) : 0;
        const lit = f >= pf && f < pf + 24;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: isB ? UP : C.card, color: isB ? '#fff' : INK, borderRadius: 20, padding: '10px 28px', fontSize: size, fontWeight: 900,
            border: `6px solid ${isW ? RED : lit || isB ? UP : '#e3e6ee'}`, transform: `scale(${1 + 0.12 * bump * (f >= pf && f < pf + 24 ? 1 : 0)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: isB ? '#fff' : C.muted, fontSize: size * 0.62 }}>{'ABCDE'[i]}</span>
            {n}
            {isB && <svg width={size * 0.8} height={size * 0.8} viewBox="0 0 54 54"><path d="M10 28 L22 40 L44 14" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
          </div>
        );
      })}
    </div>
  );
};

/** Seat chart: cols x rows seats. */
const Chart: React.FC<{ x0: number; y0: number; cols: number; rows: number; dx: number; dy: number; start: number; hdrX: number; seatW?: number; seatH?: number; hs?: number; filled?: Record<string, number> }> = ({
  x0, y0, cols, rows, dx, dy, start, hdrX, seatW = 190, seatH = 150, hs = 48,
}) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      {Array.from({ length: cols }, (_, c) => (
        <text key={'c' + c} x={x0 + c * dx + seatW / 2} y={y0 - 24} textAnchor="middle" fontSize={hs} fontWeight={900} fill={UP} opacity={op(f, start + c * 8)}>up {c + 1}</text>
      ))}
      {Array.from({ length: rows }, (_, r) => (
        <text key={'r' + r} x={hdrX} y={y0 + r * dy + seatH / 2 + hs * 0.35} textAnchor="middle" fontSize={hs} fontWeight={900} fill={DN} opacity={op(f, start + 24 + r * 8)}>down {r + 1}</text>
      ))}
      {Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => (
        <rect key={`${r}-${c}`} x={x0 + c * dx} y={y0 + r * dy} width={seatW} height={seatH} rx={20} fill="#fff" stroke="#cfd4e2" strokeWidth={5} opacity={op(f, start + 16 + (r * cols + c) * 3)} />
      )))}
    </Svg>
  );
};

/** A numbered disc that flies from a to b between frames s and s+dur. */
const Disc: React.FC<{ n: number | string; a: P; b: P; s: number; dur?: number; fill?: string; r?: number; fs?: number; end?: number }> = ({ n, a, b, s, dur = 22, fill = INK, r = 44, fs = 52, end = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= end) return null;
  const p = ease(f, s, dur);
  const x = lerp(a[0], b[0], p);
  const y = lerp(a[1], b[1], p) - Math.sin(p * Math.PI) * 40;
  return (
    <Svg>
      <g opacity={ease(f, s, 4)}>
        <circle cx={x} cy={y} r={r} fill={fill} stroke="#fff" strokeWidth={4} />
        <text x={x} y={y + fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight={900} fill="#fff">{n}</text>
      </g>
    </Svg>
  );
};

// ---------- intro ----------
const O0 = [4, 9, 2, 7, 1, 10, 5, 3, 8, 6];
const O1 = [8, 3, 10, 6, 1, 9, 4, 2, 7, 5];
const O2 = [5, 1, 8, 10, 3, 7, 2, 9, 6, 4];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const eA = ease(f, 12, 34);
  const eB = ease(f, 56, 34);
  const chain = [5, 8, 10];
  const pos = (v: number) => O0.indexOf(v) + (O1.indexOf(v) - O0.indexOf(v)) * eA + (O2.indexOf(v) - O1.indexOf(v)) * eB;
  const cx = (v: number) => 285 + 150 * pos(v);
  const cpts: P[] = chain.map((v) => [285 + 150 * O2.indexOf(v), 720 - 48 * v]);
  return (
    <>
      <Svg>
        {O0.map((v) => {
          const on = chain.includes(v) && f >= L1 + 4;
          return <Bar key={v} cx={cx(v)} v={v} k={48} fill={on ? UP : GREY} labCol={on ? '#0a8f60' : INK} />;
        })}
      </Svg>
      <Chain pts={cpts} color={UP} from={L1 + 6} dur={30} width={10} />
      <Label x={960} y={110} center start={L1 + 40} size={72} weight={900} color={UP}>still in order!</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const pulse = (i: number) => a(3, 0.12 + 0.17 * i);
  return (
    <>
      <QCard x={120} y={150} w={1680} size={56} hl={{ fewest: a(0, 0.55), sure: a(0, 0.8), up: a(1, 0.4), down: a(1, 0.72), br: a(2, 0.1) }} />
      <ChoiceRow x={300} y={640} size={66} showFrom={a(1, 0.2)} pulse={pulse} />
    </>
  );
};

// ---------- asked ----------
const AX = (i: number) => 260 + 170 * i;
const AV = [5, 2, 8, 1, 9];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const ch = [1, 2, 4];
  const inChain = (i: number) => ch.includes(i) && f >= a(0, 0.62);
  const dots: P[] = [[1240, 230], [1380, 300], [1520, 370], [1660, 440]];
  return (
    <>
      <Svg>
        {AV.map((v, i) => {
          const lit = f >= a(0, 0.05 + 0.1 * i);
          const bump = lit ? 1 - ease(f, a(0, 0.05 + 0.1 * i) + 2, 14) : 0;
          return <Bar key={i} cx={AX(i)} v={v} k={48} w={96 * (1 + 0.1 * bump)} fill={inChain(i) ? UP : lit ? '#aab0c0' : '#e3e6ee'} o={lit ? 1 : 0.5} />;
        })}
      </Svg>
      <Chain pts={ch.map((i): P => [AX(i), 720 - 48 * AV[i]])} color={UP} from={a(0, 0.62)} dur={24} width={10} />
      <Label x={AX(2)} y={180} center start={a(0, 0.72)} size={60} weight={900} color={UP}>rising three</Label>
      <Chain pts={dots} color={DN} from={a(1, 0.1)} dur={30} width={8} dash="14 12" />
      <Svg>{dots.map((d, i) => f >= a(1, 0.1 + 0.12 * i) && <circle key={i} cx={d[0]} cy={d[1]} r={24} fill={DN} stroke="#fff" strokeWidth={4} />)}</Svg>
      <Label x={1450} y={490} center start={a(1, 0.5)} size={60} weight={900} color={DN}>falling four</Label>
      <Label x={1450} y={580} center start={a(2, 0.15)} size={52} weight={800} color={MUT} style={{ textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 6 }}>Some lists</Label>
      <Label x={1450} y={670} center start={a(2, 0.6)} size={64} weight={900} color={INK} style={{ border: `6px solid ${UP}`, borderRadius: 22, padding: '4px 30px', background: '#fff' }}>EVERY list</Label>
    </>
  );
};

// ---------- pause scenes ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1140} size={46} />
    <ChoiceRow x={80} y={720} size={52} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

const VCard: React.FC<{ x: number; y: number; w: number; size: number; on4a?: number; on4b?: number; onFew?: number }> = ({ x, y, w, size, on4a = INF, on4b = INF, onFew = INF }) => {
  const f = useCurrentFrame();
  const pa = f >= on4a ? 1 + 0.14 * (1 - ease(f, on4a + 4, 16)) : 1;
  const pb = f >= on4b ? 1 + 0.14 * (1 - ease(f, on4b + 4, 16)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: ease(f, 0, 14), background: C.card, borderRadius: 28, padding: '28px 44px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Different numbers in a row. <Hl on={onFew} color={YEL}>Fewest</Hl> to be sure of{' '}
      <span style={{ display: 'inline-block', transform: `scale(${pa})`, color: UP, fontWeight: 900 }}>4 increasing</span>{' '}
      OR <span style={{ display: 'inline-block', transform: `scale(${pb})`, color: DN, fontWeight: 900 }}>4 decreasing</span> (gaps allowed)?
    </div>
  );
};

// ---------- sol1-dodge ----------
const X6 = (i: number) => 260 + 150 * i;
const Dodge: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const V = [3, 2, 1, 6, 5, 4];
  const when = [a(1, 0.5), a(1, 0.64), a(1, 0.78), a(2, 0.45), a(2, 0.6), a(2, 0.75)];
  const L3 = a(3, 0.25), L4 = a(4, 0.25);
  const green = (i: number) => f >= L3 && f < L4 + 10 && (i === 0 || i === 3);
  const purple = (i: number) => f >= L4 + 6 && i >= 3;
  const tops = V.map((v, i): P => [X6(i), 720 - 70 * v]);
  return (
    <>
      <Label x={1130} y={150} start={0} size={58} weight={900}>Goal: dodge both</Label>
      <Label x={1210} y={252} start={a(0, 0.3)} size={54} color={UP} weight={900}>rising three</Label>
      <Label x={1210} y={342} start={a(0, 0.6)} size={54} color={DN} weight={900}>falling four</Label>
      <Shield x={1160} y={275} color={UP} start={a(0, 0.45)} />
      <Shield x={1160} y={365} color={DN} start={a(0, 0.75)} />
      <Svg>
        {V.map((v, i) => f >= when[i] && (
          <Bar key={i} cx={X6(i)} v={v} k={70} fill={green(i) ? UP : purple(i) ? DN : GREY} dy={-(1 - ease(f, when[i], 14)) * 220} o={ease(f, when[i], 6)} />
        ))}
        {f >= a(1, 0.86) && <rect x={190} y={455} width={440} height={355} rx={24} fill="none" stroke={TEALD} strokeWidth={6} strokeDasharray="16 10" opacity={op(f, a(1, 0.86))} />}
        {f >= a(2, 0.86) && <rect x={640} y={245} width={440} height={565} rx={24} fill="none" stroke={ORG} strokeWidth={6} strokeDasharray="16 10" opacity={op(f, a(2, 0.86))} />}
      </Svg>
      <Label x={480} y={470} center start={a(1, 0.86)} size={50} color={TEALD} weight={900}>low block</Label>
      <Label x={860} y={188} center start={a(2, 0.86)} size={50} color="#b36b00" weight={900}>high block</Label>
      <Chain pts={[tops[0], tops[3]]} color={UP} from={L3} to={L4 + 8} dur={26} width={11} />
      <Label x={500} y={322} center start={L3 + 14} end={L4 + 8} size={52} color={UP} weight={900}>up ↗</Label>
      <Label x={1130} y={430} start={L3 + 20} size={52} color={UP} weight={900}>longest rising: 2</Label>
      <Chain pts={[tops[3], tops[4], tops[5]]} color={DN} from={L4 + 6} dur={30} width={11} />
      <Label x={930} y={288} center start={L4 + 24} size={52} color={DN} weight={900}>down ↘</Label>
      <Label x={1130} y={500} start={L4 + 30} size={52} color={DN} weight={900}>longest falling: 3</Label>
      <Chain pts={[tops[2], tops[3]]} color={RED} from={a(4, 0.6)} dur={20} width={6} dash="12 10" dots={false} />
      <Label x={1130} y={565} start={a(4, 0.62)} size={52} color={RED} weight={900}>1 → 6 goes up!</Label>
      <Label x={1130} y={645} start={a(5, 0.1)} size={56} weight={900}>6 numbers can dodge</Label>
      <Label x={1130} y={715} start={a(5, 0.6)} size={56} weight={900} style={{ border: `6px solid ${RED}`, borderRadius: 20, padding: '2px 22px', background: '#fff' }}>6 is not enough</Label>
    </>
  );
};

// ---------- sol1-teams ----------
const TV = [4, 2, 6, 1, 5, 3];
const LOW = [0, 1, 3];
const CLIMB = [2, 4, 5];
const LINK: Record<number, number> = { 2: 0, 4: 0, 5: 1 };
const trayX = { low: 1130, climb: 1500 };
const slotPos = (team: 'low' | 'climb', k: number): P => [trayX[team] + 170, 560 + 100 * k + 10];
const Tray: React.FC<{ x: number; color: string; title: string; rule: string; tStart: number; rStart: number }> = ({ x, color, title, rule, tStart, rStart }) => (
  <>
    <Svg><rect x={x} y={230} width={350} height={590} rx={26} fill="#fff" stroke={color} strokeWidth={7} /></Svg>
    <Label x={x + 175} y={246} center start={tStart} size={58} weight={900} color={color}>{title}</Label>
    <Label x={x + 175} y={322} center start={rStart} w={330} size={44} weight={800} color={INK}>{rule}</Label>
  </>
);
const Teams: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const step = (k: number) => a(3, 0.22 + 0.14 * k);
  const cur = Math.min(5, Math.max(0, Math.floor((f - step(0) + 3) / (step(1) - step(0)))));
  const lit = (i: number) => f >= step(i);
  const donek = (i: number) => f >= step(i);
  const team = (i: number) => (LOW.includes(i) ? TEALD : ORG);
  const tops = TV.map((v, i): P => [X6(i), 720 - 70 * v]);
  const slotIdx = (i: number) => (LOW.includes(i) ? LOW.indexOf(i) : CLIMB.indexOf(i));
  const px = f < step(0) ? X6(0) : X6(cur);
  const pointerP = f < step(0) ? 0 : 1;
  const L4e = a(4, 0.9);
  return (
    <>
      <Label x={620} y={150} center start={a(0, 0.2)} end={step(0)} size={62} weight={900} color={UP}>no rising three</Label>
      <Svg>
        {TV.map((v, i) => {
          const y0 = lit(i) ? 1 : 0.5;
          return <Bar key={i} cx={X6(i)} v={v} k={70} fill={GREY} o={y0} stroke={donek(i) ? team(i) : undefined} labCol={donek(i) ? '#aab0c0' : INK} />;
        })}
      </Svg>
      <Tray x={trayX.low} color={TEALD} title="Low" rule="nothing smaller before" tStart={a(0, 0.5)} rStart={a(1, 0.25)} />
      <Tray x={trayX.climb} color={ORG} title="Climb" rule="something smaller before" tStart={a(0, 0.6)} rStart={a(2, 0.25)} />
      {/* links from a Climb number to a smaller earlier one */}
      <Svg>
        {CLIMB.map((i) => f >= step(i) && f < L4e + 20 && (
          <line key={i} x1={tops[i][0]} y1={tops[i][1]} x2={lerp(tops[i][0], tops[LINK[i]][0], ease(f, step(i), 14))} y2={lerp(tops[i][1], tops[LINK[i]][1], ease(f, step(i), 14))} stroke={ORG} strokeWidth={6} strokeDasharray="10 8" opacity={0.9 * (1 - ease(f, L4e + 8, 12))} />
        ))}
        {f >= step(0) && f < L4e + 30 && <path d={`M${px - 22} 180 L${px + 22} 180 L${px} 222 Z`} fill={INK} opacity={pointerP} />}
      </Svg>
      {TV.map((v, i) => (
        <Disc key={i} n={v} a={[X6(i), 745]} b={slotPos(LOW.includes(i) ? 'low' : 'climb', slotIdx(i))} s={step(i) + 6} fill={team(i)} />
      ))}
      <Svg>
        {[[LOW, 'low', TEALD, 0.15, 0.33], [CLIMB, 'climb', ORG, 0.5, 0.72]].map(([ids, t, col, s0, e0]) => (ids as number[]).map((i, k) => {
          const [x, y] = slotPos(t as 'low' | 'climb', k);
          return <circle key={`${t}${k}`} cx={x} cy={y} r={52 + 6 * Math.sin(ease(f, a(4, s0 as number), 12) * Math.PI)} fill="none" stroke={col as string} strokeWidth={7} opacity={op(f, a(4, s0 as number), a(4, e0 as number))} />;
        }))}
      </Svg>
      <Chain pts={LOW.map((i) => tops[i])} color={DN} from={L4e} dur={22} width={8} />
      <Chain pts={CLIMB.map((i) => tops[i])} color={DN} from={L4e + 6} dur={22} width={8} />
    </>
  );
};

// ---------- sol1-why ----------
const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const low: P[] = [[300, 290], [520, 410], [740, 530], [960, 650]];
  const L1 = a(1), L2 = a(2), L3 = a(3);
  const E: P = [900, 480];
  const S: P = [600, 630];
  const later = (): P => [1250, lerp(330, 620, ease(f, L3 + 30, 22))];
  const lt = later();
  return (
    <>
      <Win to={L1 + 8}>
        <Label x={960} y={150} center start={0} size={58} weight={900} color={TEALD}>Low dots always step down</Label>
        <Svg>
          {low.map((d, i) => {
            const s = a(0, 0.12 + 0.17 * i);
            return f >= s && (
              <g key={i}>
                <line x1={110} y1={d[1]} x2={lerp(110, d[0], ease(f, s + 4, 16))} y2={d[1]} stroke={TEALD} strokeWidth={5} strokeDasharray="12 10" opacity={0.7} />
                <circle cx={d[0]} cy={d[1]} r={34 * Math.min(1.2, pop(f, s))} fill={TEALD} stroke="#fff" strokeWidth={4} />
              </g>
            );
          })}
        </Svg>
      </Win>
      <Svg>
        {f >= L1 + 20 && <circle cx={E[0]} cy={E[1]} r={34 * Math.min(1.2, pop(f, L1 + 20))} fill={ORG} stroke="#fff" strokeWidth={4} />}
        {f >= L1 + 50 && <circle cx={lt[0]} cy={lt[1]} r={34 * Math.min(1.2, pop(f, L1 + 50))} fill={ORG} stroke="#fff" strokeWidth={4} />}
        {f >= L2 + 70 && <circle cx={S[0]} cy={S[1]} r={34 * Math.min(1.2, pop(f, L2 + 70))} fill={TEALD} stroke="#fff" strokeWidth={4} />}
      </Svg>
      <Label x={960} y={150} center start={L1 + 10} size={58} weight={900} color="#b36b00">Climb dots</Label>
      <Label x={715} y={405} start={L1 + 24} size={50} weight={900}>earlier</Label>
      <Label x={1290} y={300} start={L1 + 54} end={L3 + 28} size={50} weight={900}>later</Label>
      <Label x={1290} y={lt[1] - 30} start={L3 + 28} size={50} weight={900}>later</Label>
      <Label x={1075} y={310} center start={L1 + 90} end={L2 + 20} size={96} weight={900} color={RED}>?</Label>
      <Label x={600} y={675} center start={L2 + 74} size={50} weight={900} color={TEALD}>something smaller</Label>
      <Chain pts={[S, E, [1250, 330]]} color={UP} from={L2 + 110} to={L3 + 40} dur={30} width={10} dots={false} />
      <Label x={880} y={240} start={L2 + 118} end={L3 + 20} size={60} weight={900} color={UP}>rising three!</Label>
      <Cross cx={1075} cy={405} r={70} start={L3 + 4} end={L3 + 40} />
      <Chain pts={[E, [1250, 620]]} color={DN} from={L3 + 46} dur={20} width={10} dots={false} />
      <Label x={1075} y={700} center start={L3 + 60} size={62} weight={900} color={DN}>Climb falls</Label>
    </>
  );
};

// ---------- sol1-answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tray = (x: number, color: string, title: string, vals: number[], s: number) => (
    <>
      <Svg>
        <rect x={x} y={200} width={440} height={560} rx={26} fill="#fff" stroke={color} strokeWidth={7} opacity={op(f, 0)} />
        {vals.map((v, k) => (
          <g key={k} opacity={op(f, 0)}>
            <rect x={x + 60} y={290 + 130 * k} width={320} height={106} rx={18} fill="#f1f3f9" stroke="#d6dae6" strokeWidth={4} />
            <circle cx={x + 220} cy={343 + 130 * k} r={42} fill={color} />
            <text x={x + 220} y={343 + 130 * k + 18} textAnchor="middle" fontSize={52} fontWeight={900} fill="#fff">{v}</text>
          </g>
        ))}
      </Svg>
      <Label x={x + 220} y={212} center start={0} size={58} weight={900} color={color}>{title}</Label>
      <Label x={x + 220} y={775} center start={s} size={48} weight={900} color={DN}>falling: at most 3</Label>
    </>
  );
  // the "?" card tries each tray
  const c0 = a(2, 0.02), c1 = a(2, 0.28), c2 = a(2, 0.46), c3 = a(2, 0.72);
  void Cross;
  const startP: P = [1450, 480];
  const lowP: P = [380, 480], climbP: P = [880, 480];
  const cp = (): P => {
    if (f < c0) return startP;
    if (f < c1) return [lerp(startP[0], lowP[0] + 260, ease(f, c0, 20)), 480];
    if (f < c2) return [lowP[0] + 260 + Math.sin((f - c1) * 1.4) * 10, 480];
    if (f < c3) return [lerp(lowP[0] + 260, climbP[0] + 260, ease(f, c2, 20)), 480];
    return [climbP[0] + 260 + Math.sin((f - c3) * 1.4) * 10 * (1 - ease(f, c3, 14)), 480];
  };
  const [qx, qy] = cp();
  const bumped = (f >= c1 + 4 && f < c2) || f >= c3 + 4;
  const cardCol = bumped ? RED : DN;
  const end = a(3, 0.86);
  return (
    <>
      {tray(160, TEALD, 'Low', [4, 2, 1], a(0, 0.35))}
      {tray(660, ORG, 'Climb', [6, 5, 3], a(0, 0.65))}
      <Eq x={1230} y={250} start={a(1, 0.45)} tex={T`2 \times 3 = 6 \text{ at most}`} size={64} />
      {f >= c0 && (
        <div style={{ position: 'absolute', left: qx - 60, top: qy - 70, width: 120, height: 140, borderRadius: 22, background: '#fff', border: `7px dashed ${cardCol}`, color: cardCol, fontSize: 90, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, c0, 8) * (1 - ease(f, a(3), 8)), boxShadow: '0 8px 20px rgba(30,40,80,0.12)' }}>{bumped ? '✗' : '?'}</div>
      )}
      <Label x={1250} y={560} start={c3 + 8} end={a(3)} size={52} color={RED} weight={900}>no slot left</Label>
      <Eq x={1230} y={380} start={a(3, 0.15)} tex={T`6 + 1 = 7`} size={92} color={UP} />
      <Answer x={1560} y={640} value="B" start={end} chime={CHIME} />
      <Confetti x={1560} y={640} start={end} seed={7} />
    </>
  );
};

// ---------- sol2-scores ----------
const Scores: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const SC: [number, number][] = [[1, 1], [1, 2], [2, 1], [1, 3], [2, 2], [2, 3]]; // [up, down] for 4 2 6 1 5 3
  const upAt = (i: number) => (i === 4 ? a(3, 0.75) : a(4, 0.8 + 0.025 * i));
  const dnAt = (i: number) => (i === 4 ? a(4, 0.75) : a(4, 0.81 + 0.025 * i));
  const L3 = a(3, 0.15), L4 = a(4, 0.1);
  const tops = TV.map((v, i): P => [X6(i), 720 - 70 * v]);
  const greenB = (i: number) => f >= L3 && f < L4 + 6 && (i === 1 || i === 4);
  const purpB = (i: number) => f >= L4 + 6 && f < a(4, 0.45) && (i === 2 || i === 4);
  const chip = (i: number, row: number, col: string, val: number, s: number) => {
    const y = row === 0 ? 146 : 220;
    const filled = f >= s;
    const sc = filled ? Math.min(1.2, pop(f, s)) : 1;
    return (
      <g key={`${i}${row}`} transform={`translate(${X6(i)} ${y + 31}) scale(${sc})`}>
        <rect x={-52} y={-31} width={104} height={62} rx={18} fill={filled ? col : '#fff'} stroke={col} strokeWidth={5} strokeDasharray={filled ? undefined : '8 6'} />
        <text x={0} y={17} textAnchor="middle" fontSize={50} fontWeight={900} fill={filled ? '#fff' : col}>{filled ? val : '?'}</text>
      </g>
    );
  };
  return (
    <>
      <Svg>
        {TV.map((v, i) => <Bar key={i} cx={X6(i)} v={v} k={70} fill={greenB(i) ? UP : purpB(i) ? DN : GREY} />)}
        <g opacity={op(f, a(0, 0.3))}>
          <text x={186} y={192} textAnchor="end" fontSize={50} fontWeight={900} fill={UP}>up</text>
          <text x={186} y={266} textAnchor="end" fontSize={50} fontWeight={900} fill={DN}>down</text>
          {TV.map((_, i) => chip(i, 0, UP, SC[i][0], upAt(i)))}
          {TV.map((_, i) => chip(i, 1, DN, SC[i][1], dnAt(i)))}
        </g>
      </Svg>
      <Label x={1130} y={150} start={a(1, 0.15)} w={740} size={50} color={UP} weight={900}>up = longest rising chain ending here</Label>
      <Label x={1130} y={285} start={a(1, 0.6)} w={740} size={46} color={MUT} weight={700}>(count the number itself)</Label>
      <Label x={1130} y={380} start={a(2, 0.15)} w={740} size={50} color={DN} weight={900}>down = longest falling chain ending here</Label>
      <Chain pts={[tops[1], tops[4]]} color={UP} from={L3} to={L4 + 8} dur={24} width={11} />
      <Label x={1130} y={530} start={a(3, 0.7)} size={54} color={UP} weight={900}>chain 2, 5: up 2</Label>
      <Chain pts={[tops[2], tops[4]]} color={DN} from={L4 + 6} to={a(4, 0.45)} dur={24} width={11} />
      <Label x={1130} y={620} start={a(4, 0.7)} size={54} color={DN} weight={900}>chain 6, 5: down 2</Label>
    </>
  );
};

// ---------- sol2-grid ----------
const SX = (c: number) => 1290 + 200 * c;
const SY = (r: number) => 300 + 160 * r;
const seatC = (r: number, c: number): P => [SX(c) + 95, SY(r) + 75];
const Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const L2 = a(2), L3 = a(3), L4 = a(4), L5 = a(5), L6 = a(6), L7 = a(7);
  const barsO = f < L2 + 10 || f >= L5 ? 1 : 0;
  const SC: [number, number][] = [[1, 1], [1, 2], [2, 1], [1, 3], [2, 2], [2, 3]];
  const earlier: P = [420, 560];
  const laterP = (): P => {
    const y = f < L3 ? 560 : f < L4 ? lerp(560, 430, ease(f, L3 + 20, 22)) : lerp(430, 690, ease(f, L4 + 16, 24));
    return [850, y];
  };
  const lp = laterP();
  const placed: [number, number, number][] = [[4, 0, 0], [2, 1, 0], [1, 2, 0], [6, 0, 1], [5, 1, 1], [3, 2, 1]];
  const idx: Record<number, number> = { 4: 0, 2: 1, 6: 2, 1: 3, 5: 4, 3: 5 };
  const end6 = a(6, 0.9);
  const cardY = f < L6 + 10 ? 200 : lerp(200, 470, ease(f, L6 + 10, 28)) + (f > L6 + 38 ? -Math.abs(Math.sin((f - L6 - 38) * 0.35)) * 16 * (1 - ease(f, L6 + 38, 40)) : 0);
  return (
    <>
      <Chart x0={1290} y0={300} cols={2} rows={3} dx={200} dy={160} start={a(0, 0.15)} hdrX={1190} />
      <Svg>
        {TV.map((v, i) => <Bar key={i} cx={X6(i)} v={v} k={50} fill={GREY} o={barsO} />)}
        {f >= L5 && f < L6 && (
          <g opacity={op(f, L5, L6)}>
            <text x={186} y={192} textAnchor="end" fontSize={50} fontWeight={900} fill={UP}>up</text>
            <text x={186} y={266} textAnchor="end" fontSize={50} fontWeight={900} fill={DN}>down</text>
            {TV.map((_, i) => [[146, UP, SC[i][0]], [220, DN, SC[i][1]]].map(([y, col, val]) => (
              <g key={`${i}${y}`} transform={`translate(${X6(i)} ${(y as number) + 31})`}>
                <rect x={-52} y={-31} width={104} height={62} rx={18} fill={col as string} />
                <text x={0} y={17} textAnchor="middle" fontSize={50} fontWeight={900} fill="#fff">{val}</text>
              </g>
            )))}
          </g>
        )}
      </Svg>
      <Win from={a(0, 0.45)} to={L5}>
        <Label x={130} y={135} start={a(0, 0.45)} size={46} weight={900} color={UP}>no rising three: up below 3</Label>
        <Label x={130} y={200} start={a(0, 0.6)} size={46} weight={900} color={DN}>no falling four: down below 4</Label>
      </Win>
      <Eq x={130} y={270} start={a(1, 0.5)} end={L5} tex={T`2 \times 3 = 6 \text{ seats}`} size={58} />
      {/* inset: earlier / later */}
      {f >= L2 + 20 && f < L5 && (
        <Svg>
          <g opacity={op(f, L2 + 20, L5)}>
            <rect x={150} y={350} width={920} height={400} rx={26} fill="#fff" stroke="#e3e6ee" strokeWidth={5} />
            <path d={`M${earlier[0]} ${earlier[1]} L${lp[0]} ${lp[1]}`} stroke={f < L3 ? GREY : f < L4 + 16 ? UP : DN} strokeWidth={10} strokeLinecap="round" opacity={f >= L2 + 90 ? 1 : 0} />
            <circle cx={earlier[0]} cy={earlier[1]} r={34} fill={INK} opacity={ease(f, L2 + 50, 8)} />
            <circle cx={lp[0]} cy={lp[1]} r={34} fill={f < L3 ? MUT : f < L4 + 16 ? UP : DN} opacity={ease(f, L2 + 80, 8)} />
          </g>
        </Svg>
      )}
      <Label x={420} y={612} center start={L2 + 52} end={L5} size={50} weight={900}>earlier</Label>
      <Label x={905} y={lp[1] - 30} start={L2 + 82} end={L5} size={50} weight={900}>later</Label>
      <Label x={560} y={368} center start={L3 + 40} end={L4} size={56} weight={900} color={UP}>up + 1 or more</Label>
      <Label x={600} y={368} center start={L4 + 50} end={L5} size={56} weight={900} color={DN}>down + 1 or more</Label>
      {placed.map(([v, r, c], k) => (
        <Disc key={v} n={v} a={[X6(idx[v]), 745]} b={seatC(r, c)} s={L5 + 12 + 14 * k} dur={24} fill={c === 0 ? '#4b5563' : '#374151'} />
      ))}
      <Label x={130} y={792} start={a(5, 0.75)} end={L6} size={46} weight={900}>6 seats, 6 numbers at most</Label>
      {/* 7th card */}
      {f >= L6 + 4 && (
        <div style={{ position: 'absolute', left: 1700, top: cardY - 55, width: 140, height: 110, borderRadius: 22, background: '#fff', border: `7px solid ${RED}`, color: RED, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L6 + 4, 8), boxShadow: '0 8px 20px rgba(30,40,80,0.12)' }}>7th</div>
      )}
      <Label x={130} y={135} start={a(6, 0.25)} end={L7} w={1000} size={50} weight={900}>off the chart = <span style={{ color: UP }}>rising three</span> or <span style={{ color: DN }}>falling four</span></Label>
      <Eq x={130} y={225} start={a(6, 0.6)} end={L7} tex={T`6 + 1 = 7`} size={62} color={UP} />
      <Chime start={end6} />
      <Label x={130} y={140} start={a(7, 0.12)} size={50} weight={900} color={UP} style={{ border: `5px solid ${UP}`, borderRadius: 20, padding: '4px 24px', background: '#fff' }}>Teams: see why</Label>
      <Label x={130} y={230} start={a(7, 0.55)} size={50} weight={900} color={DN} style={{ border: `5px solid ${DN}`, borderRadius: 20, padding: '4px 24px', background: '#fff' }}>Chart: new sizes</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const L = [0, 1, 2, 3, 4].map((i) => a(i));
  const wrongIdx = f < L[1] ? 0 : f < L[3] ? 3 : f < L[4] ? 4 : 2;
  const bx = (i: number) => 260 + 150 * i;
  const V = [3, 2, 1, 6, 5, 4];
  const t4 = a(4, 0.55);
  return (
    <>
      <ChoiceRow x={330} y={125} size={58} wrong={wrongIdx} wrongFrom={0} tickFrom={0} />
      <Win from={L[0]} to={L[1] + 4}>
        <Svg>
          {V.map((v, i) => <Bar key={i} cx={bx(i)} v={v} k={52} fill={GREY} o={ease(f, L[0] + 8 + i * 4, 8)} />)}
        </Svg>
        <Label x={635} y={310} center start={a(0, 0.3)} size={58} weight={900} color={UP}>6 dodges both</Label>
        <Eq x={1230} y={440} start={a(0, 0.65)} tex={T`6 + 1`} size={110} />
      </Win>
      <Win from={L[1]} to={L[3] + 4}>
        <Eq x={130} y={290} start={L[1] + 6} tex={T`3 \times 4 = 12`} size={104} color={RED} />
        <Label x={130} y={450} start={a(1, 0.5)} size={56} weight={900} color={UP}>up stops at 2</Label>
        <Label x={130} y={525} start={a(1, 0.72)} size={56} weight={900} color={DN}>down stops at 3</Label>
        <Win from={L[2]} to={L[3] + 4}>
          <Eq x={1000} y={290} start={a(2, 0.12)} tex={T`3 \to 2`} size={92} color={UP} />
          <Eq x={1380} y={290} start={a(2, 0.4)} tex={T`4 \to 3`} size={92} color={DN} />
          <Eq x={1000} y={460} start={a(2, 0.7)} tex={T`2 \times 3 = 6`} size={104} color={INK} />
        </Win>
      </Win>
      <Win from={L[3]} to={L[4] + 4}>
        <div style={{ position: 'absolute', left: 130, top: 290, display: 'flex', alignItems: 'center', gap: 22 }}>
          <span style={{ opacity: ease(f, L[3] + 6, 10) }}><Tex tex={T`3 \times 4`} size={104} color={f >= a(3, 0.72) ? RED : INK} /></span>
          <span style={{ opacity: ease(f, a(3, 0.2), 10) }}><Tex tex={T`+ 1`} size={104} color={UP} /></span>
          {f >= a(3, 0.5) && (
            <svg width={80} height={80} viewBox="0 0 54 54" style={{ transform: `scale(${pop(f, a(3, 0.5))})` }}><circle cx={27} cy={27} r={27} fill={UP} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          )}
          <span style={{ opacity: ease(f, L[3] + 6, 10) }}><Tex tex={T`= 13`} size={104} /></span>
        </div>
        <Label x={130} y={470} start={a(3, 0.72)} size={54} weight={900} color={RED}>3 × 4 is too big</Label>
      </Win>
      <Win from={L[4]}>
        <div style={{ position: 'absolute', left: 130, top: 290, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, L[4] + 6, 10) }}>
          <Tex tex={T`(3 - 1) \times`} size={104} />
          <div style={{ position: 'relative' }}>
            <Tex tex={T`4`} size={104} />
            {f >= t4 && <div style={{ position: 'absolute', left: -24, top: 20, width: 100, height: 100, borderRadius: '50%', border: `8px solid ${RED}`, transform: `scale(${pop(f, t4)})` }} />}
          </div>
          <Tex tex={T`= 8`} size={104} />
        </div>
        <Label x={560} y={440} center start={a(4, 0.68)} size={56} weight={900} color={RED}>still 4</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <VCard x={260} y={220} w={1400} size={64} on4a={at(scene, 0, 0.55)} on4b={at(scene, 0, 0.8)} onFew={at(scene, 1, 0.3)} />
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={200} w={1060} size={56} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// ---------- variant-sol ----------
const VX = (i: number) => 180 + 105 * i;
const VCX = (c: number) => 1250 + 200 * c;
const VSY = (r: number) => 300 + 160 * r;
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const V = [3, 2, 1, 6, 5, 4, 9, 8, 7];
  const s = (i: number) => a(2, 0.08 + 0.085 * i);
  const L3 = a(3);
  const end = a(3, 0.86);
  return (
    <>
      <Chart x0={1250} y0={300} cols={3} rows={3} dx={200} dy={160} start={a(0, 0.15)} hdrX={1160} hs={44} />
      <Svg>
        {[2.5, 5.5].map((g, k) => f >= a(2, 0.05) && <line key={k} x1={VX(g)} y1={290} x2={VX(g)} y2={790} stroke="#d6dae6" strokeWidth={4} strokeDasharray="12 10" />)}
        {V.map((v, i) => f >= s(i) && <Bar key={i} cx={VX(i)} v={v} k={45} w={72} fs={48} fill={GREY} dy={-(1 - ease(f, s(i), 12)) * 140} o={ease(f, s(i), 6) * (f >= s(i) + 22 ? 0.35 : 1)} />)}
      </Svg>
      {V.map((v, i) => {
        const c = Math.floor(i / 3), r = i % 3;
        return <Disc key={v} n={v} a={[VX(i), 745]} b={[VCX(c) + 95, VSY(r) + 75]} s={s(i) + 18} dur={22} fill="#374151" />;
      })}
      <Eq x={130} y={140} start={a(1, 0.3)} end={L3} tex={T`3 \times 3 = 9 \text{ seats}`} size={76} />
      <Eq x={130} y={140} start={a(3, 0.3)} tex={T`9 + 1 = `} size={96} />
      <Eq x={560} y={140} start={a(3, 0.82)} tex={T`10`} size={110} color={UP} />
      <Chime start={end} />
      <Confetti x={630} y={200} start={end} seed={21} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const steps = ['1. longest dodge', "2. prove it's the limit", '3. add 1'];
  const fill: [number, number][] = [[4, 0], [2, 1], [6, 0], [1, 2], [5, 1], [3, 2]];
  const cell = [[4, 2, 1], [6, 5, 3]];
  void fill;
  return (
    <>
      {steps.map((t, i) => (
        <Label key={i} x={130} y={170 + 130 * i} start={a(0, 0.1 + 0.32 * i)} size={66} weight={900} color={i === 2 ? UP : INK} bg="#fff" style={{ boxShadow: '0 4px 14px rgba(30,40,80,0.08)', padding: '8px 28px' }}>{t}</Label>
      ))}
      <Chart x0={1290} y0={300} cols={2} rows={3} dx={200} dy={160} start={a(1, 0.05)} hdrX={1190} />
      {cell.map((col, c) => col.map((v, r) => f >= a(1, 0.3 + 0.08 * (c * 3 + r)) && (
        <div key={v} style={{ position: 'absolute', left: SX(c) + 55, top: SY(r) + 20, width: 80, height: 110, borderRadius: 40, background: '#374151', color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.15, pop(f, a(1, 0.3 + 0.08 * (c * 3 + r))))})` }}>{v}</div>
      )))}
      <Label x={130} y={620} start={a(1, 0.6)} w={1000} size={56} weight={900} color={UP}>own seat for each number</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-dodge': Dodge,
  'sol1-teams': Teams,
  'sol1-why': Why,
  'sol1-answer': Answer1,
  'sol2-scores': Scores,
  'sol2-grid': Grid,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): ten bars, a rising chain (green) and a falling chain (purple). No labels, no answer.
export const Thumb: React.FC = () => {
  const O = [5, 1, 8, 10, 3, 7, 2, 9, 6, 4];
  const x = (i: number) => 46 + 62 * i;
  const y = (v: number) => 540 - 38 * v;
  const pt = (v: number): string => `${x(O.indexOf(v))},${y(v)}`;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>When Is It</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Forced?</span>]}>
      <svg width={640} height={600} viewBox="0 0 640 600">
        {O.map((v, i) => <rect key={i} x={x(i) - 24} y={y(v)} width={48} height={38 * v} rx={6} fill="#d3d6de" />)}
        <polyline points={[5, 8, 10].map(pt).join(' ')} fill="none" stroke={UP} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={[10, 7, 6, 4].map(pt).join(' ')} fill="none" stroke={DN} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
        {[5, 8, 10].map((v) => <circle key={'u' + v} cx={x(O.indexOf(v))} cy={y(v)} r={15} fill={UP} stroke="#fff" strokeWidth={4} />)}
        {[7, 6, 4].map((v) => <circle key={'d' + v} cx={x(O.indexOf(v))} cy={y(v)} r={15} fill={DN} stroke="#fff" strokeWidth={4} />)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
void interpolate;
