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

export const SLUG = '2026-11-30-angles-under-170';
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

// ---------- geometry ----------
const A_PTS: Pt[] = [[817, 790], [979, 790], [1133, 737], [1238, 612], [1285, 457], [1235, 302], [1120, 187], [958, 170], [801, 212], [692, 333], [635, 521], [694, 683]];
const A_INT = [139, 161, 149, 157, 145, 153, 141, 159, 147, 155, 143, 151];
const B_PTS: Pt[] = [[1318, 800], [1428, 800], [1537, 779], [1633, 724], [1714, 648], [1762, 549], [1783, 440], [1760, 332], [1707, 235], [1617, 170], [1461, 173], [1334, 202], [1241, 262], [1166, 343], [1126, 447], [1117, 557], [1153, 661], [1219, 750]];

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
}> = ({ pts, prog = 1, r = 34, turnR, inner, turn, hi, hiStart = INF, opacity = 1, stroke = C.ink }) => {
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
        {hi !== undefined && ease(f, hiStart, 8) > 0 && (
          <circle cx={pts[hi][0]} cy={pts[hi][1]} r={26 + 4 * Math.sin((f - hiStart) / 4)} fill="none" stroke={C.amber} strokeWidth={8} opacity={ease(f, hiStart, 8)} />
        )}
      </g>
    </Stage>
  );
};

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 66, boxSizing: 'border-box', borderRadius: 999, background: soft ? '#fff' : sw > 0.5 && to ? to.bg : bg, border: soft ? `4px solid ${bg}` : 'none', color: soft ? bg : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const CHOICES = ['17', '18', '19', '25', '26'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; ok?: { i: number; at: number } }> = ({ x, y, start, pulse, ok }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const pl = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 14))) : 0;
        const good = ok && ok.i === i && f >= ok.at;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'relative', background: good ? OK : C.card, color: good ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `translateY(${(1 - ease(f, start(i), 10)) * 24}px) scale(${1 + 0.12 * pl})` }}>
            <span style={{ color: good ? '#fff' : MUT, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {good && <span style={{ position: 'absolute', right: -14, top: -22, fontSize: 48 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

/** The question card (verbatim prompt), top right. `marks` = frames at which phrases get highlighted. */
const QCard: React.FC<{ start?: number; marks?: [number, number, number, number] }> = ({ start = 0, marks }) => {
  const f = useCurrentFrame();
  const M = (k: number, children: React.ReactNode) => (marks ? <Mark on={marks[k]}>{children}</Mark> : <>{children}</>);
  const p = ease(f, start, 16);
  return (
    <div style={{ position: 'absolute', left: 1000, top: 130, width: 880, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '28px 34px', fontSize: 44, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: p, transform: `translateX(${(1 - p) * 120}px)` }}>
      The interior angles of a convex polygon are all {M(0, 'whole numbers')} of degrees, {M(1, 'all different')}, and all {M(2, 'less than 170°')}. What is the {M(3, 'largest possible number of sides')}?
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

const Chime2 = Chime;

// ---------- scene 1: intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const pts = A_PTS;
  return (
    <>
      <Fig pts={pts} prog={ease(useCurrentFrame(), 0, 24)} inner={(i) => 6 + i * 8} />
      <Label x={40} y={150} w={500} size={56} weight={900} start={0}>More than 20 sides, or fewer?</Label>
      <Label x={1420} y={200} w={400} size={52} weight={900} color={VIO} center start={L(0, 0.5)}>Guess!</Label>
      <Num x={1440} y={290} w={200} bg={VIO} soft start={L(0, 0.55)} size={56}>{'> 20'}</Num>
      <Num x={1440} y={390} w={200} bg={VIO} soft start={L(0, 0.7)} size={56}>{'< 20'}</Num>
    </>
  );
};

// ---------- scene 2: question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const e = ease(f, 0, 22);
  const pts = tf(A_PTS, 960 + (540 - 960) * e, 480 + (470 - 480) * e, 1 + (0.7 - 1) * e);
  return (
    <>
      <Fig pts={pts} r={34 - 8 * e} inner={() => 0} />
      <QCard start={L(0, 0.25)} marks={[L(1, 0.55), L(2, 0.1), L(2, 0.55), L(3, 0.25)]} />
      <ChoiceRow x={1000} y={600} start={(i) => L(1, 0.05) + i * 8} pulse={(i) => L(4, 0.1 + i * 0.17)} />
    </>
  );
};

// ---------- scene 3: asked ----------
const DENT: Pt[] = [[0, 200], [60, 0], [150, 100], [240, 0], [300, 200]];
const CONV: Pt[] = [[0, 200], [40, 60], [150, 0], [260, 60], [300, 200]];
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const pts = tf(A_PTS, 540, 470, 0.7);
  const shift = (p: Pt[], dx: number, dy: number): Pt[] => p.map(([x, y]) => [x + dx, y + dy]);
  return (
    <>
      <Fig pts={pts} r={26} inner={() => 0} />
      <Win from={0} to={L(1)}>
        <Stage>
          <Poly pts={shift(DENT, 960, 220)} color={RED} width={8} fill={RED} fillOpacity={0.1} />
          <Poly pts={shift(CONV, 1420, 220)} color={OK} width={8} fill={OK} fillOpacity={0.1} />
        </Stage>
        <Label x={1110} y={440} size={52} weight={900} color={RED} center start={L(0, 0.15)}>dented</Label>
        <Label x={1570} y={440} size={52} weight={900} color={OK} center start={L(0, 0.15)}>convex</Label>
        <Cross x={1070} y={130} start={L(0, 0.3)} size={80} />
        <Tick x={1530} y={130} start={L(0, 0.4)} size={80} />
        <Label x={1340} y={570} size={56} weight={900} color={GRN} center start={L(0, 0.5)}>{'every angle < 180°'}</Label>
      </Win>
      <Win from={L(1)}>
        {['whole degrees', 'no two the same', 'each < 170°'].map((t, i) => (
          <div key={t} style={{ position: 'absolute', left: 1000, top: 190 + i * 100, display: 'flex', alignItems: 'center', gap: 24, fontSize: 56, fontWeight: 800, opacity: ease(useCurrentFrame(), L(1, 0.05 + i * 0.12), 10) }}>
            <svg width={60} height={60} viewBox="0 0 54 54">
              <circle cx={27} cy={27} r={27} fill={GRN} />
              <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {t}
          </div>
        ))}
        <Label x={1000} y={530} size={60} weight={900} color={VIO} start={L(1, 0.55)}>
          goal: most sides, <Tex tex="n = ?" size={60} />
        </Label>
      </Win>
    </>
  );
};

// ---------- scene 4: try1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard start={0} />
    <ChoiceRow x={1000} y={600} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={500} y={560} tick={TICK} />
  </>
);

// ---------- scene 5: sol1-sum ----------
const HEX: Pt[] = [0, 1, 2, 3, 4, 5].map((k) => [470 + 230 * Math.cos(((180 + 60 * k) * Math.PI) / 180), 450 + 230 * Math.sin(((180 + 60 * k) * Math.PI) / 180)] as Pt);
const SolSum: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const tri = [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5]];
  const cols = ['#bfeedd', '#d9d0ff', '#ffe0a8', '#bfe0ff'];
  return (
    <>
      <Stage>
        {tri.map((t, j) => (
          <path key={j} d={`M ${t.map((k) => HEX[k].join(' ')).join(' L ')} Z`} fill={cols[j]} opacity={ease(f, L(1, 0.35 + j * 0.15), 10)} />
        ))}
        <Poly pts={HEX} progress={ease(f, L(0, 0.1), 20)} color={C.ink} width={7} />
        {[2, 3, 4].map((k) => (
          <line key={k} x1={HEX[0][0]} y1={HEX[0][1]} x2={HEX[k][0]} y2={HEX[k][1]} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={ease(f, L(1, 0.12 + (k - 2) * 0.08), 10)} />
        ))}
      </Stage>
      <Label x={1400} y={130} size={64} weight={900} center start={L(0, 0.05)}>Interior angle sum</Label>
      <Label x={470} y={730} size={52} weight={900} color={GRN} center start={L(1, 0.3)}>
        <Tex tex={T`n-2\text{ triangles}`} size={56} />
      </Label>
      <Eq x={1000} y={240} start={L(2, 0.2)} tex={T`\text{sum} = (n-2)\times 180^\circ`} size={60} />
      <Label x={1000} y={380} size={56} weight={900} color={VIO} start={L(3, 0.1)}>Biggest possible total?</Label>
      <Num x={1000} y={500} start={L(4, 0.5)} bg={GRN}>169°</Num>
      <Num x={1180} y={500} start={L(5, 0.3)} bg={GRN}>168°</Num>
      <Num x={1360} y={500} start={L(5, 0.5)} bg={GRN}>167°</Num>
      <Num x={1540} y={500} start={L(5, 0.7)} bg={GRN} w={110}>…</Num>
    </>
  );
};

// ---------- scene 6: sol1-19 ----------
const Sol19: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const g4 = L(4);
  // table
  const cols = [760, 1110, 1460];
  const rowY = [190, 340, 490, 640];
  const cell = (x: number, y: number, txt: string, start: number, color: string = C.ink) => (
    <Label key={`${x}-${y}`} x={x} y={y} size={60} weight={900} color={color} center start={start}>{txt}</Label>
  );
  const bar = (v: number) => ((v - 2800) / 260) * 800;
  return (
    <>
      <Win from={0} to={g4}>
        {Array.from({ length: 19 }, (_, i) => (
          <Num key={i} x={60 + (i % 5) * 178} y={150 + Math.floor(i / 5) * 80} start={L(1, 0.05 + i * 0.035)} bg={GRN}>{`${169 - i}°`}</Num>
        ))}
        <Label x={500} y={490} size={52} weight={900} color={GRN} center start={L(1, 0.8)}>19 angles</Label>
        <Eq x={1000} y={150} start={L(0, 0.15)} tex={T`n = 19:\; 17 \times 180 = 3060`} size={56} />
        <Eq x={1000} y={260} start={L(2, 0.05)} tex={T`\dfrac{169+151}{2} = 160`} size={56} />
        <Eq x={1000} y={425} start={L(2, 0.5)} tex={T`19 \times 160 = 3040`} size={56} color={GRN} />
        {/* bars, zoomed in on the end */}
        <div style={{ position: 'absolute', left: 60, top: 570, width: bar(3060), height: 66, background: C.blue, borderRadius: 14, opacity: ease(f, L(3, 0.05), 10), color: '#fff', fontSize: 48, fontWeight: 900, padding: '0 20px', display: 'flex', alignItems: 'center', boxSizing: 'border-box' }}>3060</div>
        <div style={{ position: 'absolute', left: 60, top: 660, width: bar(3040), height: 66, background: GRN, borderRadius: 14, opacity: ease(f, L(3, 0.15), 10), color: '#fff', fontSize: 48, fontWeight: 900, padding: '0 20px', display: 'flex', alignItems: 'center', boxSizing: 'border-box' }}>3040</div>
        <div style={{ position: 'absolute', left: 60 + bar(3040), top: 660, width: bar(3060) - bar(3040), height: 66, border: `5px dashed ${RED}`, borderRadius: 14, background: 'rgba(239,67,67,0.12)', opacity: ease(f, L(3, 0.4), 10), boxSizing: 'border-box' }} />
        <Label x={bar(3060) + 90} y={668} size={52} weight={900} color={RED} start={L(3, 0.45)}>20 short</Label>
        <Label x={60} y={742} size={40} weight={700} color={MUT} start={L(3, 0.2)}>(zoomed in)</Label>
        <Label x={1300} y={560} size={110} weight={900} color={RED} start={L(3, 0.65)}>19 ✗</Label>
      </Win>
      <Win from={g4}>
        {cell(220, rowY[0], 'n', g4 + 4, MUT)}
        {[19, 20, 21].map((n, j) => cell(cols[j], rowY[0], String(n), g4 + 6 + j * 4, VIO))}
        <Label x={40} y={rowY[1] + 8} size={48} weight={800} color={MUT} start={L(4, 0.1)}>target</Label>
        {['3060', '3240', '3420'].map((t, j) => cell(cols[j], rowY[1], t, L(4, 0.15 + j * 0.2)))}
        <Label x={(cols[0] + cols[1]) / 2} y={rowY[1] + 10} size={48} weight={800} color={VIO} center start={L(4, 0.45)}>+180</Label>
        <Label x={(cols[1] + cols[2]) / 2} y={rowY[1] + 10} size={48} weight={800} color={VIO} center start={L(4, 0.6)}>+180</Label>
        <Label x={40} y={rowY[2] + 8} size={48} weight={800} color={MUT} start={L(5, 0.05)}>biggest</Label>
        {['3040', '3190', '3339'].map((t, j) => cell(cols[j], rowY[2], t, L(5, 0.1 + j * 0.15), GRN))}
        <Label x={(cols[0] + cols[1]) / 2} y={rowY[2] + 10} size={48} weight={800} color={GRN} center start={L(5, 0.3)}>+150</Label>
        <Label x={(cols[1] + cols[2]) / 2} y={rowY[2] + 10} size={48} weight={800} color={GRN} center start={L(5, 0.4)}>+149</Label>
        <Label x={40} y={rowY[3] + 8} size={48} weight={800} color={MUT} start={L(5, 0.45)}>gap</Label>
        {['20', '50', '81'].map((t, j) => cell(cols[j], rowY[3], t, L(5, 0.5 + j * 0.1), RED))}
        <Label x={1000} y={760} size={56} weight={900} color={RED} center start={L(5, 0.75)}>gap only grows →</Label>
      </Win>
    </>
  );
};

