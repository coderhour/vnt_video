import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-area-triple-perimeter-triangles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws if the phrase is not spoken. */
const wf = (s: Scene, i: number, phrase: string, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k][1] + off;
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const INF = 1e9;
const GRN = C.primary; // even / +c
const VIO = C.violet; // odd / -c
const OK = C.green;
const RED = C.red;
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
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};


const MUT = C.muted;
const gl = (f: number, w: [number, number]) => ease(f, w[0], 8) * (1 - ease(f, w[1] - 8, 8));

const AMB = C.amber;
const Mk: React.FC<{ x: number; y: number; start: number; ok?: boolean; size?: number }> = ({ x, y, start, ok = false, size = 60 }) => (
  <Label x={x} y={y} start={start} size={size} color={ok ? OK : RED} weight={900}>{ok ? '✓' : '✗'}</Label>
);

// ---------- geometry: the main triangle (legs 16 and 30, maths coords y up), 24 px per unit, origin px (150, 740) ----------
const U = 24, OX = 150, OY = 740;
const X = (x: number) => OX + U * x;
const Y = (y: number) => OY - U * y;
type P2 = [number, number];
const TT: P2 = [150 / 17, 192 / 17]; // where the circle touches the slanted side
const O0: P2 = [0, 0], UU: P2 = [0, 16], RR: P2 = [30, 0], II: P2 = [6, 6];
const px = (p: P2): P2 => [X(p[0]), Y(p[1])];
const pts = (...p: P2[]) => p.map((q) => q.join(',')).join(' ');
const mp = (...p: P2[]) => pts(...p.map(px));
const ln = (a: P2, b: P2, color: string, w: number, extra: React.SVGProps<SVGLineElement> = {}) => {
  const [x1, y1] = px(a), [x2, y2] = px(b);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" {...extra} />;
};

/** Main figure frame: tx/ty/s place it (s < 1 for the small copy). */
const Fig: React.FC<{ tx?: number; ty?: number; s?: number; opacity?: number; children: React.ReactNode }> = ({ tx = 0, ty = 0, s = 1, opacity = 1, children }) => (
  <Ov><g opacity={opacity} transform={`translate(${tx},${ty}) scale(${s})`}>{children}</g></Ov>
);
const BaseTri: React.FC<{ fill?: string }> = ({ fill = 'rgba(12,194,129,0.12)' }) => (
  <>
    <polygon points={mp(O0, UU, RR)} fill={fill} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <polyline points={pts([X(0) + 22, Y(0)], [X(0) + 22, Y(0) - 22], [X(0), Y(0) - 22])} fill="none" stroke={C.ink} strokeWidth={4} />
  </>
);
const Letters: React.FC<{ s?: number; bY?: number; from?: number; lit?: [number, number][] }> = ({ s = 1, bY = 800, from = -99, lit = [] }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10);
  const spots: [string, number, number][] = [['a', 108, 570], ['b', X(15), bY], ['c', 548, 506]];
  return (
    <g opacity={o}>
      {spots.map(([t, x, y], i) => {
        const on = lit[i] ? gl(f, lit[i]) : 0;
        return <text key={t} x={x} y={y} fontSize={(52 + 14 * on) / s} fontWeight={900} fontStyle="italic" fill={on > 0.3 ? GRN : C.ink} textAnchor="middle" fontFamily="inherit">{t}</text>;
      })}
    </g>
  );
};
const Circ: React.FC<{ grow?: number; opacity?: number }> = ({ grow = 1, opacity = 1 }) => (
  <circle cx={X(6)} cy={Y(6)} r={6 * U * grow} fill="rgba(123,97,255,0.12)" stroke={VIO} strokeWidth={6} opacity={opacity} />
);
const TXT: React.FC<{ x: number; y: number; t: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; italic?: boolean; opacity?: number }> = ({ x, y, t, color = C.ink, size = 52, anchor = 'middle', italic = false, opacity = 1 }) => (
  <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} fontStyle={italic ? 'italic' : 'normal'} fontFamily="inherit" opacity={opacity}>{t}</text>
);
/** right-angle mark at corner `c`, one arm toward direction d1, other toward d2 (px unit vectors) */
const RA: React.FC<{ c: P2; d1: P2; d2: P2; color?: string }> = ({ c, d1, d2, color = VIO }) => {
  const k = 18;
  return <polyline points={pts([c[0] + k * d1[0], c[1] + k * d1[1]], [c[0] + k * (d1[0] + d2[0]), c[1] + k * (d1[1] + d2[1])], [c[0] + k * d2[0], c[1] + k * d2[1]])} fill="none" stroke={color} strokeWidth={4} />;
};
const TP = px(TT);
const IP = px(II);
// unit vector in px from T toward the center, and along the slanted side
const dTI: P2 = [-8 / 17, 15 / 17];
const dSide: P2 = [-15 / 17, -8 / 17];
const TouchMarks: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 12);
  return (
    <g opacity={o}>
      {ln(II, [0, 6], VIO, 4, { strokeDasharray: '10 8' })}
      {ln(II, [6, 0], VIO, 4, { strokeDasharray: '10 8' })}
      {ln(II, TT, VIO, 4, { strokeDasharray: '10 8' })}
      <RA c={[X(0), Y(6)]} d1={[1, 0]} d2={[0, -1]} />
      <RA c={[X(6), Y(0)]} d1={[0, -1]} d2={[1, 0]} />
      <RA c={TP} d1={dTI} d2={dSide} />
    </g>
  );
};

