import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage, Poly, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-polygon-unequal-angles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const GRN_S = 'rgba(12, 194, 129, 0.16)';
const OK = C.green;
const VIO = C.violet;
const VIO_S = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const MUT = C.muted;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (0-based; word timing, words.json). Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry ----------
const A_PTS: Pt[] = [[817, 790], [979, 790], [1133, 737], [1238, 612], [1285, 457], [1235, 302], [1120, 187], [958, 170], [801, 212], [692, 333], [635, 521], [694, 683]];
const A_INT = [139, 161, 149, 157, 145, 153, 141, 159, 147, 155, 143, 151];
// 7-sided example for the variant (verify.py, Figure C)
const C_PTS: Pt[] = [[825, 790], [1101, 790], [1294, 611], [1243, 350], [1028, 170], [744, 279], [626, 569]];
// the answer 26-gon (verify.py); vertex 0 is the 145° corner
const B_PTS: Pt[] = [[1347, 800], [1427, 800], [1506, 799], [1577, 764], [1646, 726], [1694, 665], [1736, 600], [1751, 527], [1758, 452], [1740, 381], [1712, 313], [1665, 258], [1609, 213], [1544, 184], [1474, 170], [1402, 174], [1332, 192], [1270, 230], [1214, 278], [1176, 342], [1146, 412], [1142, 489], [1146, 566], [1179, 637], [1218, 706], [1281, 754]];

const tf = (pts: Pt[], cx: number, cy: number, s: number, ox = 960, oy = 480): Pt[] => pts.map(([x, y]) => [cx + (x - ox) * s, cy + (y - oy) * s]);
const ang = (a: Pt, b: Pt) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const arcD = (v: Pt, a1: number, a2: number, r: number, sector = false) => {
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const p1 = [v[0] + r * Math.cos(a1), v[1] + r * Math.sin(a1)];
  const p2 = [v[0] + r * Math.cos(a1 + d), v[1] + r * Math.sin(a1 + d)];
  const arc = `A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]}`;
  return sector ? `M ${v[0]} ${v[1]} L ${p1[0]} ${p1[1]} ${arc} Z` : `M ${p1[0]} ${p1[1]} ${arc}`;
};

/** A convex polygon with green interior arcs and/or purple turn arcs (with dashed extension). `inner(i)` / `turn(i)` = start frame of vertex i's arc. */
const Fig: React.FC<{
  pts: Pt[];
  prog?: number;
  r?: number;
  turnR?: number;
  inner?: (i: number) => number;
  turn?: (i: number) => number;
  hi?: number;
  hiStart?: number;
  opacity?: number;
  stroke?: string;
  dots?: boolean;
}> = ({ pts, prog = 1, r = 34, turnR, inner, turn, hi, hiStart = INF, opacity = 1, stroke = C.ink, dots = false }) => {
  const f = useCurrentFrame();
  const n = pts.length;
  const tR = turnR ?? r * 1.25;
  return (
    <Stage>
      <g opacity={opacity}>
        <Poly pts={pts} progress={prog} color={stroke} width={7} fill={GRN} fillOpacity={0.07} />
        {pts.map((v, i) => {
          const prev = pts[(i + n - 1) % n];
          const next = pts[(i + 1) % n];
          const si = inner ? inner(i) : INF;
          const st = turn ? turn(i) : INF;
          const pi = ease(f, si, 8);
          const pt = ease(f, st, 8);
          const dirIn = ang(prev, v);
          return (
            <g key={i}>
              {pi > 0 && (
                <g opacity={pi}>
                  <path d={arcD(v, ang(v, prev), ang(v, next), r, true)} fill={GRN_S} />
                  <path d={arcD(v, ang(v, prev), ang(v, next), r)} fill="none" stroke={GRN} strokeWidth={7} strokeLinecap="round" />
                </g>
              )}
              {pt > 0 && (
                <g opacity={pt}>
                  <line x1={v[0]} y1={v[1]} x2={v[0] + Math.cos(dirIn) * tR * 1.5} y2={v[1] + Math.sin(dirIn) * tR * 1.5} stroke={VIO} strokeWidth={5} strokeDasharray="10 9" strokeLinecap="round" />
                  <path d={arcD(v, dirIn, ang(v, next), tR, true)} fill={VIO_S} />
                  <path d={arcD(v, dirIn, ang(v, next), tR)} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" />
                </g>
              )}
            </g>
          );
        })}
        {dots && pts.slice(0, Math.ceil(prog * n)).map((v, i) => <circle key={`d${i}`} cx={v[0]} cy={v[1]} r={8} fill={C.ink} />)}
        {hi !== undefined && ease(f, hiStart, 8) > 0 && (
          <circle cx={pts[hi][0]} cy={pts[hi][1]} r={26 + 4 * Math.sin((f - hiStart) / 4)} fill="none" stroke={C.amber} strokeWidth={8} opacity={ease(f, hiStart, 8)} />
        )}
      </g>
    </Stage>
  );
};