// ---------- scene 7: sol1-18 ----------
const Sol18: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const X0 = 130;
  const SX = 185;
  const pos = (k: number): [number, number] => (k < 9 ? [X0 + k * SX, 130] : [X0 + (17 - k) * SX, 290]);
  const g4 = L(4);
  const bw = (v: number) => ((v - 2800) / 100) * 700;
  return (
    <>
      <Eq x={100} y={400} start={L(0, 0.15)} tex={T`n = 18:\; 16 \times 180 = 2880`} size={56} />
      {Array.from({ length: 18 }, (_, k) => {
        const [x, y] = pos(k);
        return (
          <Num key={k} x={x} y={y} start={L(1, 0.05 + k * 0.045)} bg={GRN} to={k === 17 ? { at: L(4, 0.3), text: '143°', bg: VIO } : undefined}>
            {`${169 - k}°`}
          </Num>
        );
      })}
      <Win from={L(2)} to={g4}>
        <Stage>
          {Array.from({ length: 9 }, (_, j) => (
            <line key={j} x1={X0 + j * SX + 82} y1={198} x2={X0 + j * SX + 82} y2={288} stroke={VIO} strokeWidth={j === 0 ? 7 : 4} opacity={j === 0 ? ease(f, L(2, 0.2), 10) : 0.35 * ease(f, L(2, 0.5 + j * 0.04), 10)} />
          ))}
        </Stage>
        <Eq x={100} y={500} start={L(2, 0.35)} tex={T`169 + 152 = 321`} size={56} color={VIO} />
        <Eq x={100} y={610} start={L(3, 0.35)} tex={T`9 \times 321 = 2889`} size={56} />
        <div style={{ position: 'absolute', left: 1000, top: 420, width: bw(2880), height: 66, background: C.blue, borderRadius: 14, color: '#fff', fontSize: 48, fontWeight: 900, padding: '0 20px', display: 'flex', alignItems: 'center', boxSizing: 'border-box', opacity: ease(f, L(3, 0.35), 10) }}>2880</div>
        <div style={{ position: 'absolute', left: 1000, top: 510, width: bw(2880), height: 66, background: GRN, borderRadius: '14px 0 0 14px', color: '#fff', fontSize: 48, fontWeight: 900, padding: '0 20px', display: 'flex', alignItems: 'center', boxSizing: 'border-box', opacity: ease(f, L(3, 0.45), 10) }}>2889</div>
        <div style={{ position: 'absolute', left: 1000 + bw(2880), top: 510, width: bw(2889) - bw(2880), height: 66, background: VIO, borderRadius: '0 14px 14px 0', opacity: ease(f, L(3, 0.6), 10) }} />
        <Label x={1000 + bw(2889) + 24} y={512} size={56} weight={900} color={VIO} start={L(3, 0.65)}>+9</Label>
        <Label x={1000} y={600} size={40} weight={700} color={MUT} start={L(3, 0.5)}>(zoomed in)</Label>
      </Win>
      <Win from={g4}>
        <Label x={1000} y={410} size={52} weight={800} color={VIO} start={L(4, 0.25)}>
          <Tex tex={T`152 - 9 = 143`} size={56} />
        </Label>
        {['whole', 'all different', '< 170°'].map((t, i) => (
          <Label key={t} x={1000} y={490 + i * 72} size={52} weight={800} start={L(5, 0.1 + i * 0.2)}>
            <span style={{ color: OK }}>✓</span> {t}
          </Label>
        ))}
      </Win>
      <Eq x={100} y={500} start={L(5, 0.7)} tex={T`\text{total} = 2880\;\checkmark`} size={56} color={OK} />
      <AnswerBox x={100} y={620} start={L(6, 0.4)} fill={L(7, 0.4)} value="18" label={T`n =`} />
      <ChoiceRow x={1000} y={775} start={() => L(7, 0.2)} ok={{ i: 1, at: L(7, 0.45) }} />
      <Chime start={Math.min(scene.frames - 20, L(7, 0.85))} />
    </>
  );
};

