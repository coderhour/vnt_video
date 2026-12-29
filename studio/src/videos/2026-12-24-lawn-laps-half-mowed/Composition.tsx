import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-lawn-laps-half-mowed';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const INK = C.ink;
const GRASS = '#79c95a'; // tall grass
const GRASS_D = '#3f9a35';
const MOWN = '#e2f4cf'; // mowed
const MOWN_L = '#b5df97';
const AREA = 'rgba(123,97,255,0.55)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase is not spoken. */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; plate?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, plate = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, ...(plate ? { background: '#fff', borderRadius: 14, padding: '0 12px' } : {}), fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 84, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size * 0.58), fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

// ---------- the lawn ----------
/** The lawn (x, y, w, h px), tall grass with the outer `inset` laps (each `s` px wide) mowed; `outline` = opacity of a purple outline round the patch left. */
const Lawn: React.FC<{ x: number; y: number; w: number; h: number; s: number; inset?: number; outline?: number; opacity?: number }> = ({ x, y, w, h, s, inset = 0, outline = 0, opacity = 1 }) => {
  const n = Math.max(0, inset);
  const i = n * s;
  const ix = x + i, iy = y + i, iw = Math.max(0, w - 2 * i), ih = Math.max(0, h - 2 * i);
  const lines = Array.from({ length: Math.floor(n + 1e-6) }, (_, k) => k + 1).filter((k) => k < n - 1e-6 || k === Math.floor(n + 1e-6));
  return (
    <Svg>
      <g opacity={opacity}>
        <rect x={x} y={y} width={w} height={h} rx={6} fill={GRASS} stroke={GRASS_D} strokeWidth={6} />
        {i > 0 && <path d={`M${x},${y}H${x + w}V${y + h}H${x}Z M${ix},${iy}H${ix + iw}V${iy + ih}H${ix}Z`} fill={MOWN} fillRule="evenodd" />}
        {lines.map((k) => <rect key={k} x={x + (k - 1) * s} y={y + (k - 1) * s} width={w - 2 * (k - 1) * s} height={h - 2 * (k - 1) * s} fill="none" stroke={MOWN_L} strokeWidth={3} />)}
        <rect x={x} y={y} width={w} height={h} rx={6} fill="none" stroke={GRASS_D} strokeWidth={6} />
        {outline > 0 && iw > 0 && <rect x={ix} y={iy} width={iw} height={ih} fill="none" stroke={VIO} strokeWidth={9} opacity={outline} strokeDasharray="22 12" />}
      </g>
    </Svg>
  );
};