// ---------- building blocks ----------
/** A formula row; `res` = the part after "=", added when it is spoken. */
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; res?: { at: number; tex: string }; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, res, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={res && f >= res.at ? tex + res.tex : tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

/** A number chip. `to` swaps its text/colour at a frame. */
const Num: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; bg: string; size?: number; soft?: boolean; to?: { at: number; text: string; bg: string }; children: React.ReactNode }> = ({ x, y, start, end = INF, w = 165, bg, size = 48, soft = false, to, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  const sw = to ? ease(f, to.at, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: size > 48 ? 84 : 66, boxSizing: 'border-box', borderRadius: 999, background: soft ? '#fff' : sw > 0.5 && to ? to.bg : bg, border: soft ? `4px solid ${bg}` : 'none', color: soft ? bg : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <span style={{ opacity: to ? 1 - sw : 1, position: to ? 'absolute' : 'static', transform: to ? `translateY(${sw * -22}px)` : undefined }}>{children}</span>
      {to && <span style={{ opacity: sw, transform: `translateY(${(1 - sw) * 22}px)` }}>{to.text}</span>}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Tick: React.FC<{ x: number; y: number; start: number; color?: string; size?: number }> = ({ x, y, start, color = OK, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

/** Empty answer box that fills with `value` at `fill`. */
const AnswerBox: React.FC<{ x: number; y: number; start: number; fill: number; value: string; label: string }> = ({ x, y, start, fill, value, label }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, fill);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, start, 10), whiteSpace: 'nowrap' }}>
      <Tex tex={label} size={64} />
      <div style={{ width: 150, height: 100, boxSizing: 'border-box', border: `7px solid ${f >= fill ? OK : VIO}`, borderRadius: 20, background: f >= fill ? OK : '#fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, transform: f >= fill ? `scale(${0.85 + 0.15 * s})` : undefined }}>
        {f >= fill ? value : ''}
      </div>
    </div>
  );
};

const CHOICES = ['20', '25', '26', '27', '36'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; ok?: { i: number; at: number } }> = ({ x, y, start, pulse, ok }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHOICES.map((c, i) => {
        const pl = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 14))) : 0;
        const good = ok && ok.i === i && f >= ok.at;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'relative', background: good ? OK : C.card, color: good ? '#fff' : C.ink, borderRadius: 18, padding: '10px 22px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `translateY(${(1 - ease(f, start(i), 10)) * 24}px) scale(${1 + 0.12 * pl})` }}>
            <span style={{ color: good ? '#fff' : MUT, fontSize: 48, fontWeight: 600, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {good && (
              <svg width={52} height={52} viewBox="0 0 54 54" style={{ position: 'absolute', right: -24, top: -30 }}>
                <circle cx={27} cy={27} r={25} fill="#fff" stroke={OK} strokeWidth={4} />
                <path d="M15 28 L24 37 L40 19" stroke={OK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

const cardStyle = (p: number): React.CSSProperties => ({ position: 'absolute', left: 1000, top: 130, width: 880, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '28px 34px', fontSize: 48, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: p, transform: `translateX(${(1 - p) * 120}px)` });

/** The question card (verbatim prompt), top right. `marks` = frames at which phrases get highlighted. */
const QCard: React.FC<{ start?: number; marks?: [number, number, number] }> = ({ start = 0, marks }) => {
  const f = useCurrentFrame();
  const M = (k: number, children: React.ReactNode) => (marks ? <Mark on={marks[k]}>{children}</Mark> : <>{children}</>);
  return (
    <div style={cardStyle(ease(f, start, 16))}>
      A convex polygon has interior angles that are all {M(0, 'whole numbers of degrees')}, and {M(1, 'no two are equal')}. What is the {M(2, 'greatest number of sides')} it can have?
    </div>
  );
};

const Dial: React.FC<{ cx: number; cy: number; r: number; cum: number; start: number }> = ({ cx, cy, r, cum, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const a0 = -Math.PI / 2;
  const a1 = a0 + (cum * Math.PI) / 180;
  const full = cum >= 359.9;
  const wedge = full ? '' : `M ${cx} ${cy} L ${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} A ${r} ${r} 0 ${cum > 180 ? 1 : 0} 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)} Z`;
  return (
    <Stage>
      <g opacity={o}>
        <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={C.line} strokeWidth={10} />
        {full ? <circle cx={cx} cy={cy} r={r} fill={VIO_S} /> : <path d={wedge} fill={VIO_S} />}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={VIO} strokeWidth={full ? 12 : 4} opacity={full ? 1 : 0.35} />
        {!full && <line x1={cx} y1={cy} x2={cx + r * Math.cos(a1)} y2={cy + r * Math.sin(a1)} stroke={VIO} strokeWidth={10} strokeLinecap="round" />}
        {!full && <circle cx={cx} cy={cy} r={12} fill={VIO} />}
      </g>
    </Stage>
  );
};

// ---------- scene 1: intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Fig pts={A_PTS} prog={ease(useCurrentFrame(), 0, 24)} inner={(i) => 6 + i * 8} />
    <Label x={60} y={420} w={470} size={60} weight={900} start={wf(scene, 0, 'how many')}>How many sides can you fit?</Label>
    <Num x={1370} y={300} w={460} bg={GRN} soft start={wf(scene, 0, 'whole')} size={52}>whole degrees</Num>
    <Num x={1370} y={420} w={460} bg={VIO} soft start={wf(scene, 0, 'different')} size={52}>all different</Num>
  </>
);

// ---------- scene 2: question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = ease(f, 0, 22);
  const pts = tf(A_PTS, 960 + (540 - 960) * e, 480 + (470 - 480) * e, 1 + (0.7 - 1) * e);
  const says = ['twenty', 'twenty five', 'twenty six', 'twenty seven', 'thirty six'];
  return (
    <>
      <Fig pts={pts} r={34 - 8 * e} inner={() => 0} />
      <QCard start={16} marks={[wf(scene, 1, 'whole numbers'), wf(scene, 2, 'no two'), wf(scene, 2, 'greatest')]} />
      <ChoiceRow x={1000} y={620} start={(i) => 22 + i * 4} pulse={(i) => wf(scene, 3, says[i])} />
    </>
  );
};

// ---------- scene 3: asked ----------
const DENT: Pt[] = [[0, 200], [60, 0], [150, 100], [240, 0], [300, 200]];
const CONV: Pt[] = [[0, 200], [40, 60], [150, 0], [260, 60], [300, 200]];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pts = tf(A_PTS, 540, 470, 0.7);
  const shift = (p: Pt[], dx: number, dy: number): Pt[] => p.map(([x, y]) => [x + dx, y + dy]);
  const t = wf(scene, 0, 'every');
  return (
    <>
      <Fig pts={pts} r={26} inner={() => 0} />
      <Stage>
        <Poly pts={shift(DENT, 1060, 150)} color={RED} width={8} fill={RED} fillOpacity={0.1} />
        <Poly pts={shift(CONV, 1480, 150)} color={OK} width={8} fill={OK} fillOpacity={0.1} />
      </Stage>
      <Label x={1210} y={368} size={52} weight={900} color={RED} center start={wf(scene, 0, 'dents')}>dented ✗</Label>
      <Label x={1630} y={368} size={52} weight={900} color={OK} center start={wf(scene, 0, 'dents')}>convex ✓</Label>
      <Label x={1420} y={450} size={56} weight={900} color={GRN} center start={t}>{'every angle < 180°'}</Label>
      {['whole degrees', 'all different'].map((s, i) => (
        <div key={s} style={{ position: 'absolute', left: 1140, top: 550 + i * 78, display: 'flex', alignItems: 'center', gap: 24, fontSize: 52, fontWeight: 800, opacity: ease(f, wf(scene, 0, 'less') + i * 12, 10) }}>
          <svg width={56} height={56} viewBox="0 0 54 54">
            <circle cx={27} cy={27} r={27} fill={GRN} />
            <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {s}
        </div>
      ))}
      <Label x={1140} y={720} size={56} weight={900} color={VIO} start={wf(scene, 0, 'degrees')}>
        most sides: <Tex tex="n = {?}" size={60} />
      </Label>
    </>
  );
};

// ---------- scene 4: try1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig pts={tf(A_PTS, 260, 480, 0.56)} r={22} inner={() => 0} />
    <QCard start={0} />
    <ChoiceRow x={1000} y={620} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={720} y={520} tick={TICK} />
  </>
);

// ---------- scene 5: sol1-sum ----------
const HEX: Pt[] = [0, 1, 2, 3, 4, 5].map((k) => [470 + 230 * Math.cos(((180 + 60 * k) * Math.PI) / 180), 450 + 230 * Math.sin(((180 + 60 * k) * Math.PI) / 180)] as Pt);
const SolSum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri = [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5]];
  const cols = ['#bfeedd', '#d9d0ff', '#ffe0a8', '#bfe0ff'];
  const split = wf(scene, 1, 'splits');
  return (
    <>
      <Stage>
        {tri.map((t, j) => (
          <path key={j} d={`M ${t.map((k) => HEX[k].join(' ')).join(' L ')} Z`} fill={cols[j]} opacity={ease(f, split + j * 10, 10)} />
        ))}
        <Poly pts={HEX} progress={ease(f, 10, 20)} color={C.ink} width={7} />
        {[2, 3, 4].map((k) => (
          <line key={k} x1={HEX[0][0]} y1={HEX[0][1]} x2={HEX[k][0]} y2={HEX[k][1]} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={ease(f, wf(scene, 1, 'corner') + (k - 2) * 8, 10)} />
        ))}
      </Stage>
      <Label x={1400} y={130} size={64} weight={900} center start={wf(scene, 0, 'interior')}>Interior angle sum</Label>
      <Label x={470} y={730} size={52} weight={900} color={GRN} center start={wf(scene, 1, 'n minus two')}>
        <Tex tex={T`n-2\text{ triangles}`} size={56} />
      </Label>
      <Eq x={1000} y={240} start={wf(scene, 2, 'n minus two')} tex={T`\text{sum} = (n-2)\times 180^\circ`} size={60} />
      <Label x={1000} y={380} size={56} weight={900} color={VIO} start={wf(scene, 3, 'biggest')}>Biggest possible total?</Label>
      <Num x={1000} y={500} start={wf(scene, 4, 'seventy nine')} bg={GRN}>179°</Num>
      <Num x={1180} y={500} start={wf(scene, 4, 'seventy eight')} bg={GRN}>178°</Num>
      <Num x={1360} y={500} start={wf(scene, 4, 'so on')} bg={GRN} w={110}>…</Num>
    </>
  );
};

/** Abbreviated strip of angle chips across the left half. */
const Strip: React.FC<{ y: number; items: string[]; start: number; last?: { at: number; text: string; bg: string } }> = ({ y, items, start, last }) => (
  <>
    {items.map((t, k) => (
      <Num key={t} x={60 + k * 155} y={y} w={145} start={start + k * 8} bg={GRN} to={k === items.length - 1 ? last : undefined}>{t}</Num>
    ))}
  </>
);
const Bar: React.FC<{ x: number; y: number; w: number; bg: string; start: number; label?: string }> = ({ x, y, w, bg, start, label }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: 66, background: bg, borderRadius: 14, color: '#fff', fontSize: 48, fontWeight: 900, padding: label ? '0 20px' : 0, display: 'flex', alignItems: 'center', boxSizing: 'border-box', opacity: ease(f, start, 10) }}>{label}</div>;
};

