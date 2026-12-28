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

export const SLUG = '2026-12-28-right-triangles-three-rims';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when the phrase is not spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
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
/** a side name in the maths font (Nunito's italic x reads as a × mark) */
const Side: React.FC<{ x: number; y: number; t: string; opacity?: number }> = ({ x, y, t, opacity = 1 }) => (
  <text x={x} y={y} fontSize={66} fill={C.blue} textAnchor="middle" style={{ fontFamily: 'KaTeX_Math', fontStyle: 'italic' }} opacity={opacity}>{t}</text>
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
const CH_VALS = ['3', '6', '7', '9', '12'];
const ChoiceRow: React.FC<{ x: number; y: number; show: (i: number) => number; lit?: number; red?: number; ok?: number }> = ({ x, y, show, lit = -1, red = -1, ok = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CH_VALS.map((c, i) => {
        const on = i === lit, bad = i === red, good = i === ok;
        return (
          <div key={i} style={{ ...fadeUp(f, show(i), 10), background: bad ? RED : good ? OK : on ? VIO : C.card, color: bad || good || on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 22px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: bad || good || on ? '#fff' : MUT, fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};


const QCard: React.FC<{ x: number; y: number; w: number; t: number; h?: number; cy?: number; mk?: [number, number, number]; showChoices?: boolean; chT?: (i: number) => number; lit?: number }> = ({ x, y, w, t, h = 440, cy = 340, mk = [INF, INF, INF], showChoices = true, chT = () => -99, lit = -1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, t, 12) }} />
      <div style={{ position: 'absolute', left: x + 40, top: y + 28, width: w - 80, fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, t + 4, 12) }}>
        How many right triangles with <Mark on={mk[0]}>whole-number side lengths</Mark> have an area equal to <Mark on={mk[1]}>3 times their perimeter</Mark>? <Mark on={mk[2]}>Triangles with the same three side lengths count as one.</Mark>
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
  const wArea = wf(scene, 0, 'area'), wPer = wf(scene, 0, 'perimeter');
  const fillO = 0.28 * ease(f, wArea, 14);
  const tr = ease(f, wPer, 30);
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
      <Label x={1250} y={150} center start={S(0, 0.6)} size={64} color={C.ink} weight={900}>Which is bigger?</Label>
      <Box x={640} y={300} w={560} h={330} start={4} color={GRN}>
        <div style={{ position: 'absolute', left: 36, top: 18, fontSize: 56, fontWeight: 900, color: GRN }}>Area</div>
      </Box>
      <Box x={1300} y={300} w={560} h={330} start={4} color={VIO}>
        <div style={{ position: 'absolute', left: 36, top: 18, fontSize: 56, fontWeight: 900, color: VIO }}>Perimeter</div>
      </Box>
      <Label x={920} y={430} center start={wArea} end={wf(scene, 1, 'both')} size={120} color={GRN} weight={900}>?</Label>
      <Label x={1580} y={430} center start={wPer} end={wf(scene, 1, 'twenty')} size={120} color={VIO} weight={900}>?</Label>
      <Eq x={920} y={440} center tex={T`\dfrac12\times 6\times 8=24`} start={wf(scene, 1, 'both')} size={60} />
      <Eq x={1580} y={460} center tex={T`6+8+10=24`} start={wf(scene, 1, 'twenty')} size={60} />
      <Label x={1250} y={410} center start={wf(scene, 1, 'twenty', 0, 12)} size={110} color={OK} weight={900}>=</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const chT = (i: number) => 6 + 4 * i; // the whole card is up at once; the chips light as read
  const lt = [wf(scene, 2, 'three'), wf(scene, 2, 'six'), wf(scene, 2, 'seven'), wf(scene, 2, 'nine'), wf(scene, 2, 'twelve')];
  const f = useCurrentFrame();
  const lit = [0, 1, 2, 3, 4].filter((i) => f >= lt[i] - 3 && f < (i < 4 ? lt[i + 1] - 3 : S(2, 1)))[0] ?? -1;
  const wc = wf(scene, 1, 'count as one');
  return (
    <>
      <QCard x={940} y={130} w={940} h={520} cy={410} t={0} mk={[wf(scene, 0, 'whole-number'), wf(scene, 0, 'three times'), wf(scene, 1, 'triangles')]} chT={chT} lit={lit} />
      <Fig><BaseTri /><Letters from={4} /></Fig>
      <FlipTri x={1100} base={830} w={170} h={100} start={wc} />
      <Label x={1330} y={770} start={wf(scene, 1, 'as one', 1)} size={52} color={OK} weight={900}>counts once</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [la, lb] = [wf(scene, 2, 'legs a'), wf(scene, 2, 'and b')];
  const lc = wf(scene, 2, 'side is c', 2);
  return (
    <>
      <Ov>
        <g>
          <polygon points="1010,330 1010,150 1250,330" fill="rgba(12,194,129,0.12)" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" opacity={ease(f, 2, 12)} />
        </g>
        <TXT x={965} y={256} t="6" size={48} opacity={ease(f, wf(scene, 0, 'six'), 12)} />
        <TXT x={1130} y={380} t="8" size={48} opacity={ease(f, wf(scene, 0, 'eight'), 12)} />
        <TXT x={1160} y={224} t="10" size={48} opacity={ease(f, wf(scene, 0, 'ten'), 12)} />
      </Ov>
      <Eq x={1320} y={170} tex={T`24=1\times 24`} start={wf(scene, 0, 'just one', 1)} size={60} />
      <Label x={1330} y={250} start={wf(scene, 0, 'area')} size={48} color={GRN}>area</Label>
      <Label x={1560} y={250} start={wf(scene, 0, 'perimeter')} size={48} color={VIO}>perimeter</Label>
      <Box x={960} y={415} w={900} h={130} start={wf(scene, 0, 'need three')} color={OK} />
      <Eq x={1010} y={440} tex={T`\text{area}=3\times\text{perimeter}`} start={wf(scene, 0, 'need three', 1)} size={60} />
      <Chip x={960} y={562} start={wf(scene, 1, 'square units')} color={GRN} soft size={48}>area: square units</Chip>
      <Chip x={960} y={656} start={wf(scene, 1, 'plain units')} color={VIO} soft size={48}>perimeter: units</Chip>
      <Chip x={960} y={752} start={wf(scene, 1, 'compare only')} color={C.ink} size={48}>compare the numbers</Chip>
      <Fig><BaseTri /><Letters lit={[[la - 4, lb - 8], [lb - 4, lb + 26], [lc - 8, lc + 34]]} /></Fig>
    </>
  );
};

// ---------- try 1 / variant card (same layout) ----------
const SmallFig: React.FC = () => (
  <Fig tx={60} ty={345} s={0.6}><BaseTri /><Letters s={0.6} bY={815} /></Fig>
);
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1160} h={400} cy={300} t={-99} chT={() => -99} />
    <SmallFig />
    <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Sol1Radius: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const grow = ease(f, wf(scene, 0, 'circle'), 24);
  const wCut = wf(scene, 1, 'cuts');
  const wSix = wf(scene, 4, 'r is six', 2);
  const wR = wf(scene, 0, 'radius');
  const l1 = ease(f, wf(scene, 1, 'join'), 14);
  const rad = f >= wSix ? '6' : 'r';
  const hl = (a: P2, b: P2, w: [number, number]) => <g opacity={gl(f, w)}>{ln(a, b, GRN, 14)}</g>;
  return (
    <>
      <Fig>
        {f >= wCut && <polygon points={mp(II, O0, UU)} fill={GRN} opacity={0.22 * ease(f, wCut, 14)} />}
        {f >= wf(scene, 1, 'into') && <polygon points={mp(II, O0, RR)} fill={AMB} opacity={0.22 * ease(f, wf(scene, 1, 'into'), 14)} />}
        {f >= wf(scene, 1, 'smaller') && <polygon points={mp(II, UU, RR)} fill={VIO} opacity={0.18 * ease(f, wf(scene, 1, 'smaller'), 14)} />}
        <BaseTri fill="rgba(0,0,0,0)" />
        <Circ grow={grow} />
        <g opacity={l1}>{ln(II, O0, C.ink, 3)}{ln(II, UU, C.ink, 3)}{ln(II, RR, C.ink, 3)}</g>
        <g opacity={ease(f, wR, 12)}>{ln(II, [6, 0], VIO, 5, { strokeDasharray: '10 8' })}</g>
        <TouchMarks from={wf(scene, 2, 'height')} />
        {hl(O0, UU, [S(2, 0.35), S(2, 0.58)])}
        {hl(O0, RR, [S(2, 0.58), S(2, 0.8)])}
        {hl(UU, RR, [S(2, 0.8), S(3, 0)])}
        <Letters from={0} lit={[[S(2, 0.35), S(2, 0.58)], [S(2, 0.58), S(2, 0.8)], [S(2, 0.8), S(3, 0)]]} />
        <TXT x={X(6) + 26} y={Y(3) + 10} t={rad} color={VIO} size={rad === '6' ? 64 : 56} italic={rad === 'r'} opacity={ease(f, wR, 10)} anchor="start" />
      </Fig>
      <Eq x={960} y={130} tex={T`\text{area}=\dfrac12 a r+\dfrac12 b r+\dfrac12 c r`} start={wf(scene, 3, 'areas')} size={54} />
      <Eq x={960} y={290} tex={T`\text{area}=\dfrac12\,r\,(a+b+c)`} start={wf(scene, 3, 'one over two')} size={58} />
      <Label x={1340} y={400} start={wf(scene, 3, 'whole perimeter', 1)} size={48} color={VIO}>perimeter</Label>
      <Eq x={960} y={480} tex={T`\text{area}=3\,(a+b+c)`} start={wf(scene, 4, 'three times')} size={58} />
      <Eq x={960} y={600} tex={T`\color{#7b61ff}\dfrac12 r\color{#333}=\color{#0cc281}3`} start={wf(scene, 4, 'half of')} size={60} />
      <Eq x={960} y={750} tex={T`r=6`} start={wSix} size={74} color={OK} />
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
        <polygon points={mp(O0, [6, 0], II, [0, 6])} fill={VIO} opacity={0.2 * ease(f, wf(scene, 0, 'box'), 14)} />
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
        <g opacity={ease(f, wf(scene, 0, 'six by six'), 10)}>
          <TXT x={X(0) - 22} y={Y(3) + 16} t="6" color={VIO} anchor="end" size={48} />
          <TXT x={X(3)} y={OY + 66} t="6" color={VIO} />
        </g>
        <g opacity={ease(f, wf(scene, 1, 'piece of six'), 10)}>
          {ln([0, 0], [0, 6], VIO, 8, { transform: 'translate(-12,0)' })}
          {ln([0, 0], [6, 0], VIO, 8, { transform: 'translate(0,12)' })}
        </g>
        <g opacity={ease(f, wf(scene, 1, 'that leaves'), 10)}>
          {ln([0, 6], UU, GRN, 8, { transform: 'translate(-12,0)' })}
          {ln([6, 0], RR, AMB, 8, { transform: 'translate(0,12)' })}
          <TXT x={X(0) - 22} y={Y(11) + 16} t="a − 6" color={GRN} anchor="end" size={48} />
          <TXT x={X(18)} y={OY + 66} t="b − 6" color={AMB} size={48} />
        </g>
        <g opacity={ease(f, wf(scene, 3, 'long side'), 10)}>
          <TXT x={282} y={366} t="a − 6" color={GRN} anchor="start" size={48} />
          <TXT x={640} y={560} t="b − 6" color={AMB} anchor="start" size={48} />
        </g>
      </Fig>
      <Chip x={1400} y={130} start={4} color={VIO} size={50}>r = 6</Chip>
      <Eq x={960} y={300} tex={T`c=(a-6)+(b-6)`} start={wf(scene, 3, 'a minus six')} size={58} />
      <Eq x={1000} y={410} tex={T`=a+b-12`} start={wf(scene, 3, "that's a plus")} size={62} />
    </>
  );
};

const Sol1Equation: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const r = (n: number) => 125 + n * 98;
  const cx = wf(scene, 1, 'they cancel'), glowT = wf(scene, 3, 'ends in');
  const X0 = 100;
  return (
    <>
      <Fig tx={1325} ty={400} s={0.5} opacity={0.35}><BaseTri /><Circ /></Fig>
      <Eq x={X0} y={r(0)} tex={T`a^2+b^2=(a+b-12)^2`} start={wf(scene, 0, 'a squared')} size={56} />
      <Eq x={X0} y={r(1)} tex={T`a^2+b^2=a^2+b^2+144+2ab-24a-24b`} start={wf(scene, 1, 'multiply')} end={cx} size={56} />
      <Eq x={X0} y={r(1)} tex={T`\cancel{a^2}+\cancel{b^2}=\cancel{a^2}+\cancel{b^2}+144+2ab-24a-24b`} start={cx} size={56} />
      <Eq x={X0} y={r(2)} tex={T`0=2ab-24a-24b+144`} start={wf(scene, 1, 'they cancel', 1, 16)} size={56} />
      <Eq x={X0} y={r(3)} tex={T`ab-12a-12b+72=0`} start={wf(scene, 2, 'a times')} end={glowT} size={56} />
      <Eq x={X0} y={r(3)} tex={T`\color{#0cc281}ab-12a-12b\color{#ef4343}+72\color{#333}=0`} start={glowT} size={56} />
      <Label x={880} y={r(3) + 10} start={wf(scene, 2, 'half')} size={48} color={VIO}>÷ 2</Label>
      <Eq x={X0} y={r(4)} tex={T`(a-12)(b-12)=ab-12a-12b+144`} start={wf(scene, 3, 'multiply')} end={glowT} size={56} />
      <Eq x={X0} y={r(4)} tex={T`(a-12)(b-12)=\color{#0cc281}ab-12a-12b\color{#ef4343}+144`} start={glowT} size={56} />
      <Eq x={X0} y={r(5)} tex={T`=0+72`} start={wf(scene, 4, 'is zero', 1)} size={56} />
      <Box x={X0 - 30} y={r(6) - 12} w={760} h={110} start={wf(scene, 4, 'is seventy', 1)} color={OK} />
      <Eq x={X0} y={r(6)} tex={T`(a-12)(b-12)=72`} start={wf(scene, 4, 'is seventy', 1, 2)} size={62} />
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
  const pairT = [wf(scene, 1, 'times seventy', 1), wf(scene, 1, 'times thirty', 1), wf(scene, 1, 'times twenty', 1), wf(scene, 2, 'times eighteen', 1), wf(scene, 2, 'times twelve', 1), wf(scene, 2, 'times nine', 1)];
  const tripT = [wf(scene, 5, 'eighty', 0, 14), S(7, 0.12), S(7, 0.3), S(7, 0.48), S(7, 0.66), S(7, 0.84)];
  const figEnd = S(1, 0);
  return (
    <>
      <Win from={0} to={figEnd}>
        <Fig>
          <BaseTri /><Circ />
          <g opacity={ease(f, wf(scene, 0, 'twelve wide'), 12)}>{ln([0, 6], [12, 6], VIO, 6, { strokeDasharray: '14 10' })}</g>
          <TXT x={X(6)} y={Y(6) - 16} t="12" color={VIO} size={58} opacity={ease(f, wf(scene, 0, 'twelve wide'), 12)} />
          <g opacity={gl(f, [S(0, 0.4), S(0, 0.7)])}>{ln(O0, UU, GRN, 14)}</g>
          <g opacity={gl(f, [S(0, 0.6), S(0, 0.9)])}>{ln(O0, RR, GRN, 14)}</g>
        </Fig>
        <Eq x={960} y={210} tex={T`a>12,\quad b>12`} start={wf(scene, 0, 'longer than')} size={62} />
        <Eq x={960} y={350} tex={T`a-12>0,\quad b-12>0`} start={wf(scene, 0, 'numbers are')} size={62} />
      </Win>
      <Win from={figEnd - 2}>
        {PAIR_ROWS.map(([p, t3], i) => {
          const row8 = wf(scene, 8, 'six pairs') + 24 * i;
          return (
            <div key={i}>
              <Box x={90} y={ry(i) - 8} w={850} h={92} start={row8} end={row8 + 24} color={OK} />
              <Eq x={120} y={ry(i)} tex={p} start={pairT[i]} size={58} />
              {i === 0 && <Eq x={560} y={ry(0)} tex={T`(13,\,84,\,\color{#7b61ff}?\color{#333})`} start={wf(scene, 4, 'legs thirteen')} end={tripT[0]} size={58} />}
              <Eq x={560} y={ry(i)} tex={t3} start={tripT[i]} size={58} />
            </div>
          );
        })}
        <Label x={120} y={135} start={S(1, 0.05)} size={48} color={MUT}>(a − 12)(b − 12)</Label>
        <Label x={560} y={135} start={wf(scene, 4, 'add twelve')} end={wf(scene, 7, 'long side')} size={48} color={VIO}>+ 12 each</Label>
        <Label x={560} y={135} start={wf(scene, 7, 'long side')} size={48} color={VIO}>c = a + b − 12</Label>
        <Label x={120} y={745} start={wf(scene, 3, 'seven')} size={52} color={RED}>5 ✗   7 ✗</Label>
        <Label x={560} y={745} start={wf(scene, 3, 'pairs just flip')} size={52} color={MUT}>9 × 8 = same pair</Label>
        <Eq x={960} y={150} tex={T`13+84-12=\ ?`} start={wf(scene, 5, 'their sum')} end={wf(scene, 5, 'eighty')} size={56} />
        <Eq x={960} y={150} tex={T`13+84-12=85`} start={wf(scene, 5, 'eighty')} size={56} />
        <Eq x={960} y={250} tex={T`13+84+85=\ ?`} start={wf(scene, 5, 'the perimeter')} end={wf(scene, 5, 'one hundred')} size={56} />
        <Eq x={960} y={250} tex={T`13+84+85=182`} start={wf(scene, 5, 'one hundred')} size={56} />
        <Eq x={960} y={360} tex={T`\dfrac12\times 13\times 84=546`} start={wf(scene, 6, 'five hundred')} size={56} />
        <Eq x={960} y={530} tex={T`546=3\times 182`} start={wf(scene, 6, 'three times')} size={60} color={OK} />
        <Mk x={1480} y={526} start={wf(scene, 6, 'three times', 0, 40)} ok />
        <Badge x={1500} y={740} value="B 6" start={wf(scene, 8, 'answer is b', 2)} r={95} />
        <Chime start={lineEnd(scene, 8)} />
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
  const rot = 180 * ease(f, wf(scene, 1, 'two copies'), 40);
  const C0 = [15, 8] as P2;
  const copy = [O0, UU, RR].map((q) => rotAbout(q, C0, rot));
  const wOut = wf(scene, 3, 'outside'), wPairs = wf(scene, 3, 'two pairs'), wFl1 = wf(scene, 4, 'flip'), wFl2 = wf(scene, 4, 'each pair');
  const wX = wf(scene, 2, 'x by'), wY = wf(scene, 2, 'by y', 1);
  const cOp = f < wOut ? 1 : 1 - 0.7 * ease(f, wOut, 14);
  const pOp = ease(f, wPairs, 14);
  const fl1 = ease(f, wFl1, 28), fl2 = ease(f, wFl2, 28);
  const circO = f < wOut ? 1 : 1 - 0.8 * ease(f, wOut, 14);
  const lastLoc = f >= wFl1;
  return (
    <>
      <Fig>
        {f >= wf(scene, 1, 'two copies') && <polygon points={mp(...copy as P2[])} fill="rgba(245,165,10,0.12)" stroke={AMB} strokeWidth={4} strokeDasharray="10 8" strokeLinejoin="round" opacity={cOp} />}
        <g opacity={1 - 0.9 * fl2}><BaseTri /></g>
        {f >= wf(scene, 1, 'rectangle') && <polygon points={mp(O0, RR, [30, 16], UU)} fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="4 8" opacity={ease(f, wf(scene, 1, 'rectangle'), 12)} />}
        <polygon points={mp(O0, [6, 0], II, [0, 6])} fill={VIO} opacity={0.2 * ease(f, wf(scene, 0, 'same circle'), 12)} />
        <Circ opacity={circO} />
        <g opacity={ease(f, wf(scene, 0, 'radius six'), 12)}>{ln(II, [6, 0], VIO, 5, { strokeDasharray: '10 8' })}</g>
        <TXT x={X(6) + 26} y={Y(3) + 10} t="6" color={VIO} size={60} anchor="start" opacity={ease(f, wf(scene, 0, 'radius six', 1), 10) * (1 - ease(f, wOut, 14))} />
        {/* cut lines and the leftover piece */}
        <polygon points={mp(II, [30, 6], [30, 16], [6, 16])} fill="rgba(60,131,246,0.14)" opacity={ease(f, wf(scene, 2, 'left over'), 14) * (lastLoc ? 0.6 : 1)} />
        <g opacity={ease(f, wf(scene, 2, 'cut off'), 14)}>
          {ln([0, 6], [30, 6], C.ink, 4, { strokeDasharray: '12 8' })}
          {ln([6, 0], [6, 16], C.ink, 4, { strokeDasharray: '12 8' })}
        </g>
        <Side x={X(30) + 40} y={Y(11) + 18} t="x" opacity={ease(f, wX, 12)} />
        <Side x={X(18)} y={Y(16) - 20} t="y" opacity={ease(f, wY, 12)} />
        {/* the two pairs of thin triangles */}
        {f >= wPairs && (
          <g opacity={pOp}>
            {f < wFl1 && <polygon points={mp([6, 0], RR, II)} fill={AMB} fillOpacity={0.5} stroke="#fff" strokeWidth={3} />}
            {f < wFl1 && <polygon points={mp([0, 6], UU, II)} fill={GRN} fillOpacity={0.5} stroke="#fff" strokeWidth={3} />}
            {f >= wFl1 && <polygon points={mp([6, 0], RR, II)} fill={AMB} fillOpacity={0.5} stroke="#fff" strokeWidth={3} />}
            {f >= wFl1 && <polygon points={mp([0, 6], UU, II)} fill={GRN} fillOpacity={0.5} stroke="#fff" strokeWidth={3} />}
            <FlipPoly poly={[II, RR, TT]} a={II} b={RR} p={fl1} fill="rgba(245,165,10,0.7)" stroke="#fff" />
            <FlipPoly poly={[II, UU, TT]} a={II} b={UU} p={fl2} fill="rgba(12,194,129,0.7)" stroke="#fff" />
          </g>
        )}
        <TXT x={108} y={570} t="a" italic opacity={ease(f, wf(scene, 1, 'a by b'), 10)} />
        <TXT x={X(15)} y={800} t="b" italic opacity={ease(f, wf(scene, 1, 'by b', 1), 10)} />
      </Fig>
      <Chip x={1400} y={130} start={4} color={VIO} size={50}>r = 6</Chip>
      <Eq x={1010} y={330} tex={T`x=a-6`} start={wX} size={62} color={C.blue} />
      <Eq x={1010} y={450} tex={T`y=b-6`} start={wY} size={62} color={C.blue} />
    </>
  );
};

const Sol2Equation: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const r = (n: number) => 122 + n * 90;
  const pulse = (w: [number, number]) => 0.5 + 0.5 * gl(f, w);
  const cardsAt = S(3, 0);
  return (
    <>
      <Win from={0} to={cardsAt}>
        <Fig>
          <polygon points={mp(O0, [30, 0], [30, 6], [6, 6], [6, 16], UU)} fill="rgba(12,194,129,0.22)" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" opacity={pulse([wf(scene, 0, 'half'), wf(scene, 0, 'so the')])} />
          <polygon points={mp(II, [30, 6], [30, 16], [6, 16])} fill="rgba(60,131,246,0.2)" stroke={C.blue} strokeWidth={4} opacity={0.6 + 0.4 * gl(f, [wf(scene, 0, 'leftover'), wf(scene, 0, 'other half') + 30])} />
          <polygon points={mp(O0, RR, [30, 16], UU)} fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="4 8" />
          <TXT x={X(18)} y={Y(3) + 16} t="6y" color={C.ink} opacity={ease(f, wf(scene, 1, 'plus six y'), 10)} />
          <TXT x={X(3)} y={Y(11) + 16} t="6x" color={C.ink} opacity={ease(f, wf(scene, 1, 'six x'), 10)} />
          <TXT x={X(3)} y={Y(3) + 16} t="36" color={VIO} opacity={ease(f, wf(scene, 1, 'thirty'), 10)} />
          <TXT x={X(18)} y={Y(11) + 16} t="half" color={C.blue} size={60} opacity={ease(f, wf(scene, 0, 'half', 0, 0, 1), 12)} />
          <Side x={X(30) + 40} y={Y(11) + 18} t="x" />
          <Side x={X(18)} y={Y(16) - 20} t="y" />
          <TXT x={X(30) + 24} y={Y(3) + 18} t="6" color={VIO} anchor="start" />
          <TXT x={X(3)} y={OY + 56} t="6" color={VIO} />
        </Fig>
        <Label x={X(3)} y={Y(8) - 28} center start={wf(scene, 0, 'half')} end={wf(scene, 1, 'so')+10} size={52} color={C.ink}>half</Label>
        <Eq x={960} y={r(0)} tex={T`xy=\text{area of our triangle}`} start={wf(scene, 0, 'x times y')} size={54} />
        <Eq x={960} y={r(1)} tex={T`xy=6x+6y+36`} start={wf(scene, 1, 'thirty', 0, 6)} size={58} />
        <Eq x={960} y={r(2)} tex={T`xy-6x-6y=36`} start={wf(scene, 2, 'same trick')} size={58} />
        <Eq x={960} y={r(3)} tex={T`(x-6)(y-6)`} start={wf(scene, 2, 'x minus six')} size={56} />
        <Eq x={1010} y={r(4)} tex={T`=xy-6x-6y+36`} start={wf(scene, 2, 'x minus six', 0, 14)} size={56} />
        <Eq x={1010} y={r(5)} tex={T`=36+36=72`} start={wf(scene, 2, 'is seventy', 1)} size={56} />
        <Eq x={960} y={r(6)} tex={T`x-6=a-12,\ y-6=b-12`} start={wf(scene, 2, 'our equation')} size={54} />
        <Eq x={960} y={r(7)} tex={T`(a-12)(b-12)=72`} start={wf(scene, 2, 'equation again')} size={60} color={OK} />
        <Mk x={1670} y={r(7) - 4} start={wf(scene, 2, 'same six')} ok />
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
  const f = useCurrentFrame();
  const pairs = [T`1\times 72`, T`2\times 36`, T`3\times 24`, T`4\times 18`, T`6\times 12`, T`8\times 9`];
  const pcol = (i: number) => 260 + (i % 3) * 470;
  const half = wf(scene, 1, 'one over two');
  const tw = [T`18\times 4`, T`12\times 6`, T`9\times 8`];
  return (
    <>
      <TrapCard from={0} to={S(2, 0)} title="Choice A: 3">
        <Eq x={260} y={245} tex={T`\text{area}=r\times\text{perimeter}`} start={wf(scene, 0, 'area is r')} size={56} />
        <Mk x={1230} y={242} start={wf(scene, 0, 'whole perimeter')} />
        <Eq x={260} y={340} tex={T`\text{area}=\dfrac12\times r\times\text{perimeter}`} start={wf(scene, 1, "don't forget")} end={half} size={56} />
        <Eq x={260} y={340} tex={T`\text{area}=\color{#0cc281}\dfrac12\color{#333}\times r\times\text{perimeter}`} start={half} size={56} />
        <Mk x={1230} y={370} start={half} ok />
        <Eq x={260} y={520} tex={T`r=3`} start={wf(scene, 1, 'r is only three', 3)} size={58} />
        <Eq x={560} y={520} tex={T`(a-6)(b-6)=18`} start={wf(scene, 1, "you'd find")} size={58} />
        <Eq x={260} y={625} tex={T`1\times 18,\quad 2\times 9,\quad 3\times 6`} start={wf(scene, 1, 'find three', 1)} size={58} />
        <Chip x={1120} y={625} start={wf(scene, 1, 'three triangles', 1)} color={RED} size={50}>3 triangles</Chip>
      </TrapCard>
      <TrapCard from={S(2, 0)} to={S(4, 0)} title="Choice C: 7">
        {pairs.map((p, i) => (
          <Eq key={i} x={pcol(i)} y={250 + Math.floor(i / 3) * 90} tex={p} start={wf(scene, 2, 'also took') + 4 * i} size={56} />
        ))}
        <Win from={wf(scene, 2, 'minus eight')}><div style={{ position: 'absolute', left: 240, top: 440, width: 590, height: 100, boxSizing: 'border-box', border: `6px dashed ${RED}`, borderRadius: 22 }} /></Win>
        <Eq x={270} y={450} tex={T`(-8)\times(-9)=72`} start={wf(scene, 2, 'minus eight')} size={56} color={RED} />
        <Eq x={1000} y={440} tex={T`6+1=7`} start={wf(scene, 2, 'minus nine', 1)} size={80} color={RED} />
        <Eq x={260} y={562} tex={T`12-8=4,\quad 12-9=3`} start={wf(scene, 3, 'legs of four')} size={56} />
        <Eq x={260} y={650} tex={T`c=4+3-12=-5`} start={wf(scene, 3, 'long side')} size={56} />
        <Mk x={900} y={645} start={wf(scene, 3, 'minus five', 1)} />
        <Label x={260} y={735} start={wf(scene, 3, 'no such')} size={48} color={MUT}>other minus pairs: a leg of 0 or less</Label>
      </TrapCard>
      <TrapCard from={S(4, 0)} to={S(5, 0)} title="Choice D: 9">
        {pairs.map((p, i) => (
          <Eq key={i} x={pcol(i)} y={250 + Math.floor(i / 3) * 100} tex={p} start={wf(scene, 4, 'past') + 4 * i} size={56} />
        ))}
        {tw.map((p, i) => (
          <div key={i}>
            <Win from={wf(scene, 4, 'counted') + 10 * i}>
              <Ov><line x1={pcol(i) + 60} y1={420} x2={pcol(i) + 60} y2={465} stroke={RED} strokeWidth={5} strokeDasharray="8 6" /></Ov>
              <div style={{ position: 'absolute', left: pcol(i) - 20, top: 455, width: 300, height: 100, boxSizing: 'border-box', border: `6px dashed ${RED}`, borderRadius: 22 }} />
            </Win>
            <Eq x={pcol(i)} y={470} tex={p} start={wf(scene, 4, 'counted') + 10 * i} size={56} color={RED} />
          </div>
        ))}
        <Eq x={260} y={620} tex={T`6+3=9`} start={wf(scene, 4, 'flipped')} size={80} color={RED} />
        <Label x={760} y={642} start={wf(scene, 4, 'flipped')} size={48} color={MUT}>the same pairs, flipped</Label>
      </TrapCard>
      <TrapCard from={S(5, 0)} title="Choice E: 12">
        <Eq x={260} y={260} tex={T`1\times 72\ \to\ \text{legs }13,\ 84`} start={wf(scene, 5, 'every pair')} size={56} />
        <Eq x={260} y={370} tex={T`72\times 1\ \to\ \text{legs }84,\ 13`} start={wf(scene, 5, 'both orders')} size={56} />
        <FlipTri x={1300} base={460} w={260} h={44} start={wf(scene, 5, 'swapping')} gap={0} dur={26} />
        <Label x={1300} y={500} start={wf(scene, 5, 'same triangle')} size={48} color={OK} weight={900}>same triangle</Label>
        <Eq x={260} y={560} tex={T`6\times 2=12`} start={wf(scene, 5, 'twelve')} size={80} color={RED} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VariantCard: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 1100, height: 250, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 12) }} />
      <div style={{ position: 'absolute', left: 100, top: 158, width: 1020, fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start + 4, 12) }}>
        <span style={{ color: VIO, fontWeight: 900 }}>area = 4 × perimeter.</span> How many right triangles with whole-number sides? <span style={{ color: MUT }}>(Same three side lengths count as one.)</span>
      </div>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={wf(scene, 0, 'area is four', 2, -6)} />
    <SmallFig />
    <Label x={1560} y={300} center start={wf(scene, 0, 'your turn')} size={90} color={VIO} weight={900}>Your turn!</Label>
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
  const r = (n: number) => [122, 162, 268, 352, 436][n];
  const prs = [T`1\times 128`, T`2\times 64`, T`4\times 32`, T`8\times 16`];
  const prT = [wf(scene, 2, 'times one'), wf(scene, 2, 'times sixty'), wf(scene, 2, 'times thirty'), wf(scene, 2, 'times sixteen')];
  const trs = [T`(\color{#0cc281}17\color{#333},\,144,\,145)`, T`(\color{#0cc281}18\color{#333},\,80,\,82)`, T`(\color{#0cc281}20\color{#333},\,48,\,52)`, T`(\color{#0cc281}24\color{#333},\,32,\,40)`];
  const trT = [wf(scene, 3, 'seventeen'), wf(scene, 3, 'eighteen'), wf(scene, 3, 'twenty', 0, -4), wf(scene, 3, 'twenty four', 1)];
  return (
    <>
      <Eq x={100} y={r(0)} tex={T`\dfrac12 r=4`} start={wf(scene, 0, 'half of')} size={58} />
      <Eq x={420} y={r(1)} tex={T`r=8`} start={wf(scene, 0, 'r is eight', 2)} size={62} color={VIO} />
      <Eq x={700} y={r(1)} tex={T`c=a+b-16`} start={wf(scene, 0, 'a plus b')} size={58} />
      <Eq x={100} y={r(2)} tex={T`ab-16a-16b+128=0`} start={wf(scene, 1, 'the same steps')} size={56} />
      <Eq x={100} y={r(3)} tex={T`(a-16)(b-16)=ab-16a-16b+256`} start={wf(scene, 1, 'a minus sixteen')} size={56} />
      <Eq x={100} y={r(4)} tex={T`=0+128=128`} start={wf(scene, 1, 'equals one')} size={56} />
      {prs.map((p, i) => (
        <div key={i}>
          <Eq x={100} y={530 + i * 74} tex={p} start={prT[i]} size={56} />
          <Eq x={560} y={530 + i * 74} tex={trs[i]} start={trT[i]} size={56} />
        </div>
      ))}
      <Label x={1040} y={538} start={wf(scene, 3, 'put sixteen')} size={48} color={VIO}>+ 16 each</Label>
      <Badge x={1500} y={680} value="4" start={wf(scene, 4, 'four triangles')} r={85} />
      <Chime start={lineEnd(scene, 4)} />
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
      <SignOff start={S(2, 0.1)} text="Keep that pencil moving!" />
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
  <ThumbFrame chip="AMC 10 Practice" lines={['Got', <span key="u" style={{ color: RED }}>Them All?</span>]}>
    <svg width={680} height={520} viewBox="0 0 680 520" style={{ display: 'block' }}>
      <polygon points="40,450 40,130 640,450" fill="rgba(12,194,129,0.28)" stroke={VIO} strokeWidth={26} strokeLinejoin="round" />
      <polyline points="40,410 80,410 80,450" fill="none" stroke={C.ink} strokeWidth={8} transform="translate(8,-8)" />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void NUNITO;