/** A little mower, heading along +x before `rot` (degrees). */
const Mower: React.FC<{ x: number; y: number; rot: number; k?: number }> = ({ x, y, rot, k = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
    <path d="M-30 0 L-62 -14" stroke="#555" strokeWidth={6} strokeLinecap="round" />
    <rect x={-34} y={-18} width={64} height={36} rx={10} fill={RED} stroke="#fff" strokeWidth={4} />
    <rect x={8} y={-12} width={16} height={24} rx={5} fill="#fff" opacity={0.85} />
    {[-24, 18].map((wx) => [-21, 21].map((wy) => <rect key={`${wx}${wy}`} x={wx - 8} y={wy - 4} width={16} height={8} rx={3} fill="#333" />))}
  </g>
);

/** Position and heading of the mower after fraction p of one clockwise lap round the centre line of the outer strip. */
const mowerAt = (x: number, y: number, w: number, h: number, s: number, p: number) => {
  const a = x + s / 2, b = y + s / 2, W = w - s, H = h - s;
  const L = 2 * (W + H);
  let d = p * L;
  if (d <= W) return { px: a + d, py: b, rot: 0 };
  d -= W;
  if (d <= H) return { px: a + W, py: b + d, rot: 90 };
  d -= H;
  if (d <= W) return { px: a + W - d, py: b + H, rot: 180 };
  d -= W;
  return { px: a, py: b + H - d, rot: 270 };
};
/** The mowed outer strip drawn up to fraction p of a lap. */
const StripTrail: React.FC<{ x: number; y: number; w: number; h: number; s: number; p: number }> = ({ x, y, w, h, s, p }) => (
  <path d={`M${x + s / 2},${y + s / 2} H${x + w - s / 2} V${y + h - s / 2} H${x + s / 2} Z`} fill="none" stroke={MOWN} strokeWidth={s} strokeLinejoin="miter" pathLength={1} strokeDasharray={`${p} 2`} />
);

// ---------- question card and the five value chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; start?: number }> = ({ x = 60, y = 300, w, sz, m1 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Sam mows a lawn that is 30 m by 20 m. He goes around the edge in laps, and each lap mows a strip 1 m wide all the way around what is left. What is the fewest laps he needs to {mk(m1, 'mow at least half')} of the lawn?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['2', '3', '4', '5', '6'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.1, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tHalf = wf(scene, 0, 'half');
  const X = 150, Y = 190, W = 1000, H = 560, S = 45;
  const p = interpolate(f, [10, Math.max(60, scene.frames - 26)], [0, 1], clamp);
  const m = mowerAt(X, Y, W, H, S, p);
  return (
    <>
      <Svg>
        <rect x={X} y={Y} width={W} height={H} rx={6} fill={GRASS} stroke={GRASS_D} strokeWidth={6} />
        <StripTrail x={X} y={Y} w={W} h={H} s={S} p={p} />
        <rect x={X} y={Y} width={W} height={H} rx={6} fill="none" stroke={GRASS_D} strokeWidth={6} />
        <Mower x={m.px} y={m.py} rot={m.rot} />
      </Svg>
      <Chip x={1230} y={420} start={tHalf} color={VIO} soft size={72}>Half done?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tStrip = wf(scene, 2, 'strip');
  const X = 150, Y = 190, W = 700, H = 392, S = 31;
  const pulses = ['two', 'three', 'four', 'five', 'six'].map((w) => wf(scene, 4, w));
  const tOne = wf(scene, 2, 'one meter');
  return (
    <>
      <Lawn x={X} y={Y} w={W} h={H} s={S} inset={ease(f, tStrip, 22)} />
      <Label x={X + W / 2} y={Y + 46} start={wf(scene, 1, 'thirty')} size={52} color={INK}>30 m</Label>
      <Label x={X + 48} y={Y + H / 2 - 20} center={false} start={wf(scene, 1, 'twenty')} size={52} color={INK}>20 m</Label>
      <Label x={X - 62} y={Y + H / 2 - 60} start={tOne} size={52} color={VIO}>1 m</Label>
      <Label x={X + W / 2} y={Y + H + 14} start={0} size={48} weight={600} color={C.muted}>not to scale</Label>
      <QCard x={900} y={150} w={960} sz={48} start={0} m1={wf(scene, 3, 'at least half')} />
      <ChoiceRow x={60} y={690} size={56} pulses={pulses} start={0} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tOut = wf(scene, 0, 'tall');
  const tHalf = wf(scene, 1, 'half');
  const X = 1200, Y = 410, W = 640, H = 358, S = 29;
  const BX = 60, BW = 1000;
  return (
    <>
      <QCard w={1800} sz={48} y={135} />
      <ChoiceRow x={60} y={390} size={52} />
      <Lawn x={X} y={Y} w={W} h={H} s={S} inset={1} outline={ease(f, tOut, 14)} />
      <Label x={X + W / 2} y={Y + H / 2 - 28} start={tOut} size={52} color={INK}>tall grass left</Label>
      <Svg>
        {f >= tHalf - 4 && (
          <g opacity={ease(f, tHalf - 4, 10)}>
            <rect x={BX} y={600} width={BW} height={56} rx={28} fill="#e8eaf1" />
            <rect x={BX} y={600} width={BW * 0.5 * ease(f, tHalf, 22)} height={56} rx={28} fill={OK} />
            <line x1={BX + BW / 2} x2={BX + BW / 2} y1={580} y2={676} stroke={INK} strokeWidth={6} />
          </g>
        )}
      </Svg>
      <Label x={BX} y={690} center={false} start={tHalf} size={56} color={OK}>mowed: half or more</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={138} w={1240} sz={48} />
    <ChoiceRow x={60} y={560} size={48} />
    <Lawn x={900} y={540} w={400} h={224} s={18} inset={1} />
    <Label x={1100} y={560} start={0} size={48} color={INK}>30 m</Label>
    <Label x={932} y={640} center={false} start={0} size={48} color={INK}>20 m</Label>
      <Label x={1100} y={775} start={0} size={48} weight={600} color={C.muted}>not to scale</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: track what is left ----------
const LX = 60, LY = 200, PM = 30; // lawn origin, px per metre
const SolLeft: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3);
  const tRect = wf(scene, 0, 'rectangle');
  const e1 = sq(scene, 1, 'thirty twenty six hundred half three hundred');
  const tHalf = e1[4];
  const tL = wf(scene, 3, 'left'), tR = wf(scene, 3, 'right');
  const m1 = wf(scene, 3, 'one meter'), m2 = wf(scene, 3, 'one meter', 0, 0, 1);
  const tLen = wf(scene, 4, 'length'), tWid = wf(scene, 4, 'width');
  const tTop = wf(scene, 4, 'meter');
  const pl = ease(f, tL, 12), pr = ease(f, tR, 12), pt = ease(f, tWid + 6, 12), pb = ease(f, tWid + 6, 12);
  const px = LX + PM * pl, pw = 900 - PM * pl - PM * pr;
  const py = LY + PM * pt, ph = 600 - PM * pt - PM * pb;
  const sl = (t: number) => ease(f, t + 14, 20);
  const lab = (t: number) => (f >= L3 ? 0 : 1) * ease(f, t, 10);
  const piece = (x: number, y: number, w: number, h: number, t: number, dx: number, dy: number) => (
    f >= t && (
      <rect x={x + dx * sl(t)} y={y + dy * sl(t)} width={w} height={h} fill={MOWN} stroke={MOWN_L} strokeWidth={4} opacity={(Math.min(1, pop(f, t))) * (1 - sl(t))} />
    )
  );
  const halfO = ease(f, tHalf, 10) * (1 - ease(f, L3 - 8, 8));
  return (
    <>
      <Svg>
        <rect x={LX} y={LY} width={900} height={600} rx={6} fill="none" stroke={GRASS_D} strokeWidth={4} strokeDasharray="14 10" />
        <rect x={px} y={py} width={pw} height={ph} fill={GRASS} stroke={GRASS_D} strokeWidth={5} />
        {piece(LX, LY, PM, 600, tL, -90, 0)}
        {piece(LX + 900 - PM, LY, PM, 600, tR, 90, 0)}
        {piece(LX + PM, LY, 840, PM, tWid + 6, 0, -90)}
        {piece(LX + PM, LY + 600 - PM, 840, PM, tWid + 6, 0, 90)}
        {f >= tRect && <rect x={LX - 6} y={LY - 6} width={912} height={612} fill="none" stroke={VIO} strokeWidth={9} opacity={ease(f, tRect, 12) * (1 - ease(f, L3 - 8, 8))} />}
        <g opacity={halfO}>
          <line x1={LX + 450} x2={LX + 450} y1={LY} y2={LY + 600} stroke={INK} strokeWidth={6} strokeDasharray="16 12" />
        </g>
      </Svg>
      <Label x={LX + 450} y={LY - 70} start={e1[0]} end={L3} size={52}>30 m</Label>
      <Label x={LX + 30} y={LY + 280} center={false} start={e1[1]} end={L3} size={52}>20 m</Label>
      <div style={{ opacity: halfO }}>
        <Label x={LX + 225} y={LY + 440} start={0} size={56} color={VIO} plate>300</Label>
        <Label x={LX + 675} y={LY + 440} start={0} size={56} color={VIO} plate>300</Label>
      </div>
      {/* right column */}
      <EqSplit x={1020} y={220} size={64} parts={[['30 \\times 20', e1[0]], ['=\\,600', e1[2]]]} end={L3} />
      <EqSplit x={1020} y={330} size={64} parts={[['600 \\div 2', e1[4]], ['=\\,300', e1[5]]]} end={L3} />
      <Chip x={1020} y={470} start={wf(scene, 2, 'three hundred')} color={OK} soft size={56}>left: 300 or less</Chip>
      {/* L4-L5: the strips come off */}
      <Label x={LX + 100} y={LY + 270} start={m1} end={tTop} size={50} color={VIO} plate>1 m</Label>
      <Label x={LX + 800} y={LY + 270} start={m2} end={tTop} size={50} color={VIO} plate>1 m</Label>
      <Label x={LX + 450} y={LY + 44} start={tTop} size={50} color={VIO} plate>1 m</Label>
      <Label x={LX + 450} y={LY + 600 - 100} start={tTop} size={50} color={VIO} plate>1 m</Label>
      <EqSplit x={1020} y={610} size={64} parts={[['30 - 2', tLen + 14]]} />
      <EqSplit x={1020} y={710} size={64} parts={[['20 - 2', wf(scene, 4, 'drops', 0, 0, 1)]]} />
      <div style={{ display: 'none' }}>{lab(0)}</div>
    </>
  );
};

// ---------- solution 1: lap by lap ----------
const SolLaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tF = [wf(scene, 0, 'first'), wf(scene, 1, 'second'), wf(scene, 2, 'third'), wf(scene, 3, 'one more')];
  const inset = tF.reduce((a, t) => a + ease(f, t, 26), 0);
  const w = [
    sq(scene, 0, 'twenty eight eighteen five hundred four'),
    sq(scene, 1, 'twenty six sixteen four hundred sixteen'),
    sq(scene, 2, 'twenty four fourteen three hundred thirty six'),
    sq(scene, 3, 'twenty two twelve two hundred sixty four'),
  ];
  const tex = [['28 \\times 18', '=\\,504'], ['26 \\times 16', '=\\,416'], ['24 \\times 14', '=\\,336'], ['22 \\times 12', '=\\,264']];
  const L5 = at(scene, 5);
  const tFour = wf(scene, 5, 'four');
  const end = lineEnd(scene, 5);
  const rowY = (i: number) => 250 + i * 88;
  const tMore = wf(scene, 2, 'more than half');
  const tUnder = wf(scene, 3, 'under');
  return (
    <>
      <Lawn x={LX} y={LY} w={900} h={600} s={PM} inset={inset} />
      <Label x={1000} y={170} center={false} start={tF[0] - 20} size={48} color={C.muted}>lap</Label>
      <Label x={1130} y={170} center={false} start={tF[0] - 20} size={48} color={C.muted}>left</Label>
      {tex.map(([a, b], i) => (
        <div key={i}>
          <Dot x={1040} y={rowY(i) + 34} value={String(i + 1)} start={tF[i]} color={VIO} size={74} />
          <EqSplit x={1130} y={rowY(i)} size={58} parts={[[a, w[i][0] + 2], [b, w[i][w[i].length - 3]]]} />
        </div>
      ))}
      <EqSplit x={1640} y={rowY(2)} size={56} parts={[['>\\,300', tMore]]} color={RED} />
      <EqSplit x={1640} y={rowY(3)} size={56} parts={[['<\\,300', tUnder]]} color={OK} />
      <ChoiceRow x={1000} y={745} size={48} start={at(scene, 4)} greenAt={tFour} />
      <Label x={1430} y={600} start={tFour} size={100} weight={900} color={OK}>4 laps</Label>
      {f >= L5 && <Confetti x={1430} y={640} start={tFour} seed={4} />}
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: add up the strips ----------
/** Ring k (0-based): four pieces, two long strips (violet) and two short ones between them (amber). */
const Ring: React.FC<{ k: number; tLong: number; tShort: number }> = ({ k, tLong, tShort }) => {
  const f = useCurrentFrame();
  const x = LX + k * PM, y = LY + k * PM, W = (30 - 2 * k) * PM, H = (20 - 2 * k) * PM;
  const o = (t: number) => ease(f, t, 10);
  return (
    <Svg>
      {f >= tLong - 1 && <rect x={x} y={y} width={W} height={PM} fill="#a08cff" stroke="#fff" strokeWidth={3} opacity={o(tLong)} />}
      {f >= tLong - 1 && <rect x={x} y={y + H - PM} width={W} height={PM} fill="#a08cff" stroke="#fff" strokeWidth={3} opacity={o(tLong)} />}
      {f >= tShort - 1 && <rect x={x} y={y + PM} width={PM} height={H - 2 * PM} fill="#f7bd5a" stroke="#fff" strokeWidth={3} opacity={o(tShort)} />}
      {f >= tShort - 1 && <rect x={x + W - PM} y={y + PM} width={PM} height={H - 2 * PM} fill="#f7bd5a" stroke="#fff" strokeWidth={3} opacity={o(tShort)} />}
    </Svg>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const tLong = wf(scene, 1, 'long'), tShort = wf(scene, 1, 'short');
  const t30 = wf(scene, 1, 'thirty'), t18 = wf(scene, 1, 'eighteen');
  const s2 = sq(scene, 2, 'sixty thirty six ninety six');
  const tNext = wf(scene, 3, 'next');
  const e3 = sq(scene, 3, 'eight eighty eight', 'two meters');
  const tTwo = wf(scene, 3, 'two meters');
  const e4a = sq(scene, 4, 'eight eighty'), e4b = sq(scene, 4, 'then seventy two');
  const t3 = wf(scene, 4, 'eighty');
  const s5 = sq(scene, 5, 'ninety six eighty eight eighty two hundred sixty four');
  const s6 = sq(scene, 6, 'seventy two three hundred thirty six');
  const tPast = wf(scene, 6, 'past half');
  const t4 = wf(scene, 6, 'fourth');
  const BX = 1000, BWd = 800, BY = 640; // bar for 0..600 square metres
  const bar = interpolate(f, [s5[8] - 4, s5[8] + 26, s6[4] - 4, s6[4] + 30], [0, 264, 264, 336], clamp);
  const xs = (v: number) => BX + (v / 600) * BWd;
  return (
    <>
      <Lawn x={LX} y={LY} w={900} h={600} s={PM} inset={0} />
      <Ring k={0} tLong={tLong} tShort={tShort} />
      <Ring k={1} tLong={tNext} tShort={tNext} />
      <Ring k={2} tLong={t3} tShort={t3} />
      <Ring k={3} tLong={t4} tShort={t4} />
      <Win from={t30} to={L[3]}>
        <Label x={LX + 450} y={LY + 38} start={t30} size={50} color={VIO} plate>30</Label>
        <Label x={LX + 450} y={LY + 600 - 98} start={t30} size={50} color={VIO} plate>30</Label>
        <Label x={LX + 86} y={LY + 270} start={t18} size={50} color="#c77d00" plate>18</Label>
        <Label x={LX + 814} y={LY + 270} start={t18} size={50} color="#c77d00" plate>18</Label>
      </Win>
      <Win from={tTwo} to={L[4]}>
        <Label x={LX + 450} y={LY + 70} start={tTwo} size={50} color={RED} plate>−2</Label>
        <Label x={LX + 450} y={LY + 600 - 130} start={tTwo} size={50} color={RED} plate>−2</Label>
        <Label x={LX + 118} y={LY + 270} start={tTwo} size={50} color={RED} plate>−2</Label>
        <Label x={LX + 782} y={LY + 270} start={tTwo} size={50} color={RED} plate>−2</Label>
      </Win>
      {/* L3 */}
      <Win from={s2[0] - 6} to={L[3]}>
        <EqSplit x={1020} y={230} size={60} parts={[['30 + 30', s2[0] - 4], ['=\\,60', s2[0]]]} />
        <EqSplit x={1020} y={340} size={60} parts={[['18 + 18', s2[1] - 4], ['=\\,36', s2[2]]]} />
        <EqSplit x={1020} y={470} size={64} parts={[['60 + 36', s2[2] + 2], ['=\\,96', s2[4]]]} lastColor={OK} />
      </Win>
      {/* L4-L5 */}
      <Win from={e3[0] - 6} to={L[5]}>
        <EqSplit x={1020} y={230} size={60} parts={[['96 - 8', e3[0]], ['=\\,88', e3[1]]]} />
        <EqSplit x={1020} y={340} size={60} parts={[['88 - 8', e4a[0]], ['=\\,80', e4a[1]]]} />
        <EqSplit x={1020} y={450} size={60} parts={[['80 - 8', e4b[0]], ['=\\,72', e4b[2]]]} />
      </Win>
      {/* L6-L7 */}
      <EqSplit x={984} y={230} size={60} parts={[['96 + 88 + 80', s5[0]], ['=\\,264', s5[8]]]} end={INF} />
      <Chip x={1630} y={222} start={s5[8] + 8} color={OK} soft size={52}>mowed</Chip>
      <EqSplit x={984} y={340} size={60} parts={[['264 + 72', s6[0]], ['=\\,336', s6[4]]]} lastColor={OK} />
      <Chip x={1630} y={332} start={s6[4] + 8} color={OK} soft size={52}>mowed</Chip>
      {f >= s5[8] - 6 && (
        <Svg>
          <g opacity={ease(f, s5[8] - 6, 10)}>
            <rect x={BX} y={BY} width={BWd} height={52} rx={26} fill="#e8eaf1" />
            <rect x={BX} y={BY} width={Math.max(10, (bar / 600) * BWd)} height={52} rx={26} fill={bar > 300 ? OK : AREA} />
            <line x1={xs(300)} x2={xs(300)} y1={BY - 24} y2={BY + 76} stroke={INK} strokeWidth={6} />
          </g>
        </Svg>
      )}
      <Label x={xs(300)} y={BY - 84} start={s5[8] - 6} size={50} color={INK}>half: 300</Label>
      <Label x={xs(300)} y={BY + 84} start={wf(scene, 5, 'not half')} end={tPast} size={50} color={RED}>not half yet</Label>
      <Label x={xs(300)} y={BY + 84} start={tPast} size={50} color={OK}>past half</Label>
      <div style={{ display: 'none' }}>{L[0] + L[1] + L[2]}</div>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ from: number; to: number; letter: string; value: string; strike: number; children?: React.ReactNode }> = ({ from, to, letter, value, strike, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 60, top: 140, width: 1800, height: 688, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: 100, top: 170, borderRadius: 18, border: `5px solid ${RED}`, padding: '2px 22px', fontSize: 60, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>
        <span style={{ fontSize: 48, marginRight: 14 }}>{letter}</span>{value}
      </div>
      <Strike x={90} y={216} w={160} start={strike} />
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  // A
  const a = sq(scene, 0, 'four hundred sixteen six hundred');
  const tNot = wf(scene, 0, 'not half');
  const BXa = 150, PXa = 2.5, BYa = 470;
  // B
  const tEdge = wf(scene, 1, 'edge'), tHun = wf(scene, 1, 'one hundred'), tEvery = wf(scene, 1, 'every lap');
  const tCorner = wf(scene, 2, 'corner'), tTwice = wf(scene, 2, 'twice');
  const tThree = wf(scene, 2, 'three laps');
  const b264 = sq(scene, 2, 'two hundred sixty four');
  const fl = (t: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 22)));
  const flash = Math.max(fl(tCorner), fl(tCorner + 26));
  // D
  const tTen = wf(scene, 3, 'ten'), tHalfD = wf(scene, 3, 'half');
  const tOuter = wf(scene, 4, 'outer'), tLongest = wf(scene, 4, 'longest');
  // E
  const tSix = wf(scene, 5, 'six'), tPast = wf(scene, 5, 'past half'), tTwoL = wf(scene, 5, 'two laps');
  const LX2 = 110, LY2 = 290, PM2 = 25;
  return (
    <>
      <TCard from={L[0]} to={L[1]} letter="A" value="2" strike={tNot}>
        <Svg>
          {f >= a[2] && (
            <g opacity={ease(f, a[2] - 4, 10)}>
              <rect x={BXa} y={BYa} width={600 * PXa} height={60} rx={8} fill={GRASS} />
              <rect x={BXa} y={BYa} width={184 * PXa} height={60} rx={8} fill={MOWN} stroke={MOWN_L} strokeWidth={4} />
              <rect x={BXa} y={BYa} width={600 * PXa} height={60} rx={8} fill="none" stroke={GRASS_D} strokeWidth={5} />
            </g>
          )}
          {f >= tNot - 8 && <line x1={BXa + 300 * PXa} x2={BXa + 300 * PXa} y1={BYa - 30} y2={BYa + 90} stroke={INK} strokeWidth={6} opacity={ease(f, tNot - 8, 10)} />}
        </Svg>
        <Label x={BXa + (184 + 208) * PXa} y={BYa + 80} start={a[2]} size={52} color={RED} weight={900}>416 left</Label>
        <Label x={BXa + 92 * PXa} y={BYa + 80} start={a[2]} size={52} color="#4d8f2a">mowed</Label>
        <Label x={BXa + 600 * PXa} y={BYa - 100} start={a[4]} size={52} color={INK}>600</Label>
        <Label x={BXa + 300 * PXa} y={BYa - 100} start={tNot - 8} size={52} color={INK}>half</Label>
      </TCard>
      <TCard from={L[1]} to={L[3]} letter="B" value="3" strike={wf(scene, 2, 'but')}>
        <Lawn x={LX2} y={LY2} w={750} h={500} s={PM2} inset={ease(f, tThree, 40) * 3} />
        <Svg>
          {f >= tEdge && <rect x={LX2 - 8} y={LY2 - 8} width={766} height={516} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="20 12" opacity={ease(f, tEdge, 12) * (1 - ease(f, L[2] + 20, 10))} />}
          {flash > 0.02 && [[LX2, LY2], [LX2 + 750 - PM2, LY2], [LX2, LY2 + 500 - PM2], [LX2 + 750 - PM2, LY2 + 500 - PM2]].map(([cx, cy], i) => (
            <rect key={i} x={cx - 6 * flash} y={cy - 6 * flash} width={PM2 + 12 * flash} height={PM2 + 12 * flash} fill={RED} fillOpacity={0.35 * flash} stroke={RED} strokeWidth={7} opacity={flash} />
          ))}
        </Svg>
        <EqSplit x={960} y={320} size={64} parts={[['\\text{edge}', tEdge], ['=\\,100\\ \\text{m}', tHun]]} end={L[2]} />
        <Chip x={960} y={440} start={tEvery} end={L[2]} color={RED} soft size={52}>each lap: 100</Chip>
        <Label x={1330} y={330} start={tCorner} size={52} color={RED}>corners counted twice</Label>
        <Label x={1330} y={405} start={tTwice} end={INF} size={52} color={RED} weight={700}>and laps get shorter</Label>
        <Chip x={960} y={550} start={wf(scene, 1, 'mows')} color={RED} soft size={52}>3 laps: 300?</Chip>
        <Chip x={960} y={665} start={b264[2]} color={OK} soft size={56}>3 laps: 264 mowed</Chip>
      </TCard>
      <TCard from={L[3]} to={L[5]} letter="D" value="5" strike={L[4] + 4}>
        <Win from={tTen} to={L[4]}>
          {Array.from({ length: 10 }, (_, i) => (
            <Dot key={i} x={190 + i * 170} y={380} value={String(i + 1)} start={tTen + i * 3} color={f >= tHalfD && i < 5 ? VIO : '#b8bfd0'} size={90} />
          ))}
          <Label x={190} y={450} center={false} start={tTen + 30} size={52} color={INK}>10 laps cover the lawn</Label>
        </Win>
        <EqSplit x={760} y={690} size={64} parts={[['10 \\div 2', tHalfD], ['=\\,5', tHalfD + 12]]} />
        <Win from={tOuter} to={INF}>
          {[96, 88, 80].map((v, i) => (
            <div key={v}>
              <div style={{ position: 'absolute', left: 150, top: 300 + i * 100, width: v * 12 * ease(f, tOuter + i * 10, 16), height: 70, borderRadius: 14, background: AREA, opacity: ease(f, tOuter + i * 10, 6) }} />
              <Label x={170} y={306 + i * 100} center={false} start={tOuter + i * 10 + 6} size={52} color={INK} weight={900}>{String(v)}</Label>
            </div>
          ))}
          <Label x={150} y={600} center={false} start={tOuter + 30} size={64} color={INK}>⋮</Label>
          <Label x={1340} y={430} start={tLongest} size={56} color={RED} center={false}>shorter every lap</Label>
        </Win>
      </TCard>
      <TCard from={L[5]} to={INF} letter="E" value="6" strike={tTwoL}>
        {Array.from({ length: 6 }, (_, i) => (
          <Dot key={i} x={250 + i * 280} y={470} value={String(i + 1)} start={tSix - 14 + i * 3} color={i === 3 && f >= tPast ? OK : i > 3 && f >= tTwoL ? RED : '#b8bfd0'} size={110} />
        ))}
        <Chip x={250 + 3 * 280} y={310} center start={tPast} color={OK} soft size={52}>past half</Chip>
        <Chip x={250 + 4.5 * 280} y={580} center start={tTwoL} color={RED} soft size={52}>2 too many</Chip>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const VX = 60, VY = 230, VW = 900, VH = 520, VS = 45;
const VCard: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A sports field is 40 m by 30 m. Each lap mows a strip 1 m wide. What is the fewest laps to mow at least half of the field?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Lawn x={VX} y={VY} w={VW} h={VH} s={VS} inset={ease(f, wf(scene, 0, 'strip'), 22)} />
      <Label x={VX + VW / 2} y={VY + 60} start={wf(scene, 0, 'forty')} size={52}>40 m</Label>
      <Label x={VX + 70} y={VY + VH / 2 - 20} center={false} start={wf(scene, 0, 'thirty')} size={52}>30 m</Label>
      <Label x={VX + VW / 2} y={VY + VH + 14} start={0} size={48} weight={600} color={C.muted}>not to scale</Label>
      <VCard x={1010} y={230} w={850} sz={48} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={138} w={1240} sz={48} />
    <Lawn x={380} y={470} w={540} h={312} s={24} inset={1} />
      <Label x={1100} y={600} start={0} size={48} weight={600} color={C.muted}>not to scale</Label>
    <Label x={650} y={500} start={0} size={48}>40 m</Label>
    <Label x={420} y={610} center={false} start={0} size={48}>30 m</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3);
  const PMv = 18, X = 60, Y = 200;
  const e0 = sq(scene, 0, 'forty thirty twelve hundred six hundred');
  const tEach = wf(scene, 1, 'each'), tFour = wf(scene, 1, 'four laps');
  const e1 = sq(scene, 1, 'thirty two twenty two');
  const e2 = sq(scene, 2, 'seven hundred four');
  const e3 = sq(scene, 3, 'thirty twenty six hundred');
  const tHalf = wf(scene, 3, 'exactly half');
  const tFive = wf(scene, 5, 'five');
  const inset = interpolate(f, [tEach, tFour + 10], [0, 4], clamp) + ease(f, wf(scene, 3, 'next'), 24);
  return (
    <>
      <Lawn x={X} y={Y} w={40 * PMv} h={30 * PMv} s={PMv} inset={inset} />
      <EqSplit x={860} y={210} size={60} parts={[['40 \\times 30', e0[0]], ['=\\,1200', e0[3]]]} />
      <Chip x={860} y={310} start={e0[5]} color={VIO} soft size={52}>left: 600 or less</Chip>
      <EqSplit x={860} y={430} size={60} parts={[['32 \\times 22', e1[0]], ['=\\,704', e2[0]]]} lastColor={RED} />
      <Chip x={1420} y={422} start={tFour} color={VIO} soft size={52}>after 4 laps</Chip>
      <EqSplit x={860} y={540} size={60} parts={[['30 \\times 20', e3[0]], ['=\\,600', e3[2]]]} lastColor={OK} />
      <Chip x={1420} y={532} start={tHalf} color={OK} size={52}>exactly half</Chip>
      <Chip x={860} y={690} start={tFive} color={OK} size={90}>5 laps</Chip>
      {f >= tFive && <Confetti x={1180} y={730} start={tFive} seed={9} />}
      <Chime start={lineEnd(scene, 5)} />
      <div style={{ display: 'none' }}>{L3}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const tB = wf(scene, 0, 'border');
  const inset = interpolate(f, [tB, tB + 140], [0, 4], clamp);
  const tMeter = wf(scene, 1, 'meter'), tDrops = wf(scene, 1, 'drops');
  return (
    <>
      <Win from={0} to={L1}>
        <Lawn x={460} y={190} w={1000} h={560} s={45} inset={inset} />
      </Win>
      <Win from={L1} to={INF}>
        <Svg>
          <rect x={460} y={420} width={1000} height={90} rx={10} fill={MOWN_L} />
          <rect x={460 + 110} y={420} width={780} height={90} fill={GRASS} />
          <rect x={460} y={420} width={1000} height={90} rx={10} fill="none" stroke={GRASS_D} strokeWidth={6} />
        </Svg>
        <Label x={460 + 55} y={340} start={tMeter} size={52} color={VIO}>1 m</Label>
        <Label x={1460 - 55} y={340} start={tMeter + 10} size={52} color={VIO}>1 m</Label>
        <Label x={960} y={560} start={tDrops} size={96} weight={900} color={RED}>−2</Label>
        <Label x={960} y={680} start={tDrops} size={56} color={INK}>each side</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Mow neatly!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-left': SolLeft,
  'sol1-laps': SolLaps,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the lawn with ONE strip mowed and the mower on it. No answer.
export const Thumb: React.FC = () => {
  const X = 20, Y = 20, W = 600, H = 400, S = 46;
  const m = mowerAt(X, Y, W, H, S, 0.2);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="u" style={{ color: RED }}>Laps?</span>]}>
      <svg width={640} height={440} viewBox="0 0 640 440">
        <rect x={X} y={Y} width={W} height={H} rx={8} fill={GRASS} stroke={GRASS_D} strokeWidth={7} />
        <path d={`M${X},${Y} H${X + W} V${Y + H} H${X} Z M${X + S},${Y + S} H${X + W - S} V${Y + H - S} H${X + S} Z`} fill={MOWN} fillRule="evenodd" />
        <rect x={X} y={Y} width={W} height={H} rx={8} fill="none" stroke={GRASS_D} strokeWidth={7} />
        <Mower x={m.px} y={m.py} rot={m.rot} k={1.1} />
        <text x={X + W / 2} y={Y + 118} textAnchor="middle" fontSize={78} fontWeight={900} fill={INK}>30 m</text>
        <text x={X + 80} y={Y + H / 2 + 28} fontSize={78} fontWeight={900} fill={INK}>20 m</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