// ---------- scene 6: sol1-27 ----------
const Sol27: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g4 = scene.lines[4].from;
  const cols = [760, 1110, 1460];
  const rowY = [190, 340, 490, 640];
  const cell = (x: number, y: number, txt: string, start: number, color: string = C.ink) => (
    <Label key={`${x}-${y}`} x={x} y={y} size={60} weight={900} color={color} center start={start}>{txt}</Label>
  );
  const bar = (v: number) => ((v - 4380) / 120) * 800;
  const short = wf(scene, 3, 'eighteen');
  return (
    <>
      <Win from={0} to={g4}>
        <Strip y={190} items={['179°', '178°', '177°', '…', '154°', '153°']} start={wf(scene, 1, 'run')} />
        <Win from={wf(scene, 1, 'run') + 40}>
          <Stage><path d="M 80 280 v 24 H 960 v -24" fill="none" stroke={GRN} strokeWidth={6} strokeLinecap="round" /></Stage>
          <Label x={520} y={320} size={52} weight={900} color={GRN} center start={0}>27 angles</Label>
        </Win>
        <Eq x={1040} y={150} start={wf(scene, 0, 'twenty five')} tex={T`n = 27:\; 25 \times 180`} res={{ at: wf(scene, 0, 'four thousand'), tex: ' = 4500' }} />
        <Eq x={60} y={430} start={wf(scene, 0, 'twenty five')} tex={T`27 - 2 = 25\text{ triangles}`} color={VIO} />
        <Eq x={1040} y={270} start={wf(scene, 2, 'average')} tex={T`\dfrac{179+153}{2} = 166`} />
        <Eq x={1040} y={430} start={wf(scene, 2, 'times')} tex={T`27 \times 166`} res={{ at: wf(scene, 2, 'four thousand'), tex: ' = 4482' }} color={GRN} />
        <Bar x={60} y={560} w={bar(4500)} bg={C.blue} start={wf(scene, 3, 'even')} label="4500" />
        <Bar x={60} y={650} w={bar(4482)} bg={GRN} start={wf(scene, 3, 'biggest')} label="4482" />
        <div style={{ position: 'absolute', left: 60 + bar(4482), top: 650, width: bar(4500) - bar(4482), height: 66, border: `5px dashed ${RED}`, borderRadius: 14, background: 'rgba(239,67,67,0.12)', opacity: ease(f, short, 10), boxSizing: 'border-box' }} />
        <Label x={bar(4500) + 90} y={656} size={52} weight={900} color={RED} start={short}>18 short</Label>
        <Label x={60} y={740} size={48} weight={700} color={MUT} start={wf(scene, 3, 'biggest')}>(zoomed in)</Label>
        <Label x={1340} y={580} size={110} weight={900} color={RED} start={wf(scene, 3, 'twenty seven')}>27 ✗</Label>
      </Win>
      <Win from={g4}>
        {cell(220, rowY[0], 'n', g4 + 4, MUT)}
        {[27, 28, 29].map((n, j) => cell(cols[j], rowY[0], String(n), g4 + 6 + j * 4, VIO))}
        <Label x={60} y={rowY[1] + 8} size={48} color={MUT} start={wf(scene, 4, 'each')}>target</Label>
        {['4500', '4680', '4860'].map((t, j) => cell(cols[j], rowY[1], t, wf(scene, 4, 'each') + j * 25))}
        <Label x={(cols[0] + cols[1]) / 2} y={rowY[1] + 10} size={48} color={VIO} center start={wf(scene, 4, 'adds')}>+180</Label>
        <Label x={(cols[1] + cols[2]) / 2} y={rowY[1] + 10} size={48} color={VIO} center start={wf(scene, 4, 'adds') + 20}>+180</Label>
        <Label x={60} y={rowY[2] + 8} size={48} color={MUT} start={wf(scene, 5, 'extra')}>biggest</Label>
        {['4482', '4634', '4785'].map((t, j) => cell(cols[j], rowY[2], t, wf(scene, 5, 'extra') + j * 15, GRN))}
        <Label x={60} y={rowY[3] + 8} size={48} color={MUT} start={wf(scene, 5, 'gap')}>gap</Label>
        {['18', '46', '75'].map((t, j) => cell(cols[j], rowY[3], t, wf(scene, 5, 'gap') + j * 8, RED))}
        <Label x={1100} y={760} size={56} weight={900} color={RED} center start={wf(scene, 5, 'grows')}>gap only grows →</Label>
      </Win>
    </>
  );
};

