import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-quarter-fold-cut';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const FOLD = '#9aa0a6';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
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

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
/** "?" that turns into the answer at frame `at`. */
const Sw: React.FC<{ at: number; a: string; b: string; size: number }> = ({ at: t, a, b, size }) => {
  const f = useCurrentFrame();
  return f < t ? <Tex tex={a} size={size} color={C.ink} /> : <span style={{ display: 'inline-block', transform: `scale(${Math.min(1.15, pop(f, t))})` }}><Tex tex={b} size={size * 1.15} color={OK} /></span>;
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A card (white box, coloured border) that fades in at `start`. */
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080" fontFamily={NUNITO}>{children}</svg>
);
const G: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <g opacity={ease(f, from, 10) * (1 - ease(f, to - 8, 8))}>{children}</g>;
};
const Txt: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; rot?: number; weight?: number; children: React.ReactNode }> = ({
  x, y, start = 0, end = INF, size = 48, fill = C.ink, anchor = 'middle', rot = 0, weight = 900, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <text x={x} y={y} fontSize={size} fontWeight={weight} fill={fill} textAnchor={anchor} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} stroke="#f6f7fb" strokeWidth={8} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );
};

/** The folded rectangle: green outer edges (top, right), grey dashed folds (left, bottom), purple cut, fold-corner dot. */
const FoldFig: React.FC<{
  ox: number; oy: number; w: number; h: number; start?: number; end?: number;
  cutAt?: number; cutDur?: number; glowAt?: number; scissors?: boolean;
  lab?: [string, string] | null; labAt?: [number, number]; foldWords?: boolean; lift?: number; rightAngle?: number; labSize?: number;
}> = ({ ox, oy, w, h, start = 0, end = INF, cutAt = 0, cutDur = 14, glowAt = INF, scissors = false, lab = null, labAt = [0, 0], foldWords = false, lift = INF, rightAngle = INF, labSize = 48 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const p = ease(f, cutAt, cutDur);
  const gl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - glowAt) / 34)));
  const lf = f >= lift && f < lift + 30 ? -16 * Math.sin((Math.PI * (f - lift)) / 30) : 0;
  const ex = ox + w, ey = oy - h;
  return (
    <g opacity={o} transform={`translate(0 ${lf})`}>
      <rect x={ox} y={ey} width={w} height={h} fill="#fff" />
      <path d={`M ${ox} ${ey} L ${ex} ${ey} L ${ex} ${oy}`} fill="none" stroke={GRN} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
      <path d={`M ${ox} ${ey} L ${ox} ${oy} L ${ex} ${oy}`} fill="none" stroke={FOLD} strokeWidth={9} strokeDasharray="22 14" />
      {gl > 0.02 && <line x1={ox} y1={oy} x2={ex} y2={ey} stroke={VIO} strokeWidth={9 + 16 * gl} opacity={0.35 * gl} strokeLinecap="round" />}
      {p > 0 && <line x1={ox} y1={oy} x2={ox + w * p} y2={oy - h * p} stroke={VIO} strokeWidth={10} strokeLinecap="round" />}
      <circle cx={ox} cy={oy} r={12} fill={C.ink} />
      {scissors && p > 0.95 && <text x={ex + 6} y={ey - 6} fontSize={52} fill={VIO} fontWeight={900}>✂</text>}
      {rightAngle < INF && f >= rightAngle && (
        <path d={`M ${ex - 40} ${oy} L ${ex - 40} ${oy - 40} L ${ex} ${oy - 40}`} fill="none" stroke={C.ink} strokeWidth={6} opacity={ease(f, rightAngle, 8)} />
      )}
      {foldWords && <text x={ox - 26} y={oy - h / 2} fontSize={48} fontWeight={800} fill={FOLD} textAnchor="middle" transform={`rotate(-90 ${ox - 26} ${oy - h / 2})`}>fold</text>}
      {foldWords && <text x={ox + w * 0.2} y={oy + 58} fontSize={48} fontWeight={800} fill={FOLD} textAnchor="middle">fold</text>}
      {lab && <text x={ox + w * (foldWords ? 0.68 : 0.5)} y={oy + 58} fontSize={labSize} fontWeight={900} fill={C.ink} textAnchor="middle" opacity={ease(f, labAt[0], 8)}>{lab[0]}</text>}
      {lab && <text x={ex + 24} y={oy - h / 2 + 16} fontSize={labSize} fontWeight={900} fill={C.ink} textAnchor="start" opacity={ease(f, labAt[1], 8)}>{lab[1]}</text>}
    </g>
  );
};