// ---------- scene 8: sol2 ----------
const TURNS = A_INT.map((a) => 180 - a);
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const FA = tf(A_PTS, 520, 480, 0.85);
  const FB = B_PTS;
  const n = 12;
  // walker: v0 -> v1 during L1; v1 -> ... -> v0 (11 edges) during L3
  const w0 = L(0, 0.2);
  const w1 = L(0, 0.92);
  const l0 = L(2, 0.04);
  const l1 = L(2, 0.9);
  const d = (l1 - l0) / 11;
  const arr = (k: number) => l0 + (k - 1) * d; // arrival at vertex (k+1)%12 for k=1..11 -> arrival frame of vertex index k+1 = l0 + k*d
  void arr;
  let pos: Pt = FA[0];
  let head = ang(FA[0], FA[1]);
  const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  if (f < w0) {
    pos = FA[0];
  } else if (f < w1) {
    pos = lerp(FA[0], FA[1], ease(f, w0, w1 - w0));
  } else if (f < l0) {
    pos = FA[1];
    head = ang(FA[1], FA[2]);
  } else {
    const k = Math.min(10, Math.floor((f - l0) / d)); // edge index: from vertex k+1 to k+2
    const t = Math.min(1, (f - l0 - k * d) / d);
    const a = FA[(k + 1) % n];
    const b = FA[(k + 2) % n];
    pos = lerp(a, b, t);
    head = ang(a, b);
  }
  const showWalker = f >= w0 - 6 && f < L(4);
  // arrival frames per vertex index v (v=1 at L2, v=2..11,0 during L3)
  const arrival = (v: number) => (v === 1 ? L(1, 0.35) : l0 + (((v + 11) % 12) * d)); // v=2 -> l0 + 1*d? see below
  const arrivalFix = (v: number) => (v === 1 ? L(1, 0.35) : v === 0 ? l1 : l0 + (v - 1) * d);
  void arrival;
  let cum = 0;
  for (let v = 0; v < n; v++) {
    if (v === 0 && false) continue;
    const a = arrivalFix(v);
    if (v === 0 && f < l1) continue;
    if (v !== 0 && v !== 1 && f < a) continue;
    if (v === 1 && f < a) continue;
    cum += TURNS[v] * ease(f, a, 8);
  }
  if (cum > 359.5) cum = 360;
  const turnStart = (i: number) => (i === 1 ? L(1, 0.35) : i === 0 ? l1 : i === 0 ? INF : i >= 2 ? l0 + (i - 1) * d : INF);
  const g5 = L(4);
  // chips
  const CX0 = 980;
  const CS = 96;
  const cpos = (k: number): [number, number] => (k < 9 ? [CX0 + k * CS, 150] : k < 18 ? [CX0 + (17 - k) * CS, 235] : [CX0, 320]);
  const showN = (k: number) => (k < 3 ? L(4, 0.35 + k * 0.15) : L(5, 0.05 + (k - 3) * 0.04));
  const isB = f >= L(8); // figure B scene
  return (
    <>
      <Win from={0} to={L(8)}>
        <Fig pts={FA} turnR={62} turn={turnStart} />
        {showWalker && (
          <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <g transform={`translate(${pos[0]} ${pos[1]}) rotate(${(head * 180) / Math.PI})`}>
              <path d="M 22 0 L -16 -17 L -8 0 L -16 17 Z" fill={C.amber} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
            </g>
          </svg>
        )}
        <Label x={FA[1][0] + 40} y={FA[1][1] + 14} size={48} weight={900} color={VIO} start={L(1, 0.4)} end={l0}>turn</Label>
      </Win>
      <Win from={0} to={g5}>
        <Eq x={1000} y={150} start={L(1, 0.5)} tex={T`\text{turn} = 180^\circ - \text{interior}`} size={56} />
        <Eq x={1000} y={260} start={L(3, 0.15)} tex={T`\text{interior} < 170^\circ \Rightarrow \text{turn} > 10^\circ`} size={52} />
        <Eq x={1000} y={350} start={L(3, 0.65)} tex={T`\text{turn} \ge 11^\circ`} size={60} color={VIO} />
        <Dial cx={1180} cy={610} r={125} cum={cum} start={L(1, 0.35)} />
        <Label x={1370} y={580} size={54} weight={900} color={VIO} start={L(2, 0.88)}>
          <Tex tex={T`\text{turns add to } 360^\circ`} size={54} />
        </Label>
      </Win>
      <Win from={g5} to={L(8)}>
        {Array.from({ length: 19 }, (_, k) => {
          const [x, y] = cpos(k);
          const flag = k === 18;
          return (
            <Num key={k} x={x} y={y} w={84} start={showN(k)} end={k === 18 ? L(6) : INF} bg={flag ? RED : VIO} to={k === 17 ? { at: L(7, 0.5), text: '37', bg: OK } : undefined}>
              {11 + k}
            </Num>
          );
        })}
        <Num x={CX0 + 3 * CS} y={150} w={84} start={L(4, 0.8)} end={L(5, 0.05 + 0 * 0.04)} bg={MUT}>…</Num>
        <Win from={L(6, 0.15)} to={L(8)}>
          <Stage>
            {Array.from({ length: 9 }, (_, j) => (
              <line key={j} x1={CX0 + j * CS + 42} y1={218} x2={CX0 + j * CS + 42} y2={234} stroke={VIO} strokeWidth={j === 0 ? 7 : 4} opacity={j === 0 ? 1 : 0.4} />
            ))}
          </Stage>
        </Win>
        <Win from={L(5)} to={L(6)}>
          <Eq x={980} y={440} start={L(5, 0.3)} tex={T`\dfrac{11+29}{2} = 20`} size={56} />
          <Eq x={980} y={590} start={L(5, 0.6)} tex={T`19 \times 20 = 380 > 360`} size={56} color={RED} />
          <Cross x={1700} y={580} start={L(5, 0.8)} />
        </Win>
        <Win from={L(6)} to={INF}>
          <Eq x={980} y={440} start={L(6, 0.15)} tex={T`11 + 28 = 39`} size={56} />
          <Eq x={980} y={540} start={L(6, 0.5)} tex={T`9 \times 39 = 351`} size={56} />
        </Win>
        <Eq x={980} y={640} start={L(7, 0.15)} tex={T`360 - 351 = 9`} size={56} />
        <Eq x={1460} y={640} start={L(7, 0.4)} tex={T`28 + 9 = 37`} size={56} color={OK} />
        <Eq x={980} y={735} start={L(7, 0.7)} tex={T`\text{sum} = 360\;\checkmark`} size={56} color={OK} />
      </Win>
      {isB && (
        <>
          <Fig pts={FB} prog={ease(f, L(8, 0.05), 40)} turnR={38} turn={(i) => L(8, 0.15) + i * 5} hi={9} hiStart={L(8, 0.75)} />
          <Label x={1420} y={100} size={48} weight={900} color={VIO} center start={L(8, 0.75)}>turn of 37°</Label>
          <Label x={640} y={400} size={100} weight={900} color={GRN} center start={L(8, 0.4)}>18 sides</Label>
        </>
      )}
      <Label x={640} y={560} size={56} weight={900} color={VIO} center w={820} start={L(9, 0.15)}>{'angles capped → use turns'}</Label>
    </>
  );
};