// ---------- scene 7: sol1-26 ----------
const Sol26: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bw = (v: number) => (v - 4260) * 9;
  const fix = scene.lines[4].from;
  const said = wf(scene, 7, 'twenty six');
  const fig = lineEnd(scene, 7);
  const nine = wf(scene, 3, 'nine degrees');
  return (
    <>
      <Strip y={150} items={['179°', '178°', '177°', '…', '155°', '154°']} start={wf(scene, 1, 'biggest')} last={{ at: wf(scene, 4, 'forty five'), text: '145°', bg: VIO }} />
      <Win from={scene.lines[2].from} to={fix}>
        <Stage><path d="M 132 222 v 30 H 907 v -30" fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" /></Stage>
      </Win>
      <Eq x={60} y={275} start={wf(scene, 0, 'twenty four')} tex={T`24 \times 180`} res={{ at: wf(scene, 0, 'four thousand'), tex: ' = 4320' }} />
      <Eq x={60} y={375} start={wf(scene, 2, 'is')} tex={T`179 + 154 = 333`} color={VIO} />
      <Eq x={60} y={475} start={wf(scene, 3, 'four thousand')} tex={T`13 \times 333 = 4329`} />
      <Eq x={660} y={275} start={wf(scene, 4, 'forty five')} tex={T`154 - 9 = 145`} color={VIO} />
      <Win from={scene.lines[3].from} to={fix}>
        <Bar x={1050} y={420} w={bw(4320)} bg={C.blue} start={wf(scene, 3, 'four thousand')} label="4320" />
        <Bar x={1050} y={510} w={bw(4320)} bg={GRN} start={wf(scene, 3, 'four thousand') + 6} label="4329" />
        <Bar x={1050 + bw(4320) - 14} y={510} w={bw(4329) - bw(4320) + 14} bg={VIO} start={nine} />
        <Label x={1050 + bw(4329) + 22} y={512} size={56} weight={900} color={VIO} start={nine}>+9</Label>
        <Label x={1050} y={600} size={48} weight={700} color={MUT} start={nine}>(zoomed in)</Label>
      </Win>
      <Win from={fix} to={fig}>
        {['whole', 'all different', '< 180°'].map((t, i) => (
          <Label key={t} x={1200} y={300 + i * 80} size={56} start={[wf(scene, 5, 'whole'), wf(scene, 5, 'different'), wf(scene, 5, 'under')][i]}>
            <span style={{ color: OK }}>✓</span> {t}
          </Label>
        ))}
        <Eq x={1200} y={580} start={wf(scene, 5, 'exactly')} tex={T`\text{total} = 4320\;\checkmark`} color={OK} />
      </Win>
      <AnswerBox x={60} y={600} start={wf(scene, 6, 'greatest')} fill={said} value="26" label={T`n =`} />
      <ChoiceRow x={60} y={750} start={() => wf(scene, 6, 'greatest')} ok={{ i: 2, at: said + 6 }} />
      {f >= fig && <Fig pts={B_PTS} prog={ease(f, fig, 24)} dots />}
      <Chime start={fig} />
    </>
  );
};