// ---------- the question card ----------
const CH_VALS = ['3', '5', '6', '8', '12'];
const ChoiceRow: React.FC<{ x: number; y: number; show: (i: number) => number; lit?: number; red?: number; ok?: number }> = ({ x, y, show, lit = -1, red = -1, ok = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CH_VALS.map((c, i) => {
        const on = i === lit, bad = i === red, good = i === ok;
        return (
          <div key={i} style={{ ...fadeUp(f, show(i), 10), background: bad ? RED : good ? OK : on ? VIO : C.card, color: bad || good || on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 22px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: bad || good || on ? '#fff' : MUT, fontSize: 38, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};


const QCard: React.FC<{ x: number; y: number; w: number; t: number; h?: number; cy?: number; mk?: [number, number, number]; showChoices?: boolean; chT?: (i: number) => number; lit?: number }> = ({ x, y, w, t, h = 480, cy = 366, mk = [INF, INF, INF], showChoices = true, chT = () => -99, lit = -1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, t, 12) }} />
      <div style={{ position: 'absolute', left: x + 40, top: y + 28, width: w - 80, fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, t + 4, 12) }}>
        How many right triangles with <Mark on={mk[0]}>positive integer side lengths</Mark> have area equal to <Mark on={mk[1]}>3 times their perimeter</Mark>? <Mark on={mk[2]}>(Congruent triangles count once.)</Mark>
      </div>
      {showChoices && <ChoiceRow x={x + 40} y={y + cy} show={chT} lit={lit} />}
    </>
  );
};

/** a triangle and its mirror copy: the copy flips like a card onto the first one */
const FlipTri: React.FC<{ x: number; base: number; w: number; h: number; start: number; dur?: number; gap?: number }> = ({ x, base, w, h, start, dur = 30, gap = 300 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start - 8, 10);
  const p = ease(f, start, dur);
  const tx = x + gap * (1 - p);
  const sx = 1 - 2 * p;
  return (
    <Ov>
      <g opacity={o}>
        <polygon points={`${x},${base} ${x + w},${base} ${x},${base - h}`} fill="rgba(12,194,129,0.14)" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        <g transform={`translate(${tx},${base}) translate(${w / 2},0) scale(${sx},1) translate(${-w / 2},0)`}>
          <polygon points={`0,0 ${w},0 ${w},${-h}`} fill="rgba(123,97,255,0.16)" stroke={VIO} strokeWidth={5} strokeLinejoin="round" />
        </g>
      </g>
    </Ov>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const A = [100, 640], B = [100, 340], Cc = [500, 640];
  const fillO = 0.28 * ease(f, S(0, 0.3), 14);
  const tr = ease(f, S(0, 0.55), 30);
  const perim = 300 + 400 + 500;
  return (
    <>
      <Ov>
        <polygon points={`${A},${B},${Cc}`} fill={GRN} fillOpacity={fillO} />
        <polygon points={`${A} ${B} ${Cc}`} fill="rgba(12,194,129,0.06)" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        {tr > 0 && <polygon points={`${A} ${B} ${Cc}`} fill="none" stroke={VIO} strokeWidth={14} strokeLinejoin="round" strokeDasharray={perim} strokeDashoffset={perim * (1 - tr)} />}
        <polyline points="100,618 122,618 122,640" fill="none" stroke={C.ink} strokeWidth={4} />
        <TXT x={62} y={512} t="6" color={C.ink} anchor="middle" />
        <TXT x={300} y={706} t="8" />
        <TXT x={340} y={456} t="10" />
      </Ov>
      <Label x={320} y={190} center start={S(0, 0.45)} size={60} color={C.ink} weight={900}>Which is bigger?</Label>
      <Box x={640} y={130} w={560} h={290} start={4} color={GRN}>
        <div style={{ position: 'absolute', left: 36, top: 18, fontSize: 56, fontWeight: 900, color: GRN }}>Area</div>
      </Box>
      <Box x={1300} y={130} w={560} h={290} start={4} color={VIO}>
        <div style={{ position: 'absolute', left: 36, top: 18, fontSize: 56, fontWeight: 900, color: VIO }}>Perimeter</div>
      </Box>
      <Label x={920} y={225} center start={S(0, 0.3)} end={S(1, 0.1)} size={120} color={GRN} weight={900}>?</Label>
      <Label x={1580} y={225} center start={S(0, 0.55)} end={S(1, 0.1)} size={120} color={VIO} weight={900}>?</Label>
      <Eq x={920} y={246} center tex={T`\dfrac12\times 6\times 8=24`} start={S(1, 0.15)} size={60} />
      <Eq x={1580} y={255} center tex={T`6+8+10=24`} start={S(1, 0.4)} size={60} />
      <Label x={1250} y={205} center start={S(1, 0.75)} size={110} color={OK} weight={900}>=</Label>
      <QCard x={640} y={440} w={1220} h={390} cy={280} t={S(1, 0.1)} chT={() => S(1, 0.2)} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const chT = (i: number) => wf(scene, 2, ['three', 'five', 'six', 'eight', 'twelve'][i], -4);
  const f = useCurrentFrame();
  const lit = [0, 1, 2, 3, 4].filter((i) => f >= chT(i) && f < (i < 4 ? chT(i + 1) : S(2, 1)))[0] ?? -1;
  return (
    <>
      <QCard x={940} y={130} w={940} t={0} mk={[wf(scene, 0, 'whole number'), wf(scene, 0, 'three times'), wf(scene, 1, 'congruent')]} lit={lit} />
      <Fig><BaseTri /><Letters from={4} /></Fig>
      <FlipTri x={1100} base={800} w={170} h={100} start={wf(scene, 1, 'flipped')} />
      <Label x={1330} y={740} start={wf(scene, 1, 'flipped', 45)} size={52} color={OK} weight={900}>counts once</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Ov>
        <g>
          <polygon points="1010,330 1010,150 1250,330" fill="rgba(12,194,129,0.12)" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" opacity={ease(f, 2, 12)} />
        </g>
        <TXT x={965} y={256} t="6" size={48} opacity={ease(f, 2, 12)} />
        <TXT x={1130} y={380} t="8" size={48} opacity={ease(f, 2, 12)} />
        <TXT x={1160} y={224} t="10" size={48} opacity={ease(f, 2, 12)} />
      </Ov>
      <Eq x={1320} y={170} tex={T`24=1\times 24`} start={S(0, 0.15)} size={60} />
      <Label x={1310} y={250} start={S(0, 0.2)} size={48} color={GRN}>area</Label>
      <Label x={1540} y={250} start={S(0, 0.3)} size={48} color={VIO}>perimeter</Label>
      <Box x={960} y={405} w={900} h={130} start={S(0, 0.6)} color={OK} />
      <Eq x={1010} y={430} tex={T`\text{area}=3\times\text{perimeter}`} start={S(0, 0.65)} size={60} />
      <Chip x={960} y={552} start={S(1, 0.15)} color={GRN} soft size={48}>area: square units</Chip>
      <Chip x={960} y={642} start={S(1, 0.35)} color={VIO} soft size={48}>perimeter: units</Chip>
      <Chip x={960} y={732} start={S(1, 0.6)} color={C.ink} size={48}>compare the numbers</Chip>
      <Label x={100} y={150} start={0} size={52}>How many right triangles?</Label>
      <ChoiceRow x={100} y={235} show={() => -99} />
      <Fig><BaseTri /><Letters from={S(2, 0)} lit={[[S(2, 0.1), S(2, 0.33)], [S(2, 0.4), S(2, 0.65)], [S(2, 0.72), S(2, 1)]]} /></Fig>
    </>
  );
};

// ---------- try 1 / variant card (same layout) ----------
const SmallFig: React.FC = () => (
  <Fig tx={60} ty={330} s={0.6}><BaseTri /><Letters s={0.6} bY={830} /></Fig>
);
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1180} h={390} cy={280} t={-99} chT={() => -99} />
    <SmallFig />
    <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Sol1Radius: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const grow = ease(f, S(0, 0.4), 24);
  const l1 = ease(f, S(1, 0.2), 14);
  const rad = f >= wf(scene, 4, 'r is six') ? '6' : 'r';
  const hl = (a: P2, b: P2, w: [number, number]) => <g opacity={gl(f, w)}>{ln(a, b, GRN, 14)}</g>;
  return (
    <>
      <Fig>
        {f >= S(1, 0.2) && <polygon points={mp(II, O0, UU)} fill={GRN} opacity={0.22 * l1} />}
        {f >= S(1, 0.4) && <polygon points={mp(II, O0, RR)} fill={AMB} opacity={0.22 * ease(f, S(1, 0.4), 14)} />}
        {f >= S(1, 0.6) && <polygon points={mp(II, UU, RR)} fill={VIO} opacity={0.18 * ease(f, S(1, 0.6), 14)} />}
        <BaseTri fill="rgba(0,0,0,0)" />
        <Circ grow={grow} />
        <g opacity={ease(f, S(1, 0.2), 12)}>{ln(II, O0, C.ink, 3)}{ln(II, UU, C.ink, 3)}{ln(II, RR, C.ink, 3)}</g>
        <g opacity={ease(f, S(0, 0.8), 12)}>{ln(II, [6, 0], VIO, 5, { strokeDasharray: '10 8' })}</g>
        <TouchMarks from={S(2, 0.05)} />
        {hl(O0, UU, [S(2, 0.35), S(2, 0.58)])}
        {hl(O0, RR, [S(2, 0.58), S(2, 0.8)])}
        {hl(UU, RR, [S(2, 0.8), S(3, 0)])}
        <Letters from={0} lit={[[S(2, 0.35), S(2, 0.58)], [S(2, 0.58), S(2, 0.8)], [S(2, 0.8), S(3, 0)]]} />
        <TXT x={X(6) + 26} y={Y(3) + 10} t={rad} color={VIO} size={rad === '6' ? 64 : 56} italic={rad === 'r'} opacity={ease(f, S(0, 0.8), 10)} anchor="start" />
      </Fig>
      <Eq x={960} y={130} tex={T`\text{area}=\dfrac12 a r+\dfrac12 b r+\dfrac12 c r`} start={S(3, 0.1)} size={56} />
      <Eq x={960} y={290} tex={T`\text{area}=\dfrac12\,r\,(a+b+c)`} start={S(3, 0.55)} size={58} />
      <Label x={1330} y={398} start={S(3, 0.75)} size={48} color={VIO}>perimeter</Label>
      <Eq x={960} y={480} tex={T`\text{area}=3\,(a+b+c)`} start={S(4, 0.1)} size={58} />
      <Eq x={960} y={600} tex={T`\color{#7b61ff}\dfrac12 r\color{#333}=\color{#0cc281}3`} start={S(4, 0.35)} size={60} />
      <Eq x={960} y={750} tex={T`r=6`} start={wf(scene, 4, 'r is six')} size={74} color={OK} />
    </>
  );
};

const Sol1Pieces: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const glow = (a: P2, b: P2, color: string, st: number) => <g opacity={ease(f, st, 10)}>{ln(a, b, color, 14)}</g>;
  return (
    <>
      <Fig tx={30}>
        <polygon points={mp(O0, [6, 0], II, [0, 6])} fill={VIO} opacity={0.2 * ease(f, S(0, 0.3), 14)} />
        <BaseTri fill="rgba(12,194,129,0.08)" />
        <Circ />
        <TouchMarks from={-99} />
        {glow([0, 6], UU, GRN, S(2, 0.1))}
        {glow(UU, TT, GRN, S(2, 0.2))}
        <g opacity={ease(f, S(2, 0.25), 10)}>{ln(UU, II, GRN, 4, { strokeDasharray: '10 8' })}</g>
        {glow([6, 0], RR, AMB, S(2, 0.6))}
        {glow(RR, TT, AMB, S(2, 0.7))}
        <g opacity={ease(f, S(2, 0.75), 10)}>{ln(RR, II, AMB, 4, { strokeDasharray: '10 8' })}</g>
        {/* leg labels */}
        <g opacity={ease(f, S(0, 0.5), 10)}>
          <TXT x={X(0) - 22} y={Y(3) + 16} t="6" color={VIO} anchor="end" size={48} />
          <TXT x={X(3)} y={OY + 66} t="6" color={VIO} />
        </g>
        <g opacity={ease(f, S(1, 0.25), 10)}>
          {ln([0, 0], [0, 6], VIO, 8, { transform: 'translate(-12,0)' })}
          {ln([0, 6], UU, GRN, 8, { transform: 'translate(-12,0)' })}
          {ln([0, 0], [6, 0], VIO, 8, { transform: 'translate(0,12)' })}
          {ln([6, 0], RR, AMB, 8, { transform: 'translate(0,12)' })}
          <TXT x={X(0) - 22} y={Y(11) + 16} t="a − 6" color={GRN} anchor="end" size={48} />
          <TXT x={X(18)} y={OY + 66} t="b − 6" color={AMB} size={48} />
        </g>
        <g opacity={ease(f, S(3, 0.2), 10)}>
          <TXT x={282} y={366} t="a − 6" color={GRN} anchor="start" size={48} />
          <TXT x={640} y={560} t="b − 6" color={AMB} anchor="start" size={48} />
        </g>
      </Fig>
      <Chip x={1400} y={130} start={4} color={VIO} size={50}>r = 6</Chip>
      <Eq x={960} y={300} tex={T`c=(a-6)+(b-6)`} start={S(3, 0.3)} size={58} />
      <Eq x={1000} y={410} tex={T`=a+b-12`} start={S(3, 0.65)} size={62} />
    </>
  );
};

const Sol1Equation: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const r = (n: number) => 125 + n * 98;
  const cx = S(1, 0.5), glowT = S(3, 0.5);
  const X0 = 100;
  return (
    <>
      <Fig tx={1325} ty={400} s={0.5} opacity={0.35}><BaseTri /><Circ /></Fig>
      <Eq x={X0} y={r(0)} tex={T`a^2+b^2=(a+b-12)^2`} start={S(0, 0.3)} size={56} />
      <Eq x={X0} y={r(1)} tex={T`a^2+b^2=a^2+b^2+144+2ab-24a-24b`} start={S(1, 0.1)} end={cx} size={56} />
      <Eq x={X0} y={r(1)} tex={T`\cancel{a^2}+\cancel{b^2}=\cancel{a^2}+\cancel{b^2}+144+2ab-24a-24b`} start={cx} size={56} />
      <Eq x={X0} y={r(2)} tex={T`0=2ab-24a-24b+144`} start={S(1, 0.8)} size={56} />
      <Eq x={X0} y={r(3)} tex={T`ab-12a-12b+72=0`} start={S(2, 0.5)} end={glowT} size={56} />
      <Eq x={X0} y={r(3)} tex={T`\color{#0cc281}ab-12a-12b\color{#ef4343}+72\color{#333}=0`} start={glowT} size={56} />
      <Label x={880} y={r(3) + 10} start={S(2, 0.6)} size={48} color={VIO}>÷ 2</Label>
      <Eq x={X0} y={r(4)} tex={T`(a-12)(b-12)=ab-12a-12b+144`} start={S(3, 0.1)} end={glowT} size={56} />
      <Eq x={X0} y={r(4)} tex={T`(a-12)(b-12)=\color{#0cc281}ab-12a-12b\color{#ef4343}+144`} start={glowT} size={56} />
      <Eq x={X0} y={r(5)} tex={T`=0+72`} start={S(4, 0.15)} size={56} />
      <Box x={X0 - 30} y={r(6) - 12} w={760} h={110} start={wf(scene, 4, 'product')} color={OK} />
      <Eq x={X0} y={r(6)} tex={T`(a-12)(b-12)=72`} start={wf(scene, 4, 'product', 8)} size={62} />
    </>
  );
};