// ---------- scene 9: traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const tag = (x: number, y: number, txt: string, start: number, end = INF) => (
    <Num x={x} y={y} w={txt.length > 6 ? 230 : 200} start={start} end={end} bg={RED} size={52}>{txt}</Num>
  );
  const cx = [360, 480, 600, 720, 860];
  return (
    <>
      <Card x={280} y={140} w={1460} h={650} start={0} />
      <Win from={0} to={L(2)}>
        {tag(330, 170, 'A · 17', 0)}
        <Eq x={330} y={310} start={L(0, 0.55)} tex={T`351 \neq 360`} size={84} color={RED} />
        <Label x={900} y={330} size={64} weight={900} color={RED} start={L(0, 0.8)}>so 18 fails?</Label>
        <Cross x={1380} y={322} start={L(0, 0.85)} size={80} />
        <Eq x={330} y={500} start={L(1, 0.55)} tex={T`11 + 12 + \cdots + 27 + 37 = 360`} size={64} color={OK} />
        <Tick x={1560} y={502} start={L(1, 0.85)} size={72} />
      </Win>
      <Win from={L(2)} to={L(4)}>
        {tag(330, 170, 'C · 19', L(2))}
        {['11', '12', '13', '…', '29'].map((t, k) => (
          <Num key={t} x={cx[k] + 0} y={320} w={k === 3 ? 120 : 110} start={L(2, 0.35 + k * 0.08)} bg={t === '29' ? RED : VIO} size={56}>{t}</Num>
        ))}
        <Eq x={330} y={500} start={L(3, 0.5)} tex={T`11 + \cdots + 29 = 380 > 360`} size={64} color={RED} />
      </Win>
      <Win from={L(4)}>
        {tag(330, 170, 'D · 25', L(4))}
        {tag(600, 170, 'E · 26', L(4))}
        <Eq x={330} y={290} start={L(4, 0.4)} tex={T`\text{no } 170^\circ \text{ cap?}`} size={64} />
        <Eq x={330} y={400} start={L(5, 0.55)} tex={T`1 + 2 + \cdots + 26 = 351`} size={60} />
        <Label x={1280} y={405} size={56} weight={900} color={RED} start={L(5, 0.8)}>→ 26 sides</Label>
        <Eq x={330} y={510} start={L(6, 0.2)} tex={T`2 + 3 + \cdots + 26 = 350`} size={60} />
        <Label x={1280} y={515} size={56} weight={900} color={RED} start={L(6, 0.4)}>→ 25 sides</Label>
        <Num x={760} y={650} w={420} start={L(6, 0.72)} bg={OK} size={56}>{'turn ≥ 11°'}</Num>
      </Win>
    </>
  );
};