// ---------- scene 8: sol2 ----------
const TURNS = A_INT.map((a) => 180 - a);
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const FA = tf(A_PTS, 520, 480, 0.85);
  const n = 12;
  // walker: v0 -> v1 during line 0; the rest of the lap during line 2
  const w0 = L(0, 0.2);
  const w1 = L(0, 0.92);
  const l0 = L(2, 0.04);
  const l1 = L(2, 0.9);
  const d = (l1 - l0) / 11;
  const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  let pos: Pt = FA[0];
  let head = ang(FA[0], FA[1]);
  if (f >= w0 && f < w1) {
    pos = lerp(FA[0], FA[1], ease(f, w0, w1 - w0));
  } else if (f >= w1 && f < l0) {
    pos = FA[1];
    head = ang(FA[1], FA[2]);
  } else if (f >= l0) {
    const k = Math.min(10, Math.floor((f - l0) / d));
    const t = Math.min(1, (f - l0 - k * d) / d);
    const a = FA[(k + 1) % n];
    const b = FA[(k + 2) % n];
    pos = lerp(a, b, t);
    head = ang(a, b);
  }
  const g3 = L(3);
  const showWalker = f >= w0 - 6 && f < g3;
  const turnStart = (i: number) => (i === 1 ? wf(scene, 1, 'exterior') : i === 0 ? l1 : l0 + (i - 1) * d);
  let cum = 0;
  for (let v = 0; v < n; v++) if (f >= turnStart(v)) cum += TURNS[v] * ease(f, turnStart(v), 8);
  if (cum > 359.5) cum = 360;
  // chips 1..27, nine per row
  const CX0 = 980;
  const CS = 96;
  const cpos = (k: number): [number, number] => [CX0 + (k % 9) * CS, 150 + Math.floor(k / 9) * 85];
  const showN = (k: number) => (k < 3 ? wf(scene, 3, ['one', 'two', 'three'][k]) : L(4) + (k - 3) * 2);
  const gB = L(7);
  const red = wf(scene, 4, 'too much');
  return (
    <>
      <Win from={0} to={gB}>
        <Fig pts={FA} turnR={62} turn={turnStart} />
        {showWalker && (
          <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <g transform={`translate(${pos[0]} ${pos[1]}) rotate(${(head * 180) / Math.PI})`}>
              <path d="M 22 0 L -16 -17 L -8 0 L -16 17 Z" fill={C.amber} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
            </g>
          </svg>
        )}
        <Label x={FA[1][0] + 40} y={FA[1][1] + 14} size={48} weight={900} color={VIO} start={wf(scene, 1, 'exterior')} end={l0}>turn</Label>
      </Win>
      <Win from={0} to={wf(scene, 3, 'smallest')}>
        <Eq x={1000} y={170} start={wf(scene, 1, 'one hundred')} tex={T`\text{turn} = 180^\circ - \text{interior}`} />
        <Dial cx={1180} cy={520} r={140} cum={cum} start={wf(scene, 1, 'exterior')} />
        <Label x={1370} y={490} size={54} weight={900} color={VIO} start={wf(scene, 2, 'three hundred')}>
          <Tex tex={T`\text{turns add to } 360^\circ`} size={54} />
        </Label>
      </Win>
      <Win from={g3} to={gB}>
        {Array.from({ length: 27 }, (_, k) => {
          const [x, y] = cpos(k);
          return (
            <Num key={k} x={x} y={y} w={84} start={showN(k)} end={k === 26 ? L(5) : INF} bg={k === 26 ? RED : VIO} to={k === 25 ? { at: wf(scene, 6, 'thirty five'), text: '35', bg: OK } : undefined}>
              {k + 1}
            </Num>
          );
        })}
        <Num x={CX0 + 3 * CS} y={150} w={84} start={wf(scene, 3, 'so on')} end={L(4)} bg={MUT}>…</Num>
        <Label x={980} y={330} size={56} weight={900} color={VIO} start={wf(scene, 3, 'smallest')} end={L(4)}>smallest different turns</Label>
        <Win from={L(4)} to={L(5)}>
          <Eq x={980} y={440} start={wf(scene, 4, 'average')} tex={T`\dfrac{1+27}{2} = 14`} />
          <Eq x={980} y={590} start={wf(scene, 4, "that's")} tex={T`27 \times 14 = 378 > 360`} color={RED} />
          <Cross x={1700} y={580} start={red} />
        </Win>
        <Win from={L(5)}>
          <Eq x={980} y={440} start={wf(scene, 5, 'thirteen')} tex={T`1 + 26 = 27`} />
          <Eq x={980} y={540} start={wf(scene, 5, 'make')} tex={T`13 \times 27 = 351`} />
        </Win>
        <Eq x={980} y={640} start={wf(scene, 6, 'nine')} tex={T`360 - 351 = 9`} />
        <Eq x={1460} y={640} start={wf(scene, 6, 'nine', 1)} tex={T`26 + 9 = 35`} color={OK} />
        <Eq x={980} y={735} start={wf(scene, 6, 'thirty five')} tex={T`\text{sum} = 360\;\checkmark`} color={OK} />
      </Win>
      {f >= gB && (
        <>
          <Fig pts={B_PTS} prog={ease(f, gB + 8, 40)} turnR={30} turn={(i) => gB + 30 + i * 4} hi={0} hiStart={gB + 90} dots />
          <Label x={1130} y={772} size={48} weight={900} color={VIO} center start={gB + 90}>turn of 35°</Label>
          <Label x={620} y={340} size={100} weight={900} color={GRN} center start={wf(scene, 7, 'twenty six')}>26 sides</Label>
        </>
      )}
      <Label x={620} y={520} size={56} weight={900} color={VIO} center w={860} start={wf(scene, 8, 'counting')}>{'counting sides → use turns'}</Label>
    </>
  );
};

