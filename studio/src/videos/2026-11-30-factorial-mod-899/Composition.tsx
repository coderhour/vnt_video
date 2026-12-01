import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti } from '../../lib/ui';

export const SLUG = '2026-11-30-factorial-mod-899';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const G = C.primary; // 29 is always green
const V = C.violet; // 31 is always purple
const RED = C.red; // traps only
const OK = C.green;
const GREY = '#9aa3b5';
const BLUE = C.blue; // 17
const AMB = C.amber; // 19, highlights
const tG = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const tV = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const tR = (s: string) => T`\textcolor{#ef4343}{${s}}`;
const tB = (s: string) => T`\textcolor{#3c83f6}{${s}}`;
const tA = (s: string) => T`\textcolor{#f59f0a}{${s}}`;
const tOK = T`\;\textcolor{#21c45d}{\checkmark}`;
const tX = T`\;\textcolor{#ef4343}{\times}`;
const R_BOX = T`\colorbox{#fde68a}{$\,R\,$}`;

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, style, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), ...style }}>
      {children}
    </div>
  );
};

type Part = [string, number];
/** KaTeX parts on one baseline, each appearing at its own frame. Centered on x unless `left`. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; left?: boolean; end?: number }> = ({ x, y, parts, size = 64, left = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${left ? '0' : '-50%'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} />
        </span>
      ))}
    </div>
  );
};

/** A rounded box (strip cell / tile) centred on (x, y). */
const Box: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; end?: number; fill?: string; border?: string; color?: string; size?: number; dim?: number; children: React.ReactNode }> = ({
  x, y, w = 120, h = 100, start, end = INF, fill = '#fff', border = C.ink, color = C.ink, size = 56, dim = 1, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, background: fill, border: `5px solid ${border}`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * dim * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** Curved arrow (quadratic) between two points on a row; `up` bends it above, else below. */
const Arc: React.FC<{ x1: number; x2: number; y: number; h: number; up?: boolean; color: string; start: number; end?: number; dur?: number; arrow?: boolean; width?: number; dim?: number }> = ({
  x1, x2, y, h, up = true, color, start, end = INF, dur = 16, arrow = false, width = 8, dim = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = up ? -1 : 1;
  const len = Math.abs(x2 - x1) * 1.3 + h * 2;
  const p = ease(f, start, dur);
  const dir = x2 > x1 ? 1 : -1;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: (1 - ease(f, end - 7, 7)) * dim }}>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + s * 2 * h} ${x2} ${y}`} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      {arrow && p > 0.9 && <polygon points={`${x2},${y + s * 8} ${x2 - dir * 26 - 6},${y + s * 36} ${x2 - dir * 26 + 20},${y + s * 40}`} fill={color} />}
    </svg>
  );
};

const GlassCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', borderRadius: 28, border: `6px solid ${color}`, padding: '16px 28px', opacity: ease(f, start, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 24}px)`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** The "acts like -1" definition pill: from `start` (or always when start <= 0) near the bottom of the stage. */
const ActsPill: React.FC<{ start?: number; end?: number }> = ({ start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = start <= 0 ? 1 : pop(f, start);
  return (
    <div style={{ position: 'absolute', left: 300, top: 752, transform: `scale(${s})`, transformOrigin: 'left center', background: BLUE, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.18)' }}>
      <Tex tex={T`\text{acts like } {-}1`} size={44} color="#fff" />
      <span style={{ fontWeight: 800, fontSize: 38 }}>= one below a multiple</span>
    </div>
  );
};

/** Result badge slot: left (green) or right (purple), top of the stage. start <= 0: already up. */
const Badge: React.FC<{ side: 'l' | 'r'; start: number }> = ({ side, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = start <= 0 ? 1 : pop(f, start);
  const col = side === 'l' ? G : V;
  return (
    <div style={{ position: 'absolute', top: 118, ...(side === 'l' ? { left: 60 } : { right: 60 }), transform: `scale(${s})`, transformOrigin: side === 'l' ? 'left top' : 'right top', background: col, color: '#fff', borderRadius: 26, padding: '8px 30px', fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: `0 10px 28px ${col}55` }}>
      {side === 'l' ? '25! leaves 5 by 29' : '25! leaves 23 by 31'}
    </div>
  );
};
const Badges: React.FC<{ l?: number; r?: number }> = ({ l = 0, r = 0 }) => (
  <>
    <Badge side="l" start={l} />
    <Badge side="r" start={r} />
  </>
);

// ---------- choice chips ----------
const CH = ['256', '261', '411', '638', '643'];
const Chips: React.FC<{ x: number; y: number; starts: number[]; vertical?: boolean; green?: number; size?: number }> = ({ x, y, starts, vertical = false, green = INF, size = 54 }) => {
  const f = useCurrentFrame();
  const W = 250, H = 84, GAP = 24;
  return (
    <>
      {CH.map((c, i) => {
        const s = starts[i];
        if (f < s) return null;
        const isE = i === 4 && f >= green;
        const px = vertical ? x : x + (i - 2) * (W + GAP);
        const py = vertical ? y + i * (H + 16) : y;
        const sc = isE ? 1 + 0.18 * Math.max(0, Math.sin(Math.min(1, (f - green) / 16) * Math.PI)) : pop(f, s);
        return (
          <div key={c} style={{ position: 'absolute', left: vertical ? px : px - W / 2, top: py, width: W, height: H, boxSizing: 'border-box', borderRadius: 20, background: isE ? OK : '#fff', color: isE ? '#fff' : C.ink, border: `4px solid ${isE ? OK : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: size, fontWeight: 900, transform: `scale(${sc})`, opacity: ease(f, s, 6), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
            <span style={{ fontSize: 40, color: isE ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </>
  );
};
const PRESENT = [-30, -30, -30, -30, -30];

// ---------- the 0..899 number line ----------
const LX0 = 210, LX1 = 1710;
const px = (v: number) => LX0 + (v / 899) * (LX1 - LX0);
const NumLine: React.FC<{ y: number; start: number; arrows?: number; marker?: number; markerEnd?: number }> = ({ y, start, arrows = INF, marker = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 14);
  const p = ease(f, start, 20);
  const a = ease(f, arrows, 14);
  const mp = ease(f, marker, 16);
  return (
    <>
      <div style={{ position: 'absolute', left: LX0, top: y - 5, width: (LX1 - LX0) * p, height: 10, borderRadius: 5, background: C.ink, opacity: o }} />
      <div style={{ opacity: o }}>
        <Label x={LX0} y={y + 24} start={start} size={46} color={C.muted}>0</Label>
        <Label x={LX1} y={y + 24} start={start} size={46} color={C.muted}>899</Label>
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          <line x1={px(450)} y1={y - 70} x2={px(450)} y2={y + 40} stroke={C.amber} strokeWidth={8} strokeDasharray="14 10" />
        </svg>
        <Label x={px(450)} y={y + 50} start={start} size={52} color={C.amber} weight={900}>450</Label>
      </div>
      {a > 0 && (
        <div style={{ opacity: a }}>
          <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
            <line x1={px(450) + 50} y1={y - 100} x2={px(450) + 420} y2={y - 100} stroke={G} strokeWidth={10} strokeLinecap="round" />
            <polygon points={`${px(450) + 460},${y - 100} ${px(450) + 420},${y - 128} ${px(450) + 420},${y - 72}`} fill={G} />
            <line x1={px(450) - 50} y1={y - 100} x2={px(450) - 420} y2={y - 100} stroke={V} strokeWidth={10} strokeLinecap="round" />
            <polygon points={`${px(450) - 460},${y - 100} ${px(450) - 420},${y - 128} ${px(450) - 420},${y - 72}`} fill={V} />
          </svg>
          <Label x={px(450) + 260} y={y - 190} start={arrows} size={58} color={G} weight={900}>bigger?</Label>
          <Label x={px(450) - 260} y={y - 190} start={arrows} size={58} color={V} weight={900}>smaller?</Label>
        </div>
      )}
      {mp > 0 && (
        <>
          <div style={{ position: 'absolute', left: px(643) - 4, top: y - 250 + (1 - mp) * -120 + 150, width: 8, height: 100 - 0, background: OK, opacity: mp }} />
          <div style={{ position: 'absolute', left: px(643) - 90, top: y - 250 + (1 - mp) * -120, width: 180, height: 100, boxSizing: 'border-box', borderRadius: 24, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, opacity: mp, boxShadow: '0 10px 28px rgba(33,196,93,0.4)' }}>643</div>
          <div style={{ position: 'absolute', left: px(643) - 16, top: y - 16, width: 32, height: 32, borderRadius: '50%', background: OK, opacity: mp }} />
        </>
      )}
    </>
  );
};

// ================= scenes =================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', transform: `scale(${0.96 + 0.04 * ease(f, 0, 14)})`, opacity: ease(f, 0, 8) }}>
        <Tex tex={T`25!\div 899`} size={210} />
      </div>
      <NumLine y={640} start={L2 + 2} arrows={L2 + 24} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L1 = 0, L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Eq x={960} y={215} parts={[[T`\text{What is the remainder when } 25! \text{ is divided by } 899?`, L1 + 4]]} size={56} />
      <Eq x={960} y={330} parts={[[T`25! = 1\times2\times3\times\cdots\times25`, L2 + 4]]} size={62} />
      <Eq x={960} y={440} parts={[[T`25! = 15511210043330985984000000`, L2 + Math.round((L3 - L2) * 0.45)]]} size={56} />
      <Label x={960} y={520} start={L2 + Math.round((L3 - L2) * 0.6)} size={44} color={C.muted}>a 26-digit number</Label>
      <Chips x={960} y={640} starts={[0.12, 0.3, 0.46, 0.62, 0.8].map((t) => at(scene, 2, t))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = 0, L2 = at(scene, 1);
  const sp = ease(f, L2 + 6, 20);
  return (
    <>
      <Eq x={960} y={215} parts={[[T`25! = 899\times(\text{something}) +`, L1 + 4], [R_BOX, at(scene, 0, 0.55)]]} size={64} />
      <Eq x={960} y={320} parts={[[T`0 \le R < 899`, at(scene, 0, 0.65)]]} size={64} />
      <div style={{ position: 'absolute', left: 960, top: 460, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: ease(f, 0, 10) }}>
        <div style={{ position: 'relative' }}>
          <Tex tex={T`25! = 15511210043330985984000000`} size={62} />
          <div style={{ position: 'absolute', left: 0, top: '50%', height: 9, width: `${sp * 100}%`, background: RED, borderRadius: 5 }} />
        </div>
      </div>
      <Label x={960} y={548} start={L2 + 22} size={48} color={RED}>no calculator!</Label>
      <Chips x={960} y={650} starts={PRESENT} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Eq x={100} y={215} left parts={[[T`\text{Remainder of } 25! \div 899 ?`, -30]]} size={66} />
    <Chips x={110} y={330} starts={PRESENT} vertical />
    <Label x={620} y={420} start={-30} size={52} color={C.muted} center={false}>bigger or smaller than 450?</Label>
    <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
  </>
);

// ---------- split ----------
const Split: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5] = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={120} y={200} left parts={[[T`899`, L1 + 4], [T`= 900 - 1`, L2 + 8]]} size={88} />
      <Eq x={120} y={310} left parts={[[T`\phantom{899}= 30^2 - 1^2`, at(scene, 1, 0.55)]]} size={88} />
      <Eq x={120} y={420} left parts={[[T`\phantom{899}= (30-1)(30+1)`, L3 + 8]]} size={88} />
      <Eq x={120} y={530} left parts={[[T`\phantom{899}= ${tG('29')}\times${tV('31')}`, at(scene, 2, 0.6)]]} size={88} />
      {/* L4: primes bigger than 25 */}
      <Box x={1380} y={260} w={190} h={120} start={L4 + 4} fill="#dcf7ee" border={G} color={G} size={76}>29</Box>
      <Box x={1700} y={260} w={190} h={120} start={L4 + 8} fill="#ece8ff" border={V} color={V} size={76}>31</Box>
      <Label x={1380} y={335} start={L4 + 14} size={42} color={G} style={{ marginTop: 20 }}>prime, &gt; 25</Label>
      <Label x={1700} y={335} start={L4 + 18} size={42} color={V} style={{ marginTop: 20 }}>prime, &gt; 25</Label>
      <Eq x={1565} y={470} parts={[[T`1\times2\times\cdots\times25`, at(scene, 3, 0.45)]]} size={52} />
      <Label x={1565} y={545} start={at(scene, 3, 0.7)} size={44} color={C.muted}>no 29, no 31 in it</Label>
      {/* L5: the plan */}
      {[
        ['remainder by 29', G, 360],
        ['remainder by 31', V, 960],
        ['glue them', AMB, 1560],
      ].map(([t, col, x], i) => {
        const s = at(scene, 4, 0.12 + i * 0.22);
        const o = ease(f, s, 10);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: (x as number) - 250, top: 660, width: 500, height: 96, boxSizing: 'border-box', borderRadius: 24, background: col as string, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, opacity: o, transform: `scale(${pop(f, s)})` }}>
              {i + 1}. {t}
            </div>
            {i < 2 && <Label x={(x as number) + 300} y={668} start={s + 6} size={64} color={C.ink}>→</Label>}
          </div>
        );
      })}
      <div style={{ display: 'none' }}>{L5}</div>
    </>
  );
};

// ---------- wilson ----------
const TILEX = (i: number) => 610 + (i - 1) * 140; // tiles 1..6
const Wilson: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5, L6, L7] = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const grey = (i: number) => (f >= L6 && i >= 2 && i <= 5 ? 0.3 : 1);
  const p11 = (i: number) => 375 + (i - 1) * 130;
  const e11 = (a: number, b: number) => [p11(a), p11(b)] as const;
  return (
    <>
      <ActsPill start={L2 + 14} />
      {/* L1-L2: the statement */}
      <Eq x={960} y={230} end={L3} parts={[[T`(p-1)! = 1\times2\times3\times\cdots\times(p-1)`, L1 + 4]]} size={68} />
      <Eq x={960} y={350} end={L3} parts={[[T`\text{one below a multiple of } p`, L2 + 6], [T`: \; kp-1`, at(scene, 1, 0.5)]]} size={60} />
      <Label x={960} y={470} start={at(scene, 1, 0.65)} end={L3} size={50} color={BLUE}>we say it acts like −1</Label>
      {/* L3-L4: p = 7 */}
      <Win from={L3} to={L5}>
        <Eq x={960} y={215} parts={[[T`p = 7:\quad 6! = 720`, L3 + 6]]} size={76} />
        <Eq x={960} y={330} parts={[[T`721 = 7\times103`, L4 + 8]]} size={70} />
        {[714, 715, 716, 717, 718, 719, 720, 721].map((n, i) => (
          <Box key={n} x={330 + i * 180} y={520} w={160} h={100} start={L3 + 12 + i * 3} size={50} fill={n === 720 ? '#fff3d6' : n === 721 ? '#ece8ff' : '#fff'} border={n === 720 ? AMB : n === 721 ? V : C.line} color={n === 721 ? V : C.ink}>
            {n}
          </Box>
        ))}
        <Label x={330 + 6 * 180} y={585} start={L3 + 40} size={42} color={AMB}>6!</Label>
        <Label x={330 + 7 * 180} y={585} start={L4 + 12} size={42} color={V}>7 × 103</Label>
        <Arc x1={330 + 7 * 180} x2={330 + 6 * 180} y={470} h={50} color={BLUE} start={L4 + 24} arrow />
        <Label x={960} y={650} start={L4 + 36} size={50} color={BLUE}>720 is one step left of 721</Label>
      </Win>
      {/* L5-L6: the pairing */}
      <Win from={L5} to={L7}>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <Box key={n} x={TILEX(n)} y={430} w={110} h={110} start={L5 + 4 + n * 2} size={62} dim={grey(n)} fill={n === 1 || n === 6 ? '#fff3d6' : '#fff'} border={f >= L6 && (n === 1 || n === 6) ? AMB : C.ink}>
            {n}
          </Box>
        ))}
        <Arc x1={TILEX(2)} x2={TILEX(4)} y={375} h={45} color={G} start={at(scene, 4, 0.3)} dim={f >= L6 ? 0.25 : 1} />
        <Arc x1={TILEX(3)} x2={TILEX(5)} y={485} h={45} up={false} color={V} start={at(scene, 4, 0.62)} dim={f >= L6 ? 0.25 : 1} />
        <Label x={(TILEX(2) + TILEX(4)) / 2} y={205} start={at(scene, 4, 0.34)} size={46} color={G} style={{ opacity: f >= L6 ? 0.3 : 1 }}>
          <Tex tex={T`2\times4=8=7+1`} size={48} color={G} />
        </Label>
        <Label x={(TILEX(3) + TILEX(5)) / 2} y={600} start={at(scene, 4, 0.66)} size={46} color={V} style={{ opacity: f >= L6 ? 0.3 : 1 }}>
          <Tex tex={T`3\times5=15=14+1`} size={48} color={V} />
        </Label>
        <Label x={(TILEX(2) + TILEX(4)) / 2} y={262} start={at(scene, 4, 0.5)} size={40} color={G} style={{ opacity: f >= L6 ? 0.3 : 1 }}>rem 1</Label>
        <Label x={(TILEX(3) + TILEX(5)) / 2} y={540} start={at(scene, 4, 0.8)} size={40} color={V} style={{ opacity: f >= L6 ? 0.3 : 1 }}>rem 1</Label>
        <Eq x={960} y={640} parts={[[T`1\times6 = 6 = 7 - 1`, at(scene, 5, 0.55)]]} size={66} />
      </Win>
      {/* L7: the same trick for p = 11 */}
      <Win from={L7} to={INF}>
        <Label x={110} y={330} start={L7 + 4} size={60} center={false}>p = 11</Label>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
          <Box key={n} x={p11(n)} y={450} w={96} h={96} start={L7 + 6 + n} size={52} dim={n === 1 || n === 10 ? 1 : 1} fill={n === 1 || n === 10 ? '#fff3d6' : '#fff'} border={n === 1 || n === 10 ? AMB : C.ink}>
            {n}
          </Box>
        ))}
        <Arc x1={e11(2, 6)[0]} x2={e11(2, 6)[1]} y={395} h={90} color={G} start={at(scene, 6, 0.15)} />
        <Arc x1={e11(7, 8)[0]} x2={e11(7, 8)[1]} y={395} h={40} color={BLUE} start={at(scene, 6, 0.3)} />
        <Arc x1={e11(3, 4)[0]} x2={e11(3, 4)[1]} y={505} h={40} up={false} color={V} start={at(scene, 6, 0.45)} />
        <Arc x1={e11(5, 9)[0]} x2={e11(5, 9)[1]} y={505} h={90} up={false} color={AMB} start={at(scene, 6, 0.6)} />
        <Eq x={960} y={590} parts={[[T`2\cdot6=12,\;\; 3\cdot4=12,\;\; 5\cdot9=45,\;\; 7\cdot8=56`, at(scene, 6, 0.65)]]} size={50} />
        <Label x={960} y={655} start={at(scene, 6, 0.8)} size={44} color={C.muted}>each pair leaves 1 by 11</Label>
      </Win>
    </>
  );
};

// ---------- mod 29 ----------
const SX = [360, 530, 700, 870]; // 26 27 28 [29]
const Mod29: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5, L6, L7] = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <ActsPill />
      <Badges l={L7 + Math.round(scene.lines[6].frames * 0.8)} r={INF} />
      <Eq x={960} y={215} parts={[[T`28! \text{ acts like } {-}1 \pmod{${tG('29')}}`, L1 + 4]]} size={64} />
      <Eq x={960} y={310} parts={[[T`28! = 25! \times 26 \times 27 \times 28`, L2 + 8]]} size={64} />
      {/* L3-L4: the strip */}
      <Win from={L3} to={L5}>
        {[26, 27, 28, 29].map((n, i) => (
          <Box key={n} x={SX[i]} y={500} w={140} h={100} start={L3 + 4 + i * 3} size={56} fill={n === 29 ? '#dcf7ee' : '#fff'} border={n === 29 ? G : C.ink} color={n === 29 ? G : C.ink}>
            {n}
          </Box>
        ))}
        <Arc x1={SX[3]} x2={SX[0]} y={560} h={105} up={false} color={G} start={L3 + 20} arrow />
        <Arc x1={SX[3]} x2={SX[1]} y={560} h={70} up={false} color={G} start={at(scene, 3, 0.1)} arrow />
        <Arc x1={SX[3]} x2={SX[2]} y={560} h={40} up={false} color={G} start={at(scene, 3, 0.2)} arrow />
        <Label x={SX[0]} y={378} start={L3 + 40} size={56} color={G} weight={900}>−3</Label>
        <Label x={SX[1]} y={378} start={at(scene, 3, 0.1) + 8} size={56} color={G} weight={900}>−2</Label>
        <Label x={SX[2]} y={378} start={at(scene, 3, 0.2) + 8} size={56} color={G} weight={900}>−1</Label>
        <Label x={SX[0] + 85} y={685} start={L3 + 50} size={42} color={C.muted}>3 steps left of 29</Label>
        <Eq x={1450} y={470} parts={[[T`(-3)(-2)(-1) = -6`, at(scene, 3, 0.55)]]} size={66} />
      </Win>
      {/* L5-L7 */}
      <Eq x={960} y={420} parts={[[T`-6\times25! \text{ acts like } {-}1`, L5 + 4]]} size={64} />
      <Eq x={960} y={520} parts={[[T`6\times25! \text{ acts like } 1`, at(scene, 4, 0.55)]]} size={64} />
      <Label x={1560} y={470} start={at(scene, 4, 0.5)} size={42} color={AMB}>↓ flip both signs</Label>
      <Eq x={960} y={620} end={L7} parts={[[T`6\times\boxed{?}\text{ leaves } 1`, L6 + 8]]} size={64} />
      <Eq x={960} y={620} parts={[[T`6\times5 = 30 = 29+1`, L7 + 6]]} size={72} />
    </>
  );
};

// ---------- mod 31 ----------
const Mod31: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5, L6] = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const nums = [26, 27, 28, 29, 30, 31];
  const sx = (i: number) => 960 + (i - 2.5) * 160;
  return (
    <>
      <ActsPill />
      <Badges l={0} r={L6 + Math.round(scene.lines[5].frames * 0.8)} />
      <Eq x={960} y={215} parts={[[T`30! \text{ acts like } {-}1 \pmod{${tV('31')}}`, L1 + 4]]} size={64} />
      <Win from={L2} to={L4}>
        {nums.map((n, i) => (
          <Box key={n} x={sx(i)} y={420} w={130} h={92} start={L2 + 4 + i * 3} size={52} fill={n === 31 ? '#ece8ff' : '#fff'} border={n === 31 ? V : C.ink} color={n === 31 ? V : C.ink}>
            {n}
          </Box>
        ))}
        {['−5', '−4', '−3', '−2', '−1'].map((t, i) => (
          <Label key={t} x={sx(i)} y={480} start={L2 + 22 + i * 7} size={54} color={V} weight={900}>{t}</Label>
        ))}
        <Eq x={960} y={575} parts={[[T`(-5)(-4)(-3)(-2)(-1) = -120`, L3 + 6]]} size={62} />
        <Label x={960} y={660} start={at(scene, 2, 0.5)} size={46} color={C.muted}>5 negatives → negative</Label>
      </Win>
      <Eq x={960} y={305} parts={[[T`-120 + 124 = 4`, L4 + 6]]} size={66} />
      <Eq x={960} y={395} parts={[[T`124 = 4\times${tV('31')}`, at(scene, 3, 0.4)]]} size={66} />
      <Eq x={960} y={485} parts={[[T`4\times25! \text{ acts like } {-}1`, L5 + 4]]} size={64} />
      <Eq x={960} y={575} parts={[[T`-1 \xrightarrow{+31} 30 \xrightarrow{+31} 61 \xrightarrow{+31}`, at(scene, 4, 0.3)], [tA(T`\boxed{92}`), at(scene, 4, 0.65)]]} size={56} />
      <Eq x={960} y={665} parts={[[T`92 = 4\times23`, L6 + 6]]} size={66} />
    </>
  );
};

// ---------- build ----------
const Build: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5] = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  return (
    <>
      <ActsPill />
      <Badges />
      <Win from={0} to={L4}>
        <Eq x={960} y={240} parts={[[T`x \text{ leaves } ${tG('5')} \text{ by } ${tG('29')}\text{ and } ${tV('23')} \text{ by } ${tV('31')}`, L1 + 4]]} size={56} />
        <Eq x={960} y={335} parts={[[T`x = ${tG('29')}k + ${tG('5')}`, L2 + 6]]} size={68} />
        <Eq x={960} y={430} parts={[[T`${tG('29')} = ${tV('31')} - 2`, L3 + 6], [T`\Rightarrow\; ${tG('29')} \text{ acts like } {-}2 \pmod{${tV('31')}}`, at(scene, 2, 0.4)]]} size={56} />
        <Eq x={960} y={540} parts={[[T`x \text{ acts like } 5 - 2k`, at(scene, 2, 0.7)]]} size={68} />
      </Win>
      <Win from={L4} to={INF}>
        <Eq x={960} y={250} parts={[[T`5 - 2k \equiv 23 \pmod{${tV('31')}}`, L4 + 6]]} size={66} />
        <Eq x={960} y={350} parts={[[T`-2k \equiv 18`, at(scene, 3, 0.35)]]} size={66} />
        <Eq x={960} y={450} parts={[[T`2k \equiv -18`, at(scene, 3, 0.6)]]} size={66} />
        <Label x={1560} y={270} start={L4 + 30} size={40} color={C.muted}>≡ means “acts like”</Label>
        <Eq x={960} y={560} parts={[[T`k \equiv -9`, L5 + 6]]} size={66} />
        <Eq x={960} y={650} parts={[[T`-9 + 31 = 22 \;\Rightarrow\; k = 22`, at(scene, 4, 0.5)]]} size={66} />
      </Win>
    </>
  );
};

// ---------- build-reveal ----------
const BuildReveal: SceneComponent = ({ scene }) => {
  const [L1, L2, L3] = [0, 1, 2].map((i) => at(scene, i));
  const rev = at(scene, 0, 0.82);
  const chime = at(scene, 1, 0) - 2;
  return (
    <>
      <Badges />
      <Win from={0} to={L3}>
        <Eq x={960} y={225} parts={[[T`${tG('29')}\times22 = 638`, L1 + 6]]} size={70} />
        <Eq x={960} y={325} parts={[[T`638 + 5 =`, at(scene, 0, 0.5)], [T`\boxed{643}`, rev]]} size={78} />
        <Eq x={960} y={450} parts={[[T`643 - ${tV('23')} = 620 = 20\times${tV('31')}${tOK}`, L2 + 8]]} size={64} />
      </Win>
      <Confetti x={960} y={330} start={chime} seed={11} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Chips x={960} y={672} starts={PRESENT} green={chime} />
      <Win from={L3} to={INF}>
        <Eq x={100} y={215} left parts={[[T`25!\div 899`, L3 + 4]]} size={96} />
      </Win>
      <NumLine y={470} start={L3 - 4} marker={L3 + 24} arrows={INF} />
      <Label x={960} y={590} start={L3 + 50} size={52} color={OK}>643 is to the right of 450: bigger!</Label>
    </>
  );
};

// ---------- sol2 ----------
type Cell = [string, number]; // tex, frame
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const rows: { n: string; a: Cell; b: Cell; out?: number; win?: number }[] = [
    { n: '256', a: [T`8\times29+24 \to 24${tX}`, L3 + 8], b: ['', INF], out: L3 + 30 },
    { n: '261', a: [T`9\times29 \to 0${tX}`, L2 + 8], b: ['', INF], out: L2 + 34 },
    { n: '411', a: [T`14\times29+5 \to 5${tOK}`, L4 + 6], b: [T`13\times31+8 \to 8${tX}`, at(scene, 3, 0.55)], out: at(scene, 3, 0.55) + 24 },
    { n: '638', a: [T`22\times29 \to 0${tX}`, at(scene, 1, 0.3)], b: ['', INF], out: at(scene, 1, 0.3) + 26 },
    { n: '643', a: [T`22\times29+5 \to 5${tOK}`, L5 + 6], b: [T`20\times31+23 \to 23${tOK}`, at(scene, 4, 0.3)], win: at(scene, 4, 0.45) },
  ];
  const Y = (i: number) => 290 + i * 95;
  return (
    <>
      <Label x={250} y={195} start={L1 + 4} size={46} color={C.muted}>choice</Label>
      <Label x={750} y={195} start={L1 + 8} size={46} color={G} weight={900}>by 29 (want 5)</Label>
      <Label x={1440} y={195} start={L1 + 12} size={46} color={V} weight={900}>by 31 (want 23)</Label>
      {rows.map((r, i) => {
        const o = r.out ? 1 - 0.6 * ease(f, r.out, 12) : 1;
        const glow = r.win ? ease(f, r.win, 12) : 0;
        return (
          <div key={r.n}>
            {glow > 0 && <div style={{ position: 'absolute', left: 90, top: Y(i) - 8, width: 1740, height: 86, borderRadius: 24, background: `rgba(33,196,93,${0.2 * glow})`, border: `5px solid rgba(33,196,93,${glow})` }} />}
            <div style={{ position: 'absolute', left: 150, top: Y(i), width: 200, textAlign: 'center', fontSize: 58, fontWeight: 900, opacity: o * ease(f, L1 + 14 + i * 3, 8) }}>
              <span style={{ fontSize: 36, color: C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
              {r.n}
            </div>
            <Eq x={440} y={Y(i) + 4} left parts={[[r.a[0], r.a[1]]]} size={48} />
            {r.b[0] !== '' && <Eq x={1090} y={Y(i) + 4} left parts={[[r.b[0], r.b[1]]]} size={48} />}
            {r.out && <div style={{ position: 'absolute', left: 90, top: Y(i) + 36, width: 1740, height: 6, background: RED, opacity: 0.0 * o }} />}
          </div>
        );
      })}
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; head: string; children: React.ReactNode }> = ({ x, y, start, head, children }) => (
  <GlassCard x={x} y={y} w={860} h={290} start={start} color={RED}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 10 }}>
      <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 44, fontWeight: 900 }}>{head}</div>
    </div>
    {children}
  </GlassCard>
);
const Traps: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4] = [0, 1, 2, 3].map((i) => at(scene, i));
  const T2 = (t: string, s: number) => <Eq key={t} x={0} y={0} left parts={[[t, s]]} size={48} />;
  void T2;
  const line = (start: number, y: number, tex: string) => <Eq x={90} y={y} left parts={[[tex, start]]} size={46} />;
  return (
    <>
      <TrapCard x={60} y={190} start={L1} head="A  256">
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>dropped the minus signs</div>
      </TrapCard>
      {line(L1 + 14, 190 + 150, T`\text{leaves } {-}5 \text{ by } 29,\ -23 \text{ by } 31`)}
      {line(at(scene, 0, 0.5), 190 + 215, T`256 + 643 = 899`)}
      <TrapCard x={990} y={190} start={L2} head="B  261">
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>a multiple of 29, but 29 is a prime &gt; 25</div>
      </TrapCard>
      <Eq x={1020} y={190 + 150} left parts={[[T`261 = 9\times${tG('29')}`, L2 + 14]]} size={50} />
      <Eq x={1020} y={190 + 215} left parts={[[T`${tG('29')} \nmid 25!`, at(scene, 1, 0.5)]]} size={50} />
      <TrapCard x={60} y={510} start={L3} head="C  411">
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>one sign slip by 31</div>
      </TrapCard>
      <Eq x={90} y={510 + 150} left parts={[[T`${tV('8')} \text{ instead of } ${tV('23')}:\ 8 + 23 = 31`, L3 + 14]]} size={46} />
      <Eq x={90} y={510 + 215} left parts={[[T`411: ${tG('5')} \text{ by } 29,\ ${tV('8')} \text{ by } 31`, at(scene, 2, 0.55)]]} size={46} />
      <TrapCard x={990} y={510} start={L4} head="D  638">
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>forgot the + 5</div>
      </TrapCard>
      <Eq x={1020} y={510 + 150} left parts={[[T`${tG('29')} \times 22 = 638`, L4 + 14]]} size={52} />
      <Eq x={1020} y={510 + 215} left parts={[[T`638 + 5 = 643`, at(scene, 3, 0.6)]]} size={46} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={190} start={4} size={56} color={BLUE}>Your turn!</Label>
      <Eq x={960} y={300} parts={[[T`15!\div 323,\quad \text{remainder} = \,?`, 8]]} size={100} />
      <Eq x={960} y={480} parts={[[T`\text{Hint: } 323 = 18^2 - 1`, L2 + 6]]} size={70} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Eq x={100} y={250} left parts={[[T`15!\div 323,`, -30]]} size={96} />
    <Eq x={100} y={380} left parts={[[T`\text{remainder} = \,?`, -30]]} size={96} />
    <Eq x={100} y={540} left parts={[[T`\text{Hint: } 323 = 18^2 - 1`, -30]]} size={62} />
    <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4] = [0, 1, 2, 3].map((i) => at(scene, i));
  return (
    <>
      <Eq x={960} y={205} parts={[[T`323 = ${tB('17')}\times${tA('19')}`, L1 + 6]]} size={72} />
      <Win from={L2} to={L4}>
        <Label x={470} y={300} start={L2 + 4} size={50} color={BLUE}>by 17</Label>
        <Eq x={80} y={385} left parts={[[T`16! = 15!\times16`, L2 + 8]]} size={52} />
        <Eq x={80} y={470} left parts={[[T`-1 \text{ acts like } 15!\times(-1)`, at(scene, 1, 0.4)]]} size={52} />
        <Eq x={80} y={560} left parts={[[T`15! \text{ leaves } ${tB('1')}`, at(scene, 1, 0.75)]]} size={60} />
      </Win>
      <Win from={L3} to={L4}>
        <Label x={1420} y={300} start={L3 + 4} size={50} color={AMB}>by 19</Label>
        <Eq x={1000} y={385} left parts={[[T`16,\,17,\,18 \to -3,\,-2,\,-1`, L3 + 8]]} size={48} />
        <Eq x={1000} y={460} left parts={[[T`\text{product } {-}6`, at(scene, 2, 0.35)]]} size={48} />
        <Eq x={1000} y={535} left parts={[[T`6\times15! \text{ acts like } 1`, at(scene, 2, 0.5)]]} size={48} />
        <Eq x={1000} y={610} left parts={[[T`6\times16 = 96 = 95+1`, at(scene, 2, 0.65)]]} size={48} />
        <Eq x={1000} y={690} left parts={[[T`15! \text{ leaves } ${tA('16')}`, at(scene, 2, 0.82)]]} size={56} />
      </Win>
      <Win from={L4} to={INF}>
        <Eq x={760} y={310} parts={[[T`17\times2+1 = 35`, L4 + 6]]} size={66} />
        <Eq x={760} y={420} parts={[[T`35 = 19 + 16${tOK}`, at(scene, 3, 0.35)]]} size={66} />
        <Label x={760} y={520} start={at(scene, 3, 0.5)} size={44} color={C.muted}>35 leaves 1 by 17 and 16 by 19</Label>
      </Win>
      <Answer x={1520} y={430} value="35" start={at(scene, 3, 0.88)} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const steps: [string, string, number][] = [
    ['split into primes', G, 0.15],
    ['Wilson on each', V, 0.4],
    ['glue the remainders', AMB, 0.65],
  ];
  return (
    <>
      <Label x={960} y={210} start={4} size={60} color={C.muted}>Big idea</Label>
      {steps.map(([t, col, tt], i) => {
        const s = at(scene, 0, tt);
        const x = 100 + i * 610;
        return (
          <div key={t}>
            <div style={{ position: 'absolute', left: x, top: 330, width: 560, height: 200, boxSizing: 'border-box', borderRadius: 30, background: col, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 52, fontWeight: 900, textAlign: 'center', opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})` }}>
              <div style={{ fontSize: 64 }}>{i + 1}</div>
              {t}
            </div>
            {i < 2 && <Label x={x + 585} y={390} start={s + 8} size={72}>→</Label>}
          </div>
        );
      })}
      <SignOff start={at(scene, 1, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  split: Split,
  wilson: Wilson,
  mod29: Mod29,
  mod31: Mod31,
  build: Build,
  'build-reveal': BuildReveal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): 25! ÷ 899 over a 0..899 line with a dashed 450 tick. No 643, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Bigger', 'Than', <span key="u" style={{ color: V }}>450?</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <Tex tex={T`25!\div 899`} size={118} />
      <svg width={640} height={330} viewBox="0 0 640 330" style={{ marginTop: 20 }}>
        <rect x={30} y={200} width={580} height={12} rx={6} fill={C.ink} />
        <line x1={320} y1={130} x2={320} y2={250} stroke={C.amber} strokeWidth={9} strokeDasharray="14 10" />
        <text x={320} y={305} fontSize={52} fontWeight={900} textAnchor="middle" fill={C.amber}>450</text>
        <text x={30} y={256} fontSize={40} fontWeight={800} textAnchor="start" fill={C.muted}>0</text>
        <text x={625} y={256} fontSize={40} fontWeight={800} textAnchor="end" fill={C.muted}>899</text>
        <rect x={190} y={20} width={260} height={96} rx={22} fill="#fff" stroke={V} strokeWidth={7} />
        <text x={320} y={86} fontSize={60} fontWeight={900} textAnchor="middle" fill={V}>R = ?</text>
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