/** The unfolded sheet (W x H units at u px/unit, centred on cx, cy): four triangles meeting at the centre. */
const Sheet: React.FC<{
  cx: number; cy: number; u: number; W?: number; H?: number; start?: number; end?: number;
  tint?: [number, number, number, number]; foldOp?: number; cutOp?: number; borderColor?: string; borderW?: number; cutW?: number;
}> = ({ cx, cy, u, W = 16, H = 12, start = 0, end = INF, tint = [0, 0, 0, 0], foldOp = 1, cutOp = 1, borderColor = GRN, borderW = 8, cutW = 8 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const x0 = cx - (W * u) / 2, x1 = cx + (W * u) / 2, y0 = cy - (H * u) / 2, y1 = cy + (H * u) / 2;
  const tri = (pts: number[][], k: number, col: string) => (k > 0 ? <polygon points={pts.map((q) => q.join(',')).join(' ')} fill={col} opacity={k} /> : null);
  return (
    <g opacity={o}>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="#fff" />
      {tri([[x0, y0], [x1, y0], [cx, cy]], tint[0], VIO)}
      {tri([[x0, y1], [x1, y1], [cx, cy]], tint[1], VIO)}
      {tri([[x0, y0], [x0, y1], [cx, cy]], tint[2], GRN)}
      {tri([[x1, y0], [x1, y1], [cx, cy]], tint[3], GRN)}
      <g opacity={foldOp}>
        <line x1={cx} y1={y0} x2={cx} y2={y1} stroke={FOLD} strokeWidth={6} strokeDasharray="18 12" />
        <line x1={x0} y1={cy} x2={x1} y2={cy} stroke={FOLD} strokeWidth={6} strokeDasharray="18 12" />
      </g>
      <g opacity={cutOp} stroke={VIO} strokeWidth={cutW} strokeLinecap="round">
        <line x1={x0} y1={y0} x2={x1} y2={y1} />
        <line x1={x0} y1={y1} x2={x1} y2={y0} />
      </g>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="none" stroke={borderColor} strokeWidth={borderW} strokeLinejoin="round" />
    </g>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: number[]; start?: number }> = ({ x = 60, y = 160, w, sz = 48, m = [], start = 0 }) => {
  const f = useCurrentFrame();
  const g = (i: number) => (m[i] === undefined ? INF : m[i]);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start, 8) }}>
      A {mk(g(0), '16 by 12')} rectangle of paper is {mk(g(1), 'folded in half and then in half again')}, to make the {mk(g(2), '8 by 6')} rectangle shown, with {mk(g(3), 'the folds along its left and bottom sides')}. A straight cut is made {mk(g(4), 'along its diagonal, from the corner where the folds meet to the opposite corner')}. After unfolding, what is {mk(g(5), 'the sum of the perimeters of all the pieces')}?
    </div>
  );
};
const CH: [string, string][] = [['A', '96'], ['B', '112'], ['C', '136'], ['D', '152'], ['E', '176']];
const Choices5: React.FC<{ x: number; y: number; size?: number; start?: number; end?: number; pulses?: number[]; red?: number[]; greenAt?: number }> = ({
  x, y, size = 48, start = 0, end = INF, pulses = [], red = [], greenAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map(([l, v], i) => {
        const pl = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const isRed = red[i] !== undefined && f >= red[i];
        const green = i === 2 && f >= greenAt;
        const gp = green ? Math.min(1.12, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : isRed ? RED : pl > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * pl) * gp})` }}>
            <span style={{ color: green ? '#fff' : isRed ? RED : C.muted, marginRight: 10 }}>{l}</span>{v}{green ? ' ✓' : ''}
            {isRed && <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-6deg)', opacity: ease(f, red[i], 8) }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const unf = wf(scene, 0, 'unfolds');
  return (
    <>
      <Svg>
        <FoldFig ox={300} oy={720} w={480} h={300} start={-10} cutAt={0} cutDur={1} scissors lab={['8', '6']} labAt={[0, 0]} foldWords lift={unf} />
        <Txt x={400} y={540} start={-10} size={140} fill={VIO} weight={900}>{f % 40 < 20 ? '?' : '?'}</Txt>
      </Svg>
      <Chip x={930} y={520} start={wf(scene, 0, 'oscar')} color={GRN} soft size={56}>Oscar's paper</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const ox = 300 - 190 * k, oy = 720 - 200 * k, w = 480 - 60 * k, h = 300 - 37.5 * k;
  const pulses = [wf(scene, 5, 'ninety-six'), wf(scene, 5, 'one hundred twelve'), wf(scene, 5, 'one hundred thirty-six'), wf(scene, 5, 'one hundred fifty-two'), wf(scene, 5, 'one hundred seventy-six')];
  const L2 = wf(scene, 1, 'in half');
  const ic = (x: number, ww: number, hh: number, s: number, last = false) => (
    <G from={s}><rect x={x} y={760 - hh} width={ww} height={hh} rx={8} fill="#fff" stroke={last ? GRN : FOLD} strokeWidth={6} /></G>
  );
  return (
    <>
      <Svg>
        <FoldFig ox={ox} oy={oy} w={w} h={h} cutAt={0} cutDur={1} scissors lab={['8', '6']} labAt={[0, 0]} foldWords glowAt={wf(scene, 3, 'diagonal')} />
        {ic(110, 150, 112, L2 + 14)}
        <G from={L2 + 30}><text x={290} y={745} fontSize={52} fontWeight={900} fill={C.muted} textAnchor="middle">→</text></G>
        {ic(330, 150, 56, L2 + 34)}
        <G from={L2 + 52}><text x={510} y={745} fontSize={52} fontWeight={900} fill={C.muted} textAnchor="middle">→</text></G>
        {ic(550, 75, 56, L2 + 58, true)}
      </Svg>
      <QCard x={680} y={160} w={1200} m={[wf(scene, 1, 'sixteen by twelve'), L2, wf(scene, 2, 'eight by six'), wf(scene, 2, 'left and bottom'), wf(scene, 3, 'diagonal'), wf(scene, 4, 'sum of the perimeters')]} start={at(scene, 0, 0.3)} />
      <Choices5 x={680} y={700} start={at(scene, 0, 0.5)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tr = ease(f, wf(scene, 0, 'whole way around'), 90);
  const per = 560 + 480 + 2 * Math.hypot(140, 340); // rough path length for dash
  const L2 = at(scene, 1);
  const cutAt = wf(scene, 1, 'at once');
  return (
    <>
      <Svg>
        <polygon points="200,640 680,640 400,280" fill="#fff" stroke={FOLD} strokeWidth={6} />
        <polygon points="200,640 680,640 400,280" fill="none" stroke={GRN} strokeWidth={12} strokeLinejoin="round" strokeDasharray={per} strokeDashoffset={per * (1 - tr)} pathLength={undefined} />
        <G from={L2 - 6}>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={1000 + i * 14} y={560 - i * 56} width={560} height={40} rx={10} fill="#fff" stroke={GRN} strokeWidth={6} />
          ))}
        </G>
        <G from={cutAt - 6}>
          <line x1={1360} y1={cutAt > 0 ? 250 : 250} x2={1360} y2={Math.min(650, 250 + 400 * ease(f, cutAt - 6, 14))} stroke={VIO} strokeWidth={10} strokeLinecap="round" />
          <text x={1330} y={250} fontSize={64} fill={VIO}>✂</text>
        </G>
      </Svg>
      <Label x={780} y={300} center={false} w={1000} start={wf(scene, 0, 'whole way around')} end={L2 - 4} size={56} weight={900}>perimeter = all the way around</Label>
      <Chip x={780} y={460} start={wf(scene, 0, 'add that up')} end={L2 - 4} color={VIO} size={56}>add them all</Chip>
      <Label x={1290} y={690} start={wf(scene, 1, 'every layer')} size={60} weight={900} color={GRN}>every layer</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <FoldFig ox={1040} oy={790} w={240} h={150} cutAt={0} cutDur={1} lab={['8', '6']} foldWords={false} />
    </Svg>
    <QCard w={1300} />
    <Choices5 x={60} y={700} />
    <Countdown scene={scene} seconds={5} x={1660} y={590} tick={TICK} />
  </>
);

const YourTurnCard: React.FC<{ scene: Scene; x: number; y: number; w: number; sz: number; full?: boolean }> = ({ scene, x, y, w, sz, full = false }) => {
  const f = useCurrentFrame();
  const parts: [string, number][] = full
    ? [['A 24 by 10 sheet is folded in half twice, into a 12 by 5 rectangle. One straight cut runs along its diagonal, starting at the fold corner. Find the sum of the perimeters.', 0]]
    : [
        ['A ', 0], ['24 by ', wf(scene, 0, 'twenty-four')], ['10 ', wf(scene, 0, 'ten')], ['sheet is folded in half twice, into a ', wf(scene, 0, 'sheet')],
        ['12 by ', wf(scene, 0, 'twelve')], ['5 ', wf(scene, 0, 'five')], ['rectangle. ', wf(scene, 0, 'rectangle')],
        ['One straight cut runs along its diagonal, starting at the fold corner. ', at(scene, 1)],
        ['Find the sum of the perimeters.', at(scene, 2)],
      ];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35 }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8) }}>{t}</span>)}
    </div>
  );
};
// off-scale 12 by 5 (560 x 280): the drawn diagonal is not 13 units
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <FoldFig ox={130} oy={700} w={560} h={280} cutAt={at(scene, 1, 0.2)} cutDur={36} scissors lab={['12', '5']} labAt={[wf(scene, 0, 'twelve'), wf(scene, 0, 'five')]} />
    </Svg>
    <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <YourTurnCard scene={scene} x={800} y={260} w={1080} sz={54} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <FoldFig ox={110} oy={700} w={480} h={240} cutAt={0} cutDur={1} scissors lab={['12', '5']} />
    </Svg>
    <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <YourTurnCard scene={scene} x={680} y={250} w={720} sz={50} full />
    <Countdown scene={scene} seconds={5} x={1660} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Cut: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const diag = wf(scene, 0, 'diagonal');
  return (
    <>
      <Svg>
        <FoldFig ox={120} oy={720} w={480} h={360} cutAt={0} cutDur={1} lab={['8', '6']} labAt={[wf(scene, 0, 'eight by six'), wf(scene, 0, 'eight by six', 2)]} glowAt={diag} rightAngle={diag + 10} />
        <Txt x={318} y={512} start={wf(scene, 2, 'ten', 0, 0, 1)} size={56} fill={VIO}>10</Txt>
      </Svg>
      <EqSplit x={780} y={250} parts={[[T`8^2 + 6^2`, wf(scene, 1, 'eight squared')]]} />
      <EqSplit x={780} y={350} parts={[[T`64`, wf(scene, 1, 'sixty-four')], [T`{}+ 36 =`, wf(scene, 1, 'thirty-six')], [T`100`, wf(scene, 1, 'one hundred')]]} />
      <EqSplit x={780} y={470} parts={[[T`\sqrt{100} =`, wf(scene, 2, 'square root')], [T`10`, wf(scene, 2, 'ten')]]} />
      <Label x={780} y={600} center={false} start={wf(scene, 2, 'ten', 0, 0, 1)} size={52} color={VIO} weight={900}>the cut is 10 long</Label>
    </>
  );
};

const CX = 620, CY = 490, U = 45;
const Open: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fl1 = wf(scene, 0, 'left fold'), fl2 = wf(scene, 0, 'bottom fold');
  const s1 = ease(f, fl1 + 4, 24), s2 = ease(f, fl2 + 4, 24);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const trI = wf(scene, 3, 'four triangles');
  const tint = ease(f, trI, 16) * 0.22;
  const foldOp = 1 - 0.75 * ease(f, trI, 16);
  const x0 = CX - 8 * U, x1 = CX + 8 * U, y0 = CY - 6 * U, y1 = CY + 6 * U;
  const quad = (
    <g>
      <rect x={CX} y={y0} width={8 * U} height={6 * U} fill="#fff" />
      <path d={`M ${CX} ${y0} L ${x1} ${y0} L ${x1} ${CY}`} fill="none" stroke={GRN} strokeWidth={8} strokeLinejoin="round" />
      <line x1={CX} y1={CY} x2={x1} y2={y0} stroke={VIO} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
  const pulse = (t: number, dx: number, dy: number) => {
    const p = ease(f, t, 26);
    return f >= t ? <line x1={CX} y1={CY} x2={CX + dx * p} y2={CY + dy * p} stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={1 - ease(f, t + 26, 14)} /> : null;
  };
  const corners: [number, number][] = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const cp = wf(scene, 2, 'corner');
  return (
    <>
      <Svg>
        <g transform={`translate(0 ${CY}) scale(1 ${s2 > 0 ? -s2 : 0}) translate(0 ${-CY})`} opacity={s2 > 0 ? 1 : 0}>
          {s1 > 0 && <g transform={`translate(${CX} 0) scale(${-s1} 1) translate(${-CX} 0)`}>{quad}</g>}
          {quad}
        </g>
        {quad}
        {s1 > 0 && <g transform={`translate(${CX} 0) scale(${-s1} 1) translate(${-CX} 0)`}>{quad}</g>}
        <g opacity={foldOp}>
          <line x1={CX} y1={y0} x2={CX} y2={CY + 6 * U * s2} stroke={FOLD} strokeWidth={6} strokeDasharray="18 12" />
          <line x1={CX - 8 * U * s1} y1={CY} x2={x1} y2={CY} stroke={FOLD} strokeWidth={6} strokeDasharray="18 12" />
        </g>
        {f >= trI && (
          <>
            <polygon points={`${x0},${y0} ${x1},${y0} ${CX},${CY}`} fill={VIO} opacity={tint} />
            <polygon points={`${x0},${y1} ${x1},${y1} ${CX},${CY}`} fill={VIO} opacity={tint} />
            <polygon points={`${x0},${y0} ${x0},${y1} ${CX},${CY}`} fill={GRN} opacity={tint} />
            <polygon points={`${x1},${y0} ${x1},${y1} ${CX},${CY}`} fill={GRN} opacity={tint} />
          </>
        )}
        <circle cx={CX} cy={CY} r={12} fill={C.ink} />
        {f >= L2 && <circle cx={CX} cy={CY} r={14 + 22 * Math.abs(Math.sin((f - L2) / 7)) * (1 - ease(f, L2 + 60, 30))} fill="none" stroke={AMB} strokeWidth={6} />}
        {[[-8 * U, -6 * U], [8 * U, -6 * U], [8 * U, 6 * U], [-8 * U, 6 * U]].map(([dx, dy], i) => pulse(L2 + 52 + i * 10, dx, dy))}
        <G from={L2 + 40} to={L3}><line x1={1010} y1={CY} x2={660} y2={CY} stroke={AMB} strokeWidth={5} strokeLinecap="round" /></G>
        {corners.map(([cx, cy], i) => (f >= cp + i * 6 ? <circle key={i} cx={cx} cy={cy} r={14 + 10 * Math.abs(Math.sin((f - cp - i * 6) / 6)) * (1 - ease(f, cp + 60, 20))} fill={AMB} opacity={0.9} /> : null))}
        <G from={wf(scene, 2, 'two diagonals')} to={L4}>
          <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={AMB} strokeWidth={16} strokeLinecap="round" opacity={0.55} />
          <line x1={x0} y1={y1} x2={x1} y2={y0} stroke={AMB} strokeWidth={16} strokeLinecap="round" opacity={0.55} />
        </G>
      </Svg>
      <Label x={1030} y={CY - 30} center={false} start={wf(scene, 1, 'center')} end={L3} size={56} weight={900} color={AMB}>center</Label>
      <Label x={1100} y={300} center={false} start={wf(scene, 2, 'two diagonals')} size={60} weight={900} color={AMB}>2 diagonals</Label>
    </>
  );
};

const Pieces: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const ans = L6 + 2;
  const k1 = ease(f, 0, 12), k2 = ease(f, L3, 12);
  const tint: [number, number, number, number] = [0.12 + 0.2 * k1 * (1 - 0.7 * k2), 0.12 + 0.2 * k1 * (1 - 0.7 * k2), 0.08 + 0.24 * k2, 0.08 + 0.24 * k2];
  const x0 = CX - 8 * U, x1 = CX + 8 * U, y0 = CY - 6 * U, y1 = CY + 6 * U;
  const s16 = wf(scene, 0, 'sixteen'), s10 = wf(scene, 0, 'ten');
  const s12 = wf(scene, 2, 'twelve'), s10b = wf(scene, 2, 'ten');
  return (
    <>
      <Svg>
        <Sheet cx={CX} cy={CY} u={U} tint={tint} foldOp={0.25} />
        <Txt x={CX} y={y0 - 16} start={s16} size={52}>16</Txt>
        <Txt x={CX} y={y1 + 58} start={s16 + 4} size={52}>16</Txt>
        {[[488, 343], [752, 343], [488, 637], [752, 637]].map(([x, y], i) => (
          <Txt key={i} x={x} y={y + 16} start={s10 + i * 4} end={L3 + 20} size={52} fill={VIO}>10</Txt>
        ))}
        <Txt x={x0 - 40} y={CY + 16} start={s12} size={52}>12</Txt>
        <Txt x={x1 + 40} y={CY + 16} start={s12 + 4} size={52}>12</Txt>
        {[[422, 396], [422, 584], [818, 396], [818, 584]].map(([x, y], i) => (
          <Txt key={i} x={x} y={y + 16} start={s10b + i * 4} size={52} fill={VIO}>10</Txt>
        ))}
      </Svg>
      <EqSplit x={1100} y={190} parts={[[T`10 + 10 + 16 =`, wf(scene, 1, 'ten plus ten')], [T`36`, wf(scene, 1, 'thirty-six')]]} />
      <EqSplit x={1100} y={285} parts={[[T`36 \times 2 =`, wf(scene, 1, 'two of them')], [T`72`, wf(scene, 1, 'seventy-two')]]} />
      <EqSplit x={1100} y={420} parts={[[T`10 + 10 + 12 =`, wf(scene, 3, 'ten plus ten')], [T`32`, wf(scene, 3, 'thirty-two')]]} />
      <EqSplit x={1100} y={515} parts={[[T`32 \times 2 =`, wf(scene, 3, 'two of them')], [T`64`, wf(scene, 3, 'sixty-four')]]} />
      <EqSplit x={1100} y={640} size={72} parts={[[T`72 + 64 =`, L5 + 4], [<Sw key="a" at={ans} a={T`?`} b={T`136`} size={72} />, L5 + 40]]} />
      <Choices5 x={850} y={766} greenAt={wf(scene, 5, 'choice c')} />
      <Confetti x={1560} y={680} start={ans} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const end = lineEnd(scene, 5);
  const ans = L6 + 2;
  const sEdge = wf(scene, 0, "sheet's"), sCut = wf(scene, 0, 'cut');
  // fanned layers (L3), then collapse (L4) and the diagonal splits in two strips
  const fan = ease(f, L3 + 10, 20) * (1 - ease(f, L4, 16));
  const split = ease(f, wf(scene, 3, 'each side'), 20);
  const ox = 100, oy = 740, w = 480, h = 360;
  const layers = [3, 2, 1, 0].map((k) => (
    <g key={k} transform={`translate(${k * 16 * fan} ${-k * 16 * fan})`}>
      <rect x={ox} y={oy - h} width={w} height={h} fill="#fff" stroke={k === 0 ? 'none' : GRN} strokeWidth={5} opacity={k === 0 ? 0 : 0.9} />
      {k > 0 && <line x1={ox} y1={oy} x2={ox + w} y2={oy - h} stroke={VIO} strokeWidth={7} />}
    </g>
  ));
  const bw = ease(f, wf(scene, 1, 'once'), 20);
  const sc = 15.75;
  return (
    <>
      <Svg>
        <FoldFig ox={ox} oy={oy} w={w} h={h} cutAt={0} cutDur={1} lab={null} />
        {fan > 0.01 && <g opacity={fan}>{layers}</g>}
        {split > 0.02 && (
          <g>
            <rect x={ox} y={oy - h} width={w} height={h} fill="#fff" opacity={split * 0.0} />
            <line x1={ox - 10 * split * 0.6} y1={oy - 10 * split * 0.8} x2={ox + w - 10 * split * 0.6} y2={oy - h - 10 * split * 0.8} stroke={VIO} strokeWidth={9} opacity={split} />
            <line x1={ox + 10 * split * 0.6} y1={oy + 10 * split * 0.8} x2={ox + w + 10 * split * 0.6} y2={oy - h + 10 * split * 0.8} stroke={VIO} strokeWidth={9} opacity={split} />
          </g>
        )}
        <Txt x={310} y={512} start={wf(scene, 3, 'each side')} end={L5} size={50} fill={VIO}>piece</Txt>
        <Txt x={400} y={668} start={wf(scene, 3, 'each side')} end={L5} size={50} fill={VIO}>piece</Txt>
        <Txt x={390} y={250} start={wf(scene, 2, 'four layers')} end={L4} size={56} fill={GRN}>4 layers</Txt>
        <Txt x={ox + 214} y={oy - h / 2 - 54} start={wf(scene, 2, 'ten')} end={L4} size={52} fill={VIO}>10</Txt>
        {/* thumbnail of the unfolded sheet */}
        <Sheet cx={1690} cy={290} u={sc} start={0} borderColor={f >= sEdge ? GRN : FOLD} borderW={f >= sEdge ? 5 + 5 * bw : 3} cutOp={f >= sCut ? 1 : 0} cutW={5} foldOp={0.4} />
        {/* swatches */}
        <G from={sEdge}><line x1={710} y1={218} x2={800} y2={218} stroke={GRN} strokeWidth={14} strokeLinecap="round" /></G>
        <G from={sCut}><line x1={710} y1={306} x2={800} y2={306} stroke={VIO} strokeWidth={14} strokeLinecap="round" /></G>
      </Svg>
      <Label x={830} y={186} center={false} start={sEdge} size={54} weight={900} color={GRN}>sheet's edge</Label>
      <Label x={830} y={274} center={false} start={sCut} size={54} weight={900} color={VIO}>cut</Label>
      <Win from={0} to={L7}>
        <EqSplit x={700} y={380} parts={[[T`(16 + 12) \times 2 =`, wf(scene, 1, 'sixteen')], [T`56`, wf(scene, 1, 'fifty-six')]]} />
        <Chip x={1380} y={386} start={wf(scene, 1, 'once')} color={GRN} size={52}>× 1</Chip>
        <EqSplit x={700} y={470} parts={[[T`10 \times 4 =`, wf(scene, 2, 'ten')], [T`40`, wf(scene, 2, 'forty')]]} />
        <EqSplit x={700} y={560} parts={[[T`40 \times 2 =`, wf(scene, 3, 'counts twice')], [T`80`, wf(scene, 3, 'eighty')]]} />
        <Chip x={1380} y={566} start={wf(scene, 3, 'counts twice', 1)} color={VIO} size={52}>× 2</Chip>
        <EqSplit x={700} y={645} size={72} parts={[[T`56 + 80 =`, L5 + 4], [<Sw key="a" at={ans} a={T`?`} b={T`136`} size={72} />, L5 + 30]]} />
        <Choices5 x={850} y={766} greenAt={wf(scene, 5, 'again') - 30} />
        <Confetti x={1560} y={720} start={ans} seed={7} />
      </Win>
      <Win from={L7}>
        <Card x={700} y={410} w={1100} h={330} start={L7} color={GRN} />
        <Label x={1250} y={440} start={wf(scene, 6, 'when the pieces')} size={58} weight={900}>Pieces hard to picture?</Label>
        <Label x={1250} y={530} start={wf(scene, 6, 'count every')} size={58} weight={900} color={GRN}>Count every edge:</Label>
        <Label x={1250} y={620} start={wf(scene, 6, 'count every')} size={58} weight={900} color={VIO}>outer × 1, cut × 2</Label>
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const CARD = { x: 420, y: 160, w: 1440, h: 590 };
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const mini = (cx: number, cy: number, u: number, extra?: React.ReactNode) => (
    <Svg>
      <Sheet cx={cx} cy={cy} u={u} foldOp={0.5} />
      {extra}
    </Svg>
  );
  // B: four whole 8x6 rectangles slide into the 2x2 sheet
  const bs = ease(f, L[3] + 40, 40);
  const rx = (k: number) => 560 + k * 270;
  const tx = [700, 930, 700, 930];
  const ty = [370, 370, 542, 542];
  const flipX = [-1, 1, -1, 1];
  const flipY = [1, 1, -1, -1];
  const bc = wf(scene, 3, 'cut');
  return (
    <>
      {/* A */}
      <Win from={0} to={L[2]}>
        <Card x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} start={0} />
        <Label x={460} y={180} center={false} start={wf(scene, 0, 'ninety-six')} size={64} color={RED} weight={900}>A · 96</Label>
        <EqSplit x={460} y={290} parts={[[T`56`, wf(scene, 0, 'fifty-six')], [T`{}+ 40 =`, wf(scene, 0, 'forty')], [T`96`, wf(scene, 0, 'forty', 0, 14)]]} />
        <Label x={460} y={400} center={false} w={640} start={wf(scene, 0, 'only once')} end={L[1]} size={52} weight={800} color={RED}>each cut line counted only once</Label>
        <Label x={460} y={400} center={false} w={640} start={wf(scene, 1, 'two pieces')} size={52} weight={800} color={GRN}>cut edge borders 2 pieces: × 2</Label>
        {mini(1480, 480, 22.5, (
          <G from={wf(scene, 1, 'two pieces')}>
            {[-1, 1].map((s) => (
              <g key={s} stroke={VIO} strokeWidth={9} opacity={0.55 + 0.45 * Math.abs(Math.sin((f - L[1]) / 8))}>
                <line x1={1480 - 8 * 22.5 + s * 9} y1={480 - 6 * 22.5 - s * 9} x2={1480 + 8 * 22.5 + s * 9} y2={480 + 6 * 22.5 - s * 9} />
                <line x1={1480 - 8 * 22.5 + s * 9} y1={480 + 6 * 22.5 + s * 9} x2={1480 + 8 * 22.5 + s * 9} y2={480 - 6 * 22.5 + s * 9} />
              </g>
            ))}
          </G>
        ))}
      </Win>
      {/* B */}
      <Win from={L[2]} to={L[4]}>
        <Card x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} start={L[2]} />
        <Label x={460} y={180} center={false} start={wf(scene, 2, 'one hundred twelve')} size={64} color={RED} weight={900}>B · 112</Label>
        <EqSplit x={460} y={270} parts={[[T`4 \times`, wf(scene, 2, 'four whole')], [T`28 =`, wf(scene, 2, 'twenty-eight')], [T`112`, wf(scene, 2, 'twenty-eight', 0, 16)]]} />
        <Svg>
          {[0, 1, 2, 3].map((k) => {
            const sx = rx(k), sy = 440;
            const px = sx + (tx[k] - sx) * bs, py = sy + (ty[k] - sy) * bs;
            const show = f >= wf(scene, 2, 'four whole') + k * 6;
            const cutP = ease(f, bc, 20);
            return show ? (
              <g key={k} transform={`translate(${px} ${py})`}>
                <rect x={0} y={0} width={230} height={172} fill="#fff" stroke={bs >= 0.9 ? FOLD : GRN} strokeWidth={6} strokeDasharray={bs >= 0.9 ? '18 12' : undefined} />
                {cutP > 0 && <line x1={flipX[k] > 0 ? 0 : 230} y1={flipY[k] > 0 ? 172 : 0} x2={(flipX[k] > 0 ? 0 : 230) + flipX[k] * 230 * cutP} y2={(flipY[k] > 0 ? 172 : 0) - flipY[k] * 172 * cutP} stroke={VIO} strokeWidth={8} strokeLinecap="round" />}
                {bs < 0.1 && <text x={115} y={104} fontSize={48} fontWeight={900} fill={C.ink} textAnchor="middle" opacity={1 - bs * 10}>8 × 6</text>}
              </g>
            ) : null;
          })}
          {bs >= 0.9 && <rect x={700} y={370} width={460} height={344} fill="none" stroke={GRN} strokeWidth={6} />}
        </Svg>
        <Label x={1230} y={460} center={false} w={580} start={wf(scene, 3, 'still joined')} size={52} weight={800} color={RED}>still joined along the folds</Label>
      </Win>
      {/* D */}
      <Win from={L[4]} to={L[6]}>
        <Card x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} start={L[4]} />
        <Label x={460} y={180} center={false} start={wf(scene, 4, 'one hundred fifty-two')} size={64} color={RED} weight={900}>D · 152</Label>
        <EqSplit x={460} y={290} parts={[[T`136`, wf(scene, 4, 'answer')], [T`{}+ 16 =`, wf(scene, 4, 'sixteen')], [T`152`, wf(scene, 4, 'answer', 0, 14)]]} />
        {mini(1500, 480, 22.5, (
          <G from={wf(scene, 5, 'long fold')}>
            <line x1={1500 - 8 * 22.5} y1={480} x2={1500 + 8 * 22.5} y2={480} stroke={FOLD} strokeWidth={16} opacity={0.5 + 0.5 * Math.abs(Math.sin((f - L[5]) / 10))} />
            <line x1={1500 - 60} y1={480 - 60} x2={1500 + 60} y2={480 + 60} stroke={RED} strokeWidth={12} strokeLinecap="round" />
            <line x1={1500 - 60} y1={480 + 60} x2={1500 + 60} y2={480 - 60} stroke={RED} strokeWidth={12} strokeLinecap="round" />
            <text x={1500 + 8 * 22.5 + 24} y={496} fontSize={52} fontWeight={900} fill={C.ink} textAnchor="start">16</text>
          </G>
        ))}
        <Label x={460} y={420} center={false} w={640} start={wf(scene, 5, 'isn\'t')} size={56} weight={900} color={RED}>a fold isn't an edge</Label>
      </Win>
      {/* E */}
      <Win from={L[6]}>
        <Card x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} start={L[6]} />
        <Label x={460} y={180} center={false} start={wf(scene, 6, 'seventy-six')} size={64} color={RED} weight={900}>E · 176</Label>
        <Label x={460} y={310} center={false} start={wf(scene, 7, 'three times')} size={64} weight={900} color={RED}>cut × 3 → 176</Label>
        <Chip x={460} y={450} start={wf(scene, 7, 'twice')} color={OK} size={64}>× 2</Chip>
      </Win>
      <Choices5 x={925} y={766} red={[L[1] - 6, L[3] - 4, INF, wf(scene, 5, 'isn\'t'), L[7] + wf(scene, 7, 'three times') - L[7]]} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const ans = L5 + 2;
  const th = wf(scene, 0, 'thirteen');
  return (
    <>
      <Svg>
        <FoldFig ox={110} oy={470} w={480} h={200} cutAt={0} cutDur={1} lab={['12', '5']} />
        <Txt x={330} y={330} start={th} size={56} fill={VIO}>13</Txt>
        <Sheet cx={290} cy={690} u={12} W={24} H={10} start={L2} borderColor={f >= L2 ? GRN : FOLD} borderW={8} cutOp={f >= L3 ? 1 : 0} foldOp={0.3} cutW={5} />
        <Txt x={290} y={790} start={wf(scene, 1, 'twenty-four')} size={52}>24</Txt>
        <Txt x={96} y={706} start={wf(scene, 1, 'ten')} size={52}>10</Txt>
      </Svg>
      <EqSplit x={700} y={190} parts={[[T`12^2 + 5^2`, wf(scene, 0, 'twelve by five')]]} />
      <EqSplit x={700} y={285} parts={[[T`144`, wf(scene, 0, 'forty-four')], [T`{}+ 25 =`, wf(scene, 0, 'twenty-five')], [T`169`, wf(scene, 0, 'sixty-nine')]]} />
      <EqSplit x={700} y={380} parts={[[T`\sqrt{169} =`, wf(scene, 0, 'square root')], [T`13`, th]]} />
      <EqSplit x={1250} y={190} parts={[[T`(24 + 10) \times 2 =`, wf(scene, 1, 'twenty-four')], [T`68`, wf(scene, 1, 'sixty-eight')]]} />
      <EqSplit x={1250} y={285} parts={[[T`13 \times 4 =`, wf(scene, 2, 'four layers')], [T`52`, wf(scene, 2, 'fifty-two')]]} />
      <EqSplit x={1250} y={380} parts={[[T`52 \times 2 =`, wf(scene, 2, 'twice')], [T`104`, wf(scene, 2, 'four', 0, 0, 1)]]} />
      <EqSplit x={960} y={560} size={80} center parts={[[T`68 + 104 =`, L4 + 4], [<Sw key="a" at={ans} a={T`?`} b={T`172`} size={80} />, L4 + 30]]} />
      <Confetti x={1400} y={600} start={ans} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Win from={0} to={L2}>
        <Card x={240} y={200} w={1440} h={240} start={wf(scene, 0, 'a cut edge')} color={VIO} />
        <Card x={240} y={500} w={1440} h={240} start={wf(scene, 0, 'sheet\'s')} color={GRN} />
        <Svg>
          <G from={wf(scene, 0, 'a cut edge')}>
            <line x1={310} y1={290} x2={420} y2={270} stroke={VIO} strokeWidth={12} strokeLinecap="round" />
            <line x1={310} y1={350} x2={420} y2={330} stroke={VIO} strokeWidth={12} strokeLinecap="round" />
          </G>
          <G from={wf(scene, 0, 'sheet\'s')}>
            <rect x={310} y={560} width={110} height={80} fill="#fff" stroke={GRN} strokeWidth={12} />
          </G>
        </Svg>
        <Label x={480} y={250} center={false} start={wf(scene, 0, 'a cut edge')} size={58} weight={900} color={VIO}>Cut edge: borders 2 pieces,</Label>
        <Label x={480} y={330} center={false} start={wf(scene, 0, 'so count')} size={58} weight={900} color={VIO}>count it twice</Label>
        <Label x={480} y={550} center={false} start={wf(scene, 0, 'sheet\'s')} size={58} weight={900} color={GRN}>Sheet's edge: it borders</Label>
        <Label x={480} y={630} center={false} start={wf(scene, 0, 'counts once')} size={58} weight={900} color={GRN}>1 piece, count it once</Label>
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Enjoy the edges!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-cut': Cut,
  'sol1-open': Open,
  'sol1-pieces': Pieces,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the folded rectangle, big. No unfolded sheet, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Add Every', <span key="u" style={{ color: RED }}>Edge?</span>]}>
    <svg width={660} height={560} viewBox="0 0 660 560" fontFamily={NUNITO}>
      <rect x={60} y={150} width={500} height={312} fill="#fff" />
      <path d="M 60 150 L 560 150 L 560 462" fill="none" stroke={GRN} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
      <path d="M 60 150 L 60 462 L 560 462" fill="none" stroke={FOLD} strokeWidth={12} strokeDasharray="24 14" />
      <line x1={60} y1={462} x2={560} y2={150} stroke={VIO} strokeWidth={16} strokeLinecap="round" />
      <circle cx={60} cy={462} r={15} fill={C.ink} />
      <text x={540} y={128} fontSize={64} fill={VIO} fontWeight={900}>✂</text>
      <text x={310} y={535} fontSize={72} fontWeight={900} fill={C.ink} textAnchor="middle">8</text>
      <text x={585} y={330} fontSize={72} fontWeight={900} fill={C.ink} textAnchor="start">6</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