// ---------- scene 9: traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => scene.lines[i].from;
  const tag = (txt: string, start: number) => <Num x={330} y={180} w={220} start={start} bg={RED} size={52}>{txt}</Num>;
  return (
    <>
      <Card x={280} y={140} w={1460} h={660} start={0} />
      <Win from={0} to={L(1)}>
        {tag('A · 20', 0)}
        <Label x={1010} y={200} size={56} weight={900} color={OK} center start={wf(scene, 0, 'done')}>20 sides: possible ✓</Label>
        <Eq x={1010} y={330} center start={wf(scene, 0, 'two hundred')} tex={T`1 + 2 + \cdots + 20 = 210`} size={84} />
        <Num x={590} y={560} w={840} start={wf(scene, 0, 'more sides')} bg={C.amber} size={56}>works, but not the most</Num>
      </Win>
      <Win from={L(1)} to={L(2)}>
        {tag('B · 25', L(1))}
        <Eq x={330} y={310} start={wf(scene, 1, 'started')} tex={T`2 + 3 + \cdots + 26 = 350`} size={72} />
        <Label x={1340} y={320} size={64} weight={900} color={RED} start={wf(scene, 1, 'two')}>25 turns</Label>
        <Num x={330} y={500} w={130} start={wf(scene, 1, 'a turn')} bg={OK} size={56}>+ 1</Num>
        <Label x={500} y={508} size={56} weight={900} color={OK} start={wf(scene, 1, 'a turn')}>turn of 1 = angle of 179°</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        {tag('D · 27', L(2))}
        {['1', '2', '3', '…', '26', '27'].map((t, k) => (
          <Num key={t} x={360 + k * 210} y={310} w={140} start={L(2) + 10 + k * 6} bg={t === '27' ? RED : VIO} size={56}>{t}</Num>
        ))}
        <Eq x={1010} y={450} center start={wf(scene, 2, 'past')} tex={T`1 + 2 + \cdots + 27 = 378 > 360`} size={72} color={RED} />
        <Label x={1010} y={640} size={60} weight={900} color={VIO} center start={wf(scene, 2, 'you have')}>step back one → 26</Label>
      </Win>
      <Win from={L(3)}>
        {tag('E · 36', L(3))}
        <Label x={1010} y={185} size={56} weight={900} center start={wf(scene, 3, 'every')}>every turn 10°?</Label>
        <Eq x={1010} y={290} center start={wf(scene, 3, 'ten')} tex={T`360 \div 10 = 36`} size={84} />
        <Label x={1010} y={450} size={56} weight={900} color={VIO} center start={wf(scene, 3, 'ten') + 10}>36 equal turns of 10°</Label>
        <Num x={560} y={620} w={900} start={wf(scene, 3, 'angles are equal')} bg={RED} size={60}>all angles equal ✗</Num>
      </Win>
    </>
  );
};