const PAIR_ROWS: [string, string, string][] = [
  [T`1\times 72`, T`(13,\,84,\,85)`, ''],
  [T`2\times 36`, T`(14,\,48,\,50)`, ''],
  [T`3\times 24`, T`(15,\,36,\,39)`, ''],
  [T`4\times 18`, T`(16,\,30,\,34)`, ''],
  [T`6\times 12`, T`(18,\,24,\,30)`, ''],
  [T`8\times 9`, T`(20,\,21,\,29)`, ''],
];
const Sol1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const ry = (i: number) => 215 + i * 86;
  const pairT = [S(1, 0.17), S(1, 0.47), S(1, 0.75), S(2, 0.17), S(2, 0.51), S(2, 0.86)];
  const tripT = [wf(scene, 5, 'eighty five', -4), S(7, 0.12), S(7, 0.3), S(7, 0.48), S(7, 0.66), S(7, 0.84)];
  const figEnd = S(1, 0);
  return (
    <>
      <Win from={0} to={figEnd}>
        <Fig>
          <BaseTri /><Circ />
          <g opacity={ease(f, S(0, 0.15), 12)}>{ln([0, 6], [12, 6], VIO, 6, { strokeDasharray: '14 10' })}</g>
          <TXT x={X(6)} y={Y(6) - 16} t="12" color={VIO} size={58} opacity={ease(f, S(0, 0.2), 12)} />
          <g opacity={gl(f, [S(0, 0.4), S(0, 0.7)])}>{ln(O0, UU, GRN, 14)}</g>
          <g opacity={gl(f, [S(0, 0.6), S(0, 0.9)])}>{ln(O0, RR, GRN, 14)}</g>
        </Fig>
        <Eq x={960} y={210} tex={T`a>12,\quad b>12`} start={S(0, 0.45)} size={62} />
        <Eq x={960} y={350} tex={T`a-12>0,\quad b-12>0`} start={S(0, 0.75)} size={62} />
      </Win>
      <Win from={figEnd - 2}>
        {PAIR_ROWS.map(([p, t3], i) => {
          const row8 = S(8, 0.04 + 0.1 * i);
          return (
            <div key={i}>
              <Box x={90} y={ry(i) + 1} w={850} h={82} start={row8} end={row8 + 24} color={OK} />
              <Eq x={120} y={ry(i)} tex={p} start={pairT[i]} size={58} />
              {i === 0 && <Eq x={560} y={ry(0)} tex={T`(13,\,84,\,\color{#7b61ff}?\color{#333})`} start={S(4, 0.6)} end={tripT[0]} size={58} />}
              <Eq x={560} y={ry(i)} tex={t3} start={tripT[i]} size={58} />
            </div>
          );
        })}
        <Label x={120} y={135} start={S(1, 0.05)} size={48} color={MUT}>(a − 12)(b − 12)</Label>
        <Label x={560} y={135} start={S(4, 0.1)} end={S(7, 0)} size={48} color={VIO}>+ 12 each</Label>
        <Label x={560} y={135} start={S(7, 0)} size={48} color={VIO}>c = a + b − 12</Label>
        <Label x={120} y={745} start={S(3, 0.1)} size={52} color={RED}>5 ✗   7 ✗</Label>
        <Label x={560} y={745} start={S(3, 0.6)} size={52} color={MUT}>9 × 8 = same pair</Label>
        <Eq x={960} y={170} tex={T`13+84-12=85`} start={wf(scene, 5, 'eighty five', -12)} size={56} />
        <Eq x={960} y={290} tex={T`13+84+85=182`} start={wf(scene, 5, 'one hundred', -10)} size={56} />
        <Eq x={960} y={420} tex={T`\dfrac12\times 13\times 84=546`} start={S(6, 0.1)} size={56} />
        <Eq x={960} y={560} tex={T`546=3\times 182`} start={S(6, 0.5)} size={60} color={OK} />
        <Mk x={1480} y={556} start={S(6, 0.7)} ok />
        <Badge x={1500} y={740} value="C 6" start={wf(scene, 8, 'answer is c')} r={95} />
        <Chime start={S(8, 1)} />
      </Win>
    </>
  );
};