// ---------- scene 10/11: variant ----------
const VarCard: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const p = ease(f, 0, 14);
  return (
    <>
      <Fig pts={tf(A_PTS, 540, 470, 0.7)} r={26} inner={() => 0} />
      <div style={{ position: 'absolute', left: 1000, top: 130, width: 880, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '28px 34px', fontSize: 48, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: p, transform: `translateX(${(1 - p) * 120}px)` }}>
        Convex polygon. Interior angles: whole, all different, all <Mark on={L(0, 0.35)}>{'< 160°'}</Mark>. Largest possible number of sides?
      </div>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => <VarCard scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard scene={scene} />
    <Countdown scene={scene} seconds={5} x={1440} y={645} tick={TICK} />
  </>
);

// ---------- scene 12: variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const CX0 = 100;
  const CS = 118;
  const cpos = (k: number): [number, number] => (k < 7 ? [CX0 + k * CS, 260] : [CX0 + (13 - k) * CS, 350]);
  return (
    <>
      <Eq x={100} y={150} start={L(0, 0.35)} tex={T`\text{interior} < 160^\circ \Rightarrow \text{turn} > 20^\circ`} size={56} />
      <Eq x={1100} y={150} start={L(0, 0.75)} tex={T`\text{turn} \ge 21^\circ`} size={56} color={OK} />
      {Array.from({ length: 14 }, (_, k) => {
        const [x, y] = cpos(k);
        return (
          <Num key={k} x={x} y={y} w={100} start={L(1, 0.1 + k * 0.04)} end={k === 13 ? L(2) : INF} bg={k === 13 ? RED : VIO} to={k === 12 ? { at: L(3, 0.3), text: '42', bg: OK } : undefined}>
            {21 + k}
          </Num>
        );
      })}
      <Win from={L(1)} to={L(2)}>
        <Eq x={1000} y={260} start={L(1, 0.5)} tex={T`21 + 34 = 55`} size={56} />
        <Eq x={1000} y={370} start={L(1, 0.75)} tex={T`7 \times 55 = 385 > 360`} size={56} color={RED} />
        <Cross x={1700} y={380} start={L(1, 0.9)} />
      </Win>
      <Win from={L(2)}>
        <Eq x={1000} y={260} start={L(2, 0.2)} tex={T`\dfrac{21+33}{2} = 27`} size={56} />
        <Eq x={1000} y={430} start={L(2, 0.6)} tex={T`13 \times 27 = 351`} size={56} />
      </Win>
      <Eq x={100} y={470} start={L(3, 0.1)} tex={T`360 - 351 = 9`} size={56} />
      <Eq x={100} y={560} start={L(3, 0.45)} tex={T`33 + 9 = 42`} size={56} color={OK} />
      <Eq x={560} y={560} start={L(3, 0.75)} tex={T`\text{sum} = 360\;\checkmark`} size={56} color={OK} />
      <AnswerBox x={100} y={680} start={L(3, 0.8)} fill={L(4, 0.4)} value="13" label={T`\text{most sides} =`} />
      <Chime start={Math.min(scene.frames - 20, L(4, 0.85))} />
    </>
  );
};