// ---------- scene 10/11: variant ----------
const VarText: React.FC<{ mark?: number }> = ({ mark }) => (
  <div style={{ ...cardStyle(ease(useCurrentFrame(), 0, 14)), fontWeight: 700 }}>
    Convex polygon. Interior angles: whole, all different, all {mark === undefined ? '< 160°' : <Mark on={mark}>{'< 160°'}</Mark>}. Largest possible number of sides?
  </div>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig pts={tf(C_PTS, 540, 470, 0.7)} r={26} inner={() => 0} />
    <VarText mark={wf(scene, 0, 'less than')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig pts={tf(C_PTS, 260, 480, 0.56)} r={22} inner={() => 0} />
    <VarText />
    <Countdown scene={scene} seconds={5} x={720} y={520} tick={TICK} />
  </>
);

// ---------- scene 12: variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => scene.lines[i].from;
  const cpos = (k: number): [number, number] => [100 + (k % 7) * 118, 260 + Math.floor(k / 7) * 90];
  const swap = wf(scene, 3, 'forty two');
  return (
    <>
      <Eq x={100} y={150} start={wf(scene, 0, 'more than')} tex={T`\text{interior} < 160^\circ \Rightarrow \text{turn} > 20^\circ`} />
      <Eq x={1160} y={150} start={wf(scene, 0, 'twenty one')} tex={T`\text{turn} \ge 21^\circ`} color={OK} />
      {Array.from({ length: 14 }, (_, k) => {
        const [x, y] = cpos(k);
        return (
          <Num key={k} x={x} y={y} w={100} start={wf(scene, 1, 'from') + k * 4} end={k === 13 ? wf(scene, 2, 'thirty four') + 14 : INF} bg={k === 13 ? RED : VIO} to={k === 12 ? { at: swap, text: '42', bg: OK } : undefined}>
            {21 + k}
          </Num>
        );
      })}
      <Win from={L(1)} to={L(2)}>
        <Eq x={1000} y={260} start={wf(scene, 1, 'pairs')} tex={T`21 + 34 = 55`} />
        <Eq x={1000} y={370} start={wf(scene, 1, 'make')} tex={T`7 \times 55 = 385 > 360`} color={RED} />
        <Cross x={1700} y={380} start={wf(scene, 1, 'too much')} />
      </Win>
      <Win from={L(2)}>
        <Eq x={1000} y={300} start={wf(scene, 2, 'leaves')} tex={T`385 - 34 = 351`} />
      </Win>
      <Eq x={100} y={470} start={wf(scene, 3, 'nine')} tex={T`360 - 351 = 9`} />
      <Eq x={100} y={560} start={swap} tex={T`33 + 9 = 42`} color={OK} />
      <Eq x={560} y={560} start={wf(scene, 3, 'instead')} tex={T`\text{sum} = 360\;\checkmark`} color={OK} />
      <AnswerBox x={100} y={680} start={wf(scene, 3, 'most sides')} fill={wf(scene, 4, 'thirteen')} value="13" label={T`\text{most sides} =`} />
      <Chime start={Math.min(scene.frames - 20, lineEnd(scene, 4))} />
    </>
  );
};