// ---------- solution 2 ----------
const rotAbout = (p: P2, c: P2, deg: number): P2 => {
  const a = (deg * Math.PI) / 180, dx = p[0] - c[0], dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};
/** polygon (maths coords) reflected across the perpendicular bisector of A-B, p = 0..1 (flip like a card) */
const FlipPoly: React.FC<{ poly: P2[]; a: P2; b: P2; p: number; fill: string; stroke?: string }> = ({ poly, a, b, p, fill, stroke = C.ink }) => {
  const m = px([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
  const [ax, ay] = px(a), [bx, by] = px(b);
  const ang = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI + 90; // direction of the bisector line, px
  return (
    <g transform={`translate(${m[0]},${m[1]}) rotate(${ang}) scale(1,${1 - 2 * p}) rotate(${-ang}) translate(${-m[0]},${-m[1]})`}>
      <polygon points={mp(...poly)} fill={fill} stroke={stroke} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};
const Sol2Picture: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const rot = 180 * ease(f, S(1, 0.2), 40);
  const C0 = [15, 8] as P2;
  const copy = [O0, UU, RR].map((q) => rotAbout(q, C0, rot));
  const cOp = f < S(3, 0.1) ? 1 : 1 - 0.7 * ease(f, S(3, 0.1), 14);
  const pOp = ease(f, S(3, 0.3), 14);
  const fl1 = ease(f, S(4, 0.25), 28), fl2 = ease(f, S(4, 0.5), 28);
  const circO = f < S(3, 0.1) ? 1 : 1 - 0.8 * ease(f, S(3, 0.1), 14);
  const lastLoc = f >= S(4, 0.25);
  return (
    <>
      <Fig>
        {f >= S(1, 0.15) && <polygon points={mp(...copy as P2[])} fill="rgba(245,165,10,0.12)" stroke={AMB} strokeWidth={4} strokeDasharray="10 8" strokeLinejoin="round" opacity={cOp} />}
        <g opacity={1 - fl1}><BaseTri /></g>
        {f >= S(1, 0.9) && <polygon points={mp(O0, RR, [30, 16], UU)} fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="4 8" opacity={ease(f, S(1, 0.9), 12)} />}
        <polygon points={mp(O0, [6, 0], II, [0, 6])} fill={VIO} opacity={0.2 * ease(f, S(0, 0.4), 12)} />
        <Circ opacity={circO} />
        <g opacity={ease(f, S(0, 0.6), 12)}>{ln(II, [6, 0], VIO, 5, { strokeDasharray: '10 8' })}</g>
        <TXT x={X(6) + 26} y={Y(3) + 10} t="6" color={VIO} size={60} anchor="start" opacity={ease(f, S(0, 0.6), 10) * (1 - ease(f, S(3, 0.1), 10))} />
        {/* cut lines and the leftover piece */}
        <polygon points={mp(II, [30, 6], [30, 16], [6, 16])} fill="rgba(60,131,246,0.14)" opacity={ease(f, S(2, 0.3), 14) * (lastLoc ? 0.6 : 1)} />
        <g opacity={ease(f, S(2, 0.1), 14)}>
          {ln([0, 6], [30, 6], C.ink, 4, { strokeDasharray: '12 8' })}
          {ln([6, 0], [6, 16], C.ink, 4, { strokeDasharray: '12 8' })}
        </g>
        <TXT x={X(30) + 24} y={Y(11) + 18} t="x" color={C.blue} italic anchor="start" opacity={ease(f, S(2, 0.5), 12)} />
        <TXT x={X(18)} y={Y(16) - 20} t="y" color={C.blue} italic opacity={ease(f, S(2, 0.6), 12)} />
        {/* the two pairs of thin triangles */}
        {f >= S(3, 0.3) && (
          <g opacity={pOp}>
            {f < S(4, 0.25) && <polygon points={mp([6, 0], RR, II)} fill={AMB} fillOpacity={0.5} stroke="#fff" strokeWidth={3} />}
            {f < S(4, 0.25) && <polygon points={mp([0, 6], UU, II)} fill={GRN} fillOpacity={0.5} stroke="#fff" strokeWidth={3} />}
            {f >= S(4, 0.25) && <polygon points={mp([6, 0], RR, II)} fill={AMB} fillOpacity={0.5} stroke="#fff" strokeWidth={3} />}
            {f >= S(4, 0.25) && <polygon points={mp([0, 6], UU, II)} fill={GRN} fillOpacity={0.5} stroke="#fff" strokeWidth={3} />}
            <FlipPoly poly={[II, RR, TT]} a={II} b={RR} p={fl1} fill="rgba(245,165,10,0.7)" stroke="#fff" />
            <FlipPoly poly={[II, UU, TT]} a={II} b={UU} p={fl2} fill="rgba(12,194,129,0.7)" stroke="#fff" />
          </g>
        )}
        <TXT x={108} y={570} t="a" italic opacity={ease(f, S(1, 0.7), 10)} />
        <TXT x={X(15)} y={800} t="b" italic opacity={ease(f, S(1, 0.7), 10)} />
      </Fig>
      <Chip x={1400} y={130} start={4} color={VIO} size={50}>r = 6</Chip>
      <Eq x={960} y={330} tex={T`x=a-6`} start={S(2, 0.55)} size={62} color={C.blue} />
      <Eq x={960} y={450} tex={T`y=b-6`} start={S(2, 0.7)} size={62} color={C.blue} />
    </>
  );
};

const Sol2Equation: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const r = (n: number) => 125 + n * 87;
  const pulse = (w: [number, number]) => 0.5 + 0.5 * gl(f, w);
  const cardsAt = S(3, 0);
  return (
    <>
      <Win from={0} to={cardsAt}>
        <Fig>
          <polygon points={mp(O0, [30, 0], [30, 6], [6, 6], [6, 16], UU)} fill="rgba(12,194,129,0.22)" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" opacity={pulse([S(0, 0.2), S(0, 0.55)])} />
          <polygon points={mp(II, [30, 6], [30, 16], [6, 16])} fill="rgba(60,131,246,0.2)" stroke={C.blue} strokeWidth={4} opacity={0.6 + 0.4 * gl(f, [S(0, 0.5), S(0, 0.9)])} />
          <polygon points={mp(O0, RR, [30, 16], UU)} fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="4 8" />
          <TXT x={X(18)} y={Y(3) + 16} t="6y" color={C.ink} opacity={ease(f, S(1, 0.4), 10)} />
          <TXT x={X(3)} y={Y(11) + 16} t="6x" color={C.ink} opacity={ease(f, S(1, 0.25), 10)} />
          <TXT x={X(3)} y={Y(3) + 16} t="36" color={VIO} opacity={ease(f, S(1, 0.1), 10)} />
          <TXT x={X(18)} y={Y(11) + 16} t="half" color={C.blue} size={60} opacity={ease(f, S(0, 0.45), 12)} />
          <TXT x={X(30) + 24} y={Y(11) + 18} t="x" color={C.blue} italic anchor="start" />
          <TXT x={X(18)} y={Y(16) - 20} t="y" color={C.blue} italic />
          <TXT x={X(30) + 24} y={Y(3) + 18} t="6" color={VIO} anchor="start" />
          <TXT x={X(3)} y={OY + 56} t="6" color={VIO} />
        </Fig>
        <Label x={X(3)} y={Y(8) - 28} center start={S(0, 0.2)} end={S(1, 0.1)} size={52} color={C.ink}>half</Label>
        <Eq x={960} y={r(0)} tex={T`xy=\text{area of our triangle}`} start={S(0, 0.6)} size={56} />
        <Eq x={960} y={r(1)} tex={T`xy=6x+6y+36`} start={S(1, 0.55)} size={58} />
        <Eq x={960} y={r(2)} tex={T`xy-6x-6y=36`} start={S(2, 0.1)} size={58} />
        <Eq x={960} y={r(3)} tex={T`(x-6)(y-6)`} start={S(2, 0.2)} size={58} />
        <Eq x={1000} y={r(4)} tex={T`=xy-6x-6y+36`} start={S(2, 0.3)} size={58} />
        <Eq x={1000} y={r(5)} tex={T`=36+36=72`} start={wf(scene, 2, 'seventy two', -10)} size={58} />
        <Eq x={960} y={r(6)} tex={T`x-6=a-12,\ \ y-6=b-12`} start={wf(scene, 2, 'our equation', -8)} size={56} />
        <Eq x={960} y={r(7)} tex={T`(a-12)(b-12)=72`} start={wf(scene, 2, 'equation')} size={60} color={OK} />
        <Mk x={1660} y={r(7) - 4} start={wf(scene, 2, 'again')} ok />
      </Win>
      <Win from={cardsAt - 2}>
        <Box x={200} y={330} w={720} h={260} start={S(3, 0.1)} color={VIO}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 56, fontWeight: 900, lineHeight: 1.25, padding: 20 }}>
            <span style={{ color: VIO }}>Pythagoras</span><span>quick algebra</span>
          </div>
        </Box>
        <Box x={1000} y={330} w={720} h={260} start={S(3, 0.3)} color={GRN}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 56, fontWeight: 900, lineHeight: 1.25, padding: 20 }}>
            <span style={{ color: GRN }}>Rectangle</span><span>no squaring</span>
          </div>
        </Box>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to?: number; title: string; children: React.ReactNode }> = ({ from, to = INF, title, children }) => (
  <Win from={from} to={to}>
    <Box x={200} y={130} w={1520} h={680} start={from} color={RED}>
      <div style={{ position: 'absolute', left: 40, top: 20, fontSize: 60, fontWeight: 900, color: RED }}>{title}</div>
    </Box>
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const pairs = [T`1\times 72`, T`2\times 36`, T`3\times 24`, T`4\times 18`, T`6\times 12`, T`8\times 9`];
  return (
    <>
      <TrapCard from={0} to={S(1, 0)} title="Choice A: 3">
        <Eq x={260} y={330} tex={T`1\times 72,\quad 2\times 36,\quad 3\times 24`} start={S(0, 0.45)} size={58} />
        <Label x={1350} y={336} start={S(0, 0.7)} size={64} color={RED} weight={900}>stop?</Label>
        <Eq x={260} y={480} tex={T`4\times 18,\quad 6\times 12,\quad 8\times 9`} start={S(0, 0.85)} size={58} color={MUT} />
      </TrapCard>
      <TrapCard from={S(1, 0)} to={S(2, 0)} title="Choice B: 5">
        {pairs.map((p, i) => (
          <Eq key={i} x={260 + (i % 3) * 470} y={280 + Math.floor(i / 3) * 120} tex={p} start={S(1, 0.4 + 0.05 * i)} size={58} color={i === 5 ? RED : C.ink} />
        ))}
        <Win from={wf(scene, 1, 'eight times')}><div style={{ position: 'absolute', left: 1170, top: 385, width: 230, height: 100, boxSizing: 'border-box', border: `6px dashed ${RED}`, borderRadius: 22 }} /></Win>
        <Eq x={260} y={560} tex={T`6-1=5`} start={wf(scene, 1, 'eight times', 20)} size={80} color={RED} />
      </TrapCard>
      <TrapCard from={S(2, 0)} to={S(3, 0)} title="Choice D: 8">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => {
          const bad = n === 5 || n === 7;
          const t = wf(scene, 2, 'eight', 6 + i * 3);
          return (
            <div key={n}>
              <Label x={300 + i * 150} y={290} center start={t} end={bad ? wf(scene, 2, n === 5 ? 'five' : 'seven', 16) : INF} size={72} color={C.ink} weight={900}>{n}</Label>
              {bad && <Label x={300 + i * 150} y={290} center start={wf(scene, 2, n === 5 ? 'five' : 'seven', 4)} size={72} color={RED} weight={900}>{n}</Label>}
              {bad && <Win from={wf(scene, 2, "don't")}><div style={{ position: 'absolute', left: 300 + i * 150 - 36, top: 326, width: 72, height: 8, background: RED, borderRadius: 4, transform: 'rotate(-20deg)' }} /></Win>}
            </div>
          );
        })}
        <Eq x={260} y={410} tex={T`6+2=8`} start={wf(scene, 2, 'seven', 28)} size={80} color={RED} />
        <Eq x={260} y={570} tex={T`72\div 5\to\text{remainder }2`} start={wf(scene, 2, "don't")} size={56} />
        <Eq x={260} y={670} tex={T`72\div 7\to\text{remainder }2`} start={wf(scene, 2, 'divide')} size={56} />
      </TrapCard>
      <TrapCard from={S(3, 0)} title="Choice E: 12">
        <Eq x={260} y={270} tex={T`1\times 72\ \to\ \text{legs }13,\ 84`} start={wf(scene, 3, 'counts')} size={56} />
        <Eq x={260} y={375} tex={T`72\times 1\ \to\ \text{legs }84,\ 13`} start={wf(scene, 3, 'both')} size={56} />
        <FlipTri x={1300} base={460} w={260} h={44} start={wf(scene, 3, 'swapping')} gap={0} dur={26} />
        <Label x={1300} y={500} start={wf(scene, 3, 'same')} size={48} color={OK} weight={900}>same triangle</Label>
        <Eq x={260} y={560} tex={T`6\times 2=12`} start={wf(scene, 3, 'both', 14)} size={80} color={RED} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VariantCard: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 1100, height: 330, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 12) }} />
      <div style={{ position: 'absolute', left: 100, top: 158, width: 1020, fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start + 4, 12) }}>
        <span style={{ color: VIO, fontWeight: 900 }}>area = 4 × perimeter.</span> How many right triangles with whole-number sides? <span style={{ color: MUT }}>(Congruent triangles count once.)</span>
      </div>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={at(scene, 0, 0.1)} />
    <SmallFig />
    <Label x={1560} y={300} center start={at(scene, 0, 0.3)} size={90} color={VIO} weight={900}>Your turn!</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={-99} />
    <SmallFig />
    <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
  </>
);
const VariantSol: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const r = (n: number) => [100, 235, 310, 385, 455][n];
  const prs = [T`1\times 128`, T`2\times 64`, T`4\times 32`, T`8\times 16`];
  const prT = [wf(scene, 2, 'one times'), wf(scene, 2, 'two times', -10), wf(scene, 3, 'four times'), wf(scene, 3, 'eight times')];
  const trs = [T`(17,\,144,\,145)`, T`(18,\,80,\,82)`, T`(20,\,48,\,52)`, T`(24,\,32,\,40)`];
  const trT = [wf(scene, 4, 'seventeen'), wf(scene, 4, 'eighteen'), wf(scene, 5, 'twenty'), wf(scene, 5, 'twenty four')];
  return (
    <>
      <Fig opacity={0.3}><BaseTri /></Fig>
      <Eq x={960} y={r(0)} tex={T`\dfrac12 r=4`} start={S(0, 0.15)} size={58} />
      <Eq x={1300} y={r(0) + 24} tex={T`r=8`} start={S(0, 0.4)} size={62} color={VIO} />
      <Eq x={960} y={r(1)} tex={T`c=a+b-16`} start={S(0, 0.7)} size={58} />
      <Eq x={960} y={r(2)} tex={T`ab-16a-16b+128=0`} start={S(1, 0.1)} size={56} />
      <Eq x={960} y={r(3)} tex={T`(a-16)(b-16)=256-128`} start={S(1, 0.4)} size={56} />
      <Eq x={1000} y={r(4)} tex={T`=128`} start={S(1, 0.75)} size={58} />
      {prs.map((p, i) => (
        <div key={i}>
          <Eq x={960} y={540 + i * 76} tex={p} start={prT[i]} size={56} />
          <Eq x={1300} y={540 + i * 76} tex={trs[i]} start={trT[i]} size={56} />
        </div>
      ))}
      <Badge x={1798} y={640} value="4" start={wf(scene, 6, 'four triangles')} r={80} />
      <Chime start={S(6, 1)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig><BaseTri /><Circ /></Fig>
      <Box x={940} y={130} w={900} h={200} start={S(0, 0.2)} color={OK} />
      <Eq x={980} y={160} tex={T`\text{area}=\dfrac12\times r\times\text{perimeter}`} start={S(0, 0.3)} size={58} />
      <Eq x={960} y={420} tex={T`(\ \ldots\ )\times(\ \ldots\ )=\text{number}`} start={S(1, 0.2)} size={58} />
      <Label x={960} y={540} start={S(1, 0.5)} size={56} color={GRN} weight={900}>list every pair</Label>
      <SignOff start={S(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-radius': Sol1Radius,
  'sol1-pieces': Sol1Pieces,
  'sol1-equation': Sol1Equation,
  'sol1-list': Sol1List,
  'sol2-picture': Sol2Picture,
  'sol2-equation': Sol2Equation,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-ans': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 30 by 16 right triangle, thick purple rim. No circle, numbers, choices or answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Got the', <span key="u" style={{ color: RED }}>Whole List?</span>]}>
    <svg width={680} height={520} viewBox="0 0 680 520" style={{ display: 'block' }}>
      <polygon points="40,450 40,130 640,450" fill="rgba(12,194,129,0.28)" stroke={VIO} strokeWidth={26} strokeLinejoin="round" />
      <polyline points="40,410 80,410 80,450" fill="none" stroke={C.ink} strokeWidth={8} transform="translate(8,-8)" />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void NUNITO;