// ---------- scene 13: recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const steps = ['smallest turn', 'add the smallest different turns', 'how many fit in 360°'];
  return (
    <>
      <Fig pts={B_PTS} prog={ease(f, 0, 20)} turnR={38} turn={(i) => 8 + i * 3} />
      <Win from={0} to={L(1)}>
        <Dial cx={560} cy={400} r={170} cum={360} start={L(0, 0.3)} />
        <Label x={560} y={350} size={84} weight={900} color={VIO} center start={L(0, 0.45)}>
          <Tex tex={T`360^\circ`} size={84} />
        </Label>
      </Win>
      <Win from={L(1)}>
        {steps.map((t, i) => (
          <div key={t} style={{ position: 'absolute', left: 80, top: 170 + i * 190, width: 960, display: 'flex', alignItems: 'center', gap: 26, opacity: ease(f, L(1, 0.1 + i * 0.28), 12), transform: `translateY(${(1 - ease(f, L(1, 0.1 + i * 0.28), 12)) * 20}px)` }}>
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
  'sol1-19': Sol19,
  'sol1-18': Sol18,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): an example 12-gon with green corner arcs. No answer, no choices.
export const Thumb: React.FC = () => {
  const pts = tf(A_PTS, 330, 330, 0.8);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['More', <span key="t" style={{ color: RED }}>Than 20?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <svg viewBox="0 0 660 660" style={{ position: 'absolute', inset: 0, width: 660, height: 660 }}>
          <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={GRN_S} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
          {pts.map((v, i) => {
            const prev = pts[(i + 11) % 12];
            const next = pts[(i + 1) % 12];
            return <path key={i} d={arcD(v, ang(v, prev), ang(v, next), 28)} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" />;
          })}
        </svg>
        <div style={{ position: 'absolute', left: 330, top: 300, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 80, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>
          {'< 170°'}
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void Chime2;