// ---------- scene 13: recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const steps = ['smallest turn', 'add the smallest different turns', 'how many fit in 360°'];
  const shown = [wf(scene, 1, 'smallest'), wf(scene, 1, 'add'), wf(scene, 1, 'how many')];
  return (
    <>
      <Fig pts={B_PTS} prog={ease(f, 0, 20)} turnR={30} turn={(i) => 8 + i * 2} dots />
      <Win from={0} to={L(1)}>
        <Dial cx={560} cy={460} r={170} cum={360} start={wf(scene, 0, 'turns')} />
        <Label x={560} y={410} size={84} weight={900} color={VIO} center start={wf(scene, 0, 'three hundred')}>
          <Tex tex={T`360^\circ`} size={84} />
        </Label>
      </Win>
      <Win from={L(1)}>
        {steps.map((t, i) => (
          <div key={t} style={{ position: 'absolute', left: 80, top: 200 + i * 180, width: 960, display: 'flex', alignItems: 'center', gap: 26, opacity: ease(f, shown[i], 12), transform: `translateY(${(1 - ease(f, shown[i], 12)) * 20}px)` }}>
            <div style={{ flex: 'none', width: 84, height: 84, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.2 }}>{t}</div>
          </div>
        ))}
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sum': SolSum,
  'sol1-27': Sol27,
  'sol1-26': Sol26,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): an example 12-gon with green corner arcs. No answer, no choices.
export const Thumb: React.FC = () => {
  const pts = tf(A_PTS, 330, 330, 1);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['One More', <span key="t" style={{ color: RED }}>Corner?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <svg viewBox="0 0 660 660" style={{ position: 'absolute', inset: 0, width: 660, height: 660, overflow: 'visible' }}>
          <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={GRN_S} stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
          {pts.map((v, i) => {
            const prev = pts[(i + 11) % 12];
            const next = pts[(i + 1) % 12];
            return <path key={i} d={arcD(v, ang(v, prev), ang(v, next), 40)} fill="none" stroke={GRN} strokeWidth={12} strokeLinecap="round" />;
          })}
        </svg>
      </div>
    </ThumbFrame>
  );
};
