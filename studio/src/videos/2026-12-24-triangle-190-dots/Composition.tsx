import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-triangle-190-dots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MUT = '#6b7280';
const ORG = '#f59e0b';
const TEAL = '#06b6d4';
const GREY = '#c9ccd3';
const PINK = '#ec4899';
const X_ = (t = "✗") => <span style={{ color: RED }}>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are 0.78 x size text. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; box?: string; gap?: number; h?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, box, gap = 14, h,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', ...(h ? { height: h } : {}), transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7),
      ...(box ? { border: `6px solid ${box}`, borderRadius: 24, padding: '14px 24px', background: '#fff' } : {}) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.8), fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; bg?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, bg, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)),
      ...(bg ? { background: bg, borderRadius: 16, padding: '2px 16px' } : {}) }}>{children}</div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
type P = [number, number];
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const Seg: React.FC<Geo & { a: P; b: P; color: string; from: number; to?: number; dur?: number; width?: number; dash?: boolean }> = ({ a, b, color, from, to = INF, dur = 22, width = 6, dash = false, ...g }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const [x1, y1] = px(g, a);
  const [x2, y2] = px(g, b);
  const len = Math.hypot(x2 - x1, y2 - y1);
  const p = ease(f, from, dur);
  return (
    <Svg>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={1 - ease(f, to - 7, 7)}
        strokeDasharray={dash ? '14 12' : len} strokeDashoffset={dash ? 0 : len * (1 - p)} {...(dash ? { opacity: p * (1 - ease(f, to - 7, 7)) } : {})} />
    </Svg>
  );
};

const Dt: React.FC<Geo & { p: P; color: string; from: number; to?: number; r?: number; ring?: boolean }> = ({ p, color, from, to = INF, r = 9, ring = true, ...g }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const [x, y] = px(g, p);
  return (
    <Svg>
      <circle cx={x} cy={y} r={r * Math.min(1.25, pop(f, from))} fill={color} stroke={ring ? '#fff' : 'none'} strokeWidth={3} opacity={1 - ease(f, to - 7, 7)} />
    </Svg>
  );
};

const Cross: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return (
    <Svg>
      <g stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={p}>
        <line x1={x} y1={y} x2={x + w} y2={y + h} />
        <line x1={x + w} y1={y} x2={x} y2={y + h} />
      </g>
    </Svg>
  );
};

// ---------- the small figure (n = 6), y up: px = 180 + 90x, py = 800 - 90y ----------
const S = 90;
type Geo = { ox: number; oy: number; s?: number };
const px = (g: Geo, p: P): P => [g.ox + p[0] * (g.s ?? S), g.oy - p[1] * (g.s ?? S)];
const G0: Geo = { ox: 180, oy: 760 };
const NN = 6;
const O_: P = [0, 0];
const P_: P = [NN, 1];
const Q_: P = [1, NN];
const TRI = (n: number): P[] => [[0, 0], [n, 1], [1, n]];
const isIn = (x: number, y: number) => x >= 1 && y >= 1 && x + y <= NN;
const isEdge = (x: number, y: number) => x + y === NN + 1 && ((x >= 1 && y >= 1) || (x === 0 && y === 0)) || (x === 0 && y === 0);
const ROWC = [OK, TEAL, VIO, ORG, PINK]; // sum 2..6
const ROW_PTS = (sum: number): P[] => Array.from({ length: sum - 1 }, (_, i) => [i + 1, sum - 1 - i] as P);
const ALLDOTS: P[] = Array.from({ length: 49 }, (_, k) => [k % 7, Math.floor(k / 7)] as P);

type FigProps = {
  gridAt?: number; insAt?: number; edgeAt?: number; rowAt?: number[]; tint?: boolean;
  dimY0?: number; dimX0?: number; edgeGreen?: number; oLift?: number; triAt?: number; labelsAt?: number; pillAt?: number;
  extra?: [number, number][]; end?: number; showTri?: boolean; qLabel?: boolean;
};
const Fig: React.FC<FigProps> = ({ gridAt = INF, insAt = INF, edgeAt = INF, rowAt, tint = false, dimY0 = INF, dimX0 = INF, edgeGreen = INF, oLift = INF, triAt = 0, labelsAt = 0, pillAt, extra = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const pts = TRI(NN).map((p) => px(G0, p));
  const poly = pts.map((p) => p.join(',')).join(' ');
  const fo = 1 - ease(f, end - 7, 7);
  const pa = pillAt ?? gridAt;
  return (
    <>
      <Svg>
        <g opacity={fo}>
          <polygon points={poly} fill={VIO} fillOpacity={0.1 * ease(f, triAt, 12)} />
          {extra.map(([n, s]) => {
            if (f < s) return null;
            const q = TRI(n).map((p) => px(G0, p)).map((p) => p.join(',')).join(' ');
            return <polygon key={n} points={q} fill="none" stroke={PINK} strokeWidth={5} strokeLinejoin="round" opacity={ease(f, s, 6)} />;
          })}
          <polygon points={poly} pathLength={1} fill="none" stroke={VIO} strokeWidth={6} strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - ease(f, triAt, 22)} />
          {ALLDOTS.map(([x, y]) => {
            if (f < gridAt) return null;
            const [cx, cy] = px(G0, [x, y]);
            const o = ease(f, gridAt, 12);
            let col = GREY, r = 7, op = 1;
            const inside = isIn(x, y), edge = isEdge(x, y);
            if (inside) {
              const sum = x + y;
              if (rowAt && rowAt[sum - 2] !== undefined && f >= rowAt[sum - 2]) { col = tint ? ROWC[sum - 2] : OK; r = 13 * Math.min(1, pop(f, rowAt[sum - 2] + x)); r = Math.max(r, 7); }
              else if (f >= insAt) { col = OK; r = 13 * Math.min(1, pop(f, insAt + x)); r = Math.max(r, 7); }
            }
            if (edge && f >= edgeAt) {
              col = ORG; r = Math.max(7, 13 * Math.min(1, pop(f, edgeAt + x)));
              if (x + y === NN + 1 && f >= edgeGreen) { col = OK; r = 13; }
              if (x === 0 && y === 0 && f >= oLift) return null;
            }
            if ((y === 0 && f >= dimY0 && !(x === 0)) || (x === 0 && f >= dimX0 && y > 0)) op = 0.3;
            return <circle key={`${x}-${y}`} cx={cx} cy={cy} r={r} fill={col} stroke={r > 8 ? '#fff' : 'none'} strokeWidth={3} opacity={o * op} />;
          })}
          {f >= oLift && (() => {
            const [cx, cy] = px(G0, O_);
            const k = ease(f, oLift, 24);
            return <circle cx={cx} cy={cy - 90 * k} r={13} fill={ORG} stroke="#fff" strokeWidth={3} opacity={1 - k} />;
          })()}
        </g>
      </Svg>
      <Label x={110} y={675} size={48} start={Math.max(labelsAt, 0)} end={end}>(0, 0)</Label>
      <Label x={px(G0, P_)[0] + 20} y={px(G0, P_)[1] - 100} size={48} start={labelsAt} center={false} end={end}>(n, 1)</Label>
      <Label x={px(G0, Q_)[0]} y={128} size={48} start={labelsAt} end={end}>(1, n)</Label>
      {pa < INF && <Chip x={720} y={32} start={pa} color={MUT} soft size={44} end={end}>small version: n = 6</Chip>}
    </>
  );
};

const Ring: React.FC<{ p: P; from: number; r?: number; color?: string; hold?: boolean; to?: number }> = ({ p, from, r = 26, color = RED, hold = false, to = INF }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const [x, y] = px(G0, p);
  const k = hold ? 1 : Math.sin(Math.PI * Math.min(1, (f - from) / 30));
  return (
    <Svg>
      <circle cx={x} cy={y} r={r * (hold ? 1 : 0.8 + 0.5 * k)} fill="none" stroke={color} strokeWidth={6} opacity={hold ? ease(f, from, 8) : k} />
    </Svg>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 900, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      For an integer {mk(m1, 'n > 1')}{', the triangle with vertices (0,\u00a00), (n,\u00a01) and (1,\u00a0n) has exactly '}{mk(m2, '190')} points with integer coordinates {mk(m3, 'strictly inside')} it. What is n?
    </div>
  );
};
const CHOICES = ['19', '20', '21', '28', '38'];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; size?: number; pulses?: number[]; start?: number }> = ({ x, y, w = 960, size = 48, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 3px 12px rgba(30,40,80,0.10)', transform: `scale(${1 + 0.08 * p})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: VIO }}>{'ABCDE'[i]}</span> {c}
          </div>
        );
      })}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.08, pop(f, start))})`, transformOrigin: '0 50%', background: OK, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 68, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.18)' }}>{text}</div>
  );
};
const lineEnd = (s: Scene, i: number) => at(s, i) + s.lines[i].frames - 14;
const RX = 900;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 0), b = at(scene, 1);
  const [x1, y1] = px(G0, [1.4, 5.0]);
  const [x2, y2] = px(G0, [4.9, 1.5]);
  return (
    <>
      <Fig labelsAt={0} />
      <Svg><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={ORG} strokeWidth={5} strokeDasharray="14 12" opacity={0.6 * ease(f, b + 20, 12)} /></Svg>
      <Label x={RX} y={200} center={false} size={110} weight={900} start={0} color={OK}>190 dots inside</Label>
      <Label x={RX} y={340} center={false} size={72} weight={800} start={4} color={MUT}>n = ?</Label>
      <Label x={RX} y={470} center={false} size={150} weight={900} start={a + 4} color={RED}>19?</Label>
      <Cross x={RX - 10} y={485} w={290} h={130} start={b + 4} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulses = [0.1, 0.3, 0.5, 0.7, 0.9].map((t) => L(3, t));
  return (
    <>
      <Fig labelsAt={0} />
      <Ring p={O_} from={L(0, 0.2)} color={VIO} />
      <Ring p={P_} from={L(0, 0.45)} color={VIO} />
      <Ring p={Q_} from={L(0, 0.7)} color={VIO} />
      <QCard w={960} sz={46} m1={L(1, 0.5)} m2={L(2, 0.15)} m3={L(2, 0.45)} />
      <ChoiceRow x={RX} y={620} start={L(3)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const ex: [number, number][] = [[3, L(1, 0.08)], [4, L(1, 0.22)], [5, L(1, 0.36)]];
  return (
    <>
      <Fig gridAt={4} insAt={L(0, 0.15)} edgeAt={L(0, 0.55)} labelsAt={0} extra={ex} />
      <Chip x={RX} y={180} start={L(0, 0.15)} color={OK} size={52}>inside: count these</Chip>
      <Chip x={RX} y={280} start={L(0, 0.55)} color={ORG} size={52}>edge: don&apos;t count</Chip>
      <Label x={RX} y={420} center={false} size={56} weight={800} color={PINK} start={L(1, 0.4)}>bigger n → more dots</Label>
      <Chip x={RX} y={530} start={L(1, 0.6)} color={VIO} soft size={56}>inside dots = 190 → n = ?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} w={1240} sz={50} />
    <ChoiceRow x={60} y={500} w={1240} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Small: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const [ax, ay] = px(G0, [3, 0]);
  const [bx, by] = px(G0, [6.12, 0.5]);
  return (
    <>
      <Fig gridAt={0} dimY0={L(2, 0.3)} dimX0={L(3, 0.45)} edgeAt={INF} labelsAt={0} />
      <Seg {...G0} a={O_} b={P_} color={ORG} from={L(1, 0.05)} width={10} />
      <Seg {...G0} a={O_} b={[6, 0]} color={MUT} from={L(1, 0.3)} dash width={4} />
      <Seg {...G0} a={[6, 0]} b={P_} color={MUT} from={L(1, 0.5)} dash width={4} />
      <Label x={ax + 20} y={ay + 14} size={48} start={L(1, 0.3)} color={MUT}>6 across</Label>
      <Label x={bx} y={by - 10} center={false} size={48} start={L(1, 0.5)} color={MUT}>1 up</Label>
      <Ring p={P_} from={L(1, 0.65)} hold color={RED} />
      <Chip x={RX} y={180} start={L(1, 0.65)} color={ORG} soft size={52}>height 1 only at the end</Chip>
      {[1, 2, 3, 4, 5].map((x) => <Seg key={x} {...G0} a={[x, x / 6]} b={[x, 1]} color={OK} from={L(2, 0.5) + x * 4} width={7} dur={8} />)}
      <Label x={RX} y={270} center={false} size={52} start={L(2, 0.3)} color={MUT}>y = 0 row: outside</Label>
      <Seg {...G0} a={O_} b={[6.4, 6.4]} color={VIO} from={L(3, 0.1)} dash width={5} />
      <Seg {...G0} a={O_} b={Q_} color={ORG} from={L(3, 0.25)} width={10} />
      <Label x={RX} y={360} center={false} size={52} start={L(3, 0.45)} color={MUT}>x = 0 column: outside</Label>
      <Eq x={RX} y={450} size={64} start={L(3, 0.6)} tex={T`x \ge 1,\; y \ge 1`} />
    </>
  );
};

const Rows: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rowAt = [L(2, 0.55), L(3, 0.08), L(3, 0.3), L(3, 0.52), L(3, 0.74)];
  const names = ['sum 2: 1 dot', 'sum 3: 2 dots', 'sum 4: 3 dots', 'sum 5: 4 dots', 'sum 6: 5 dots'];
  const lastL = [L(2, 0.55), L(3, 0.08), L(3, 0.3), L(3, 0.52), L(3, 0.74)];
  return (
    <>
      <Fig gridAt={0} edgeAt={INF} rowAt={rowAt} tint labelsAt={0} />
      <Seg {...G0} a={Q_} b={P_} color={ORG} from={L(0, 0.05)} width={10} />
      <Eq x={RX} y={160} size={56} start={L(0, 0.25)} tex={T`6 + 1 = 7`} />
      <Eq x={RX} y={240} size={56} start={L(0, 0.4)} tex={T`1 + 6 = 7`} />
      <EqSplit x={RX} y={320} size={60} box={ORG} parts={[[T`x + y = 7`, L(0, 0.6)]]} />
      <Chip x={RX} y={440} start={L(1, 0.35)} color={VIO} soft size={52}>x + y = 2, 3, 4, 5, 6</Chip>
      {rowAt.map((s, k) => (
        <Label key={k} x={1450} y={160 + k * 62} center={false} size={50} weight={900} color={ROWC[k]} start={s + 4}>{names[k]}</Label>
      ))}
      {[1, 2, 3, 4].map((k) => {
        const pts = ROW_PTS(k + 2);
        return <Seg key={k} {...G0} a={pts[0]} b={pts[pts.length - 1]} color={ROWC[k]} from={lastL[k]} width={5} />;
      })}
      <Eq x={RX} y={540} size={60} start={L(4, 0.45)} tex={T`1 + 2 + 3 + 4 + 5 = 15`} />
      {ROW_PTS(6).map((p, i) => <Ring key={i} p={p} from={L(5, 0.35)} r={22} color={RED} hold />)}
      <Chip x={RX} y={660} start={L(5, 0.45)} color={RED} soft size={52}>n = 6, but the last row has 5 = n − 1</Chip>
    </>
  );
};

const RECT = { x: 1450, y: 320, d: 56 };
const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const slide = 1 - ease(f, L(1, 0.4), 34);
  const end = lineEnd(scene, 6);
  const rectEnd = L(2, 0.05);
  const all = Array.from({ length: 5 }, (_, i) => i);
  return (
    <>
      <Fig gridAt={0} insAt={0} rowAt={[0, 0, 0, 0, 0]} tint labelsAt={0} />
      <Eq x={RX} y={160} size={56} start={L(0, 0.35)} end={rectEnd} tex={T`1 + 2 + 3 + \cdots + (n-1)`} />
      {f >= L(1, 0.05) && f < rectEnd && (
        <>
          <Svg>
            <g opacity={1 - ease(f, rectEnd - 7, 7)}>
              {all.map((i) => Array.from({ length: i + 1 }, (_, j) => (
                <circle key={`g${i}-${j}`} cx={RECT.x + j * RECT.d} cy={RECT.y + i * RECT.d} r={16} fill={OK} opacity={ease(f, L(1, 0.05) + i * 5, 8)} />
              )))}
              {all.map((i) => Array.from({ length: 5 - i }, (_, j) => (
                <circle key={`p${i}-${j}`} cx={RECT.x + (i + 1 + j) * RECT.d + 300 * slide} cy={RECT.y + i * RECT.d} r={16} fill={VIO} opacity={ease(f, L(1, 0.3), 10)} />
              )))}
            </g>
          </Svg>
          <Label x={RECT.x + 2.5 * RECT.d} y={RECT.y - 78} size={48} start={L(1, 0.75)} end={rectEnd}>n in each row</Label>
          <Label x={RECT.x + 2.5 * RECT.d} y={RECT.y + 5 * RECT.d - 10} size={48} start={L(1, 0.85)} end={rectEnd}>n − 1 rows</Label>
        </>
      )}
      <EqSplit x={RX} y={160} size={60} box={OK} end={L(3, 0.1)} parts={[[T`\text{inside} = \dfrac{n(n-1)}{2}`, L(2, 0.45)]]} />
      <Eq x={RX} y={180} size={56} start={L(3, 0.2)} tex={T`\dfrac{n(n-1)}{2} = 190`} />
      <Eq x={RX} y={320} size={56} start={L(3, 0.65)} tex={T`n(n-1) = 380`} />
      <Eq x={RX} y={425} size={56} start={L(4, 0.5)} tex={T`20 \times 20 = 400`} color={MUT} />
      <Label x={RX + 520} y={435} center={false} size={48} color={RED} weight={800} start={L(4, 0.7)}>a bit too big</Label>
      <Eq x={RX} y={515} size={56} start={L(5, 0.25)} tex={T`20 \times 19 = 380 \;\checkmark`} color={OK} />
      <Label x={RX + 560} y={525} center={false} size={48} color={OK} weight={800} start={L(5, 0.6)}>n = bigger one</Label>
      <Badge x={RX} y={640} start={L(6, 0.3)} text="B · n = 20" />
      <Confetti x={1650} y={760} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Area: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const poly = (ps: P[], col: string, from: number, to = INF) => {
    if (f < from || f >= to) return null;
    return <polygon points={ps.map((p) => px(G0, p).join(',')).join(' ')} fill={col} fillOpacity={0.35 * ease(f, from, 10) * (1 - ease(f, to - 8, 8))} stroke={col} strokeWidth={4} />;
  };
  const gone = L(3, 0.1);
  return (
    <>
      <Fig gridAt={0} insAt={INF} labelsAt={0} pillAt={INF} />
      <Svg>
        <polygon points={[[0, 0], [6, 0], [6, 6], [0, 6]].map((p) => px(G0, p as P).join(',')).join(' ')} pathLength={1} fill="none" stroke={MUT} strokeWidth={5} strokeDasharray={1} strokeDashoffset={1 - ease(f, L(0, 0.15), 30)} />
        {poly([[0, 0], [6, 0], [6, 1]], TEAL, L(0, 0.55), gone)}
        {poly([[0, 0], [0, 6], [1, 6]], TEAL, L(0, 0.7), gone)}
        {poly([[6, 6], [6, 1], [1, 6]], PINK, L(0, 0.85), gone)}
      </Svg>
      <Label x={px(G0, [3, 0])[0]} y={px(G0, [0, 0])[1] + 10} size={48} start={L(0, 0.4)} color={MUT}>n</Label>
      <Label x={px(G0, [0, 3])[0] - 40} y={px(G0, [0, 3])[1] - 30} size={48} start={L(0, 0.45)} color={MUT}>n</Label>
      <Label x={RX} y={150} center={false} size={50} start={L(1, 0.2)} end={gone} color={TEAL} weight={800}>two thin pieces: base n, height 1</Label>
      <Eq x={RX} y={235} size={56} start={L(1, 0.45)} end={gone} tex={T`\dfrac n2 + \dfrac n2 = n`} />
      <Label x={RX} y={390} center={false} size={50} start={L(2, 0.2)} end={gone} color={PINK} weight={800}>corner piece: legs n − 1</Label>
      <Eq x={RX} y={475} size={56} start={L(2, 0.5)} end={gone} tex={T`\dfrac{(n-1)^2}{2}`} />
      <Eq x={RX} y={160} size={52} start={L(3, 0.1)} tex={T`n^2 - n - \dfrac{(n-1)^2}{2}`} />
      <Eq x={RX} y={300} size={52} start={L(3, 0.4)} tex={T`= \dfrac{2n^2 - 2n - n^2 + 2n - 1}{2}`} />
      <EqSplit x={RX} y={440} size={52} box={OK} parts={[[T`= \dfrac{n^2-1}{2}`, L(3, 0.65)]]} />
    </>
  );
};

const Edge: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const longE = Array.from({ length: 6 }, (_, i) => [i + 1, 6 - i] as P);
  return (
    <>
      <Fig gridAt={0} insAt={0} edgeAt={INF} labelsAt={0} />
      {longE.map((p, i) => {
        const [x, y] = px(G0, p);
        const s = L(0, 0.35 + i * 0.09);
        return (
          <span key={i}>
            <Dt {...G0} p={p} color={ORG} from={s} r={14} />
            <Label x={x + (i === 5 ? 36 : i === 0 ? 52 : 38)} y={y - (i === 5 ? 22 : i === 0 ? 30 : 62)} size={48} start={s} color={ORG}>{String(i + 1)}</Label>
          </span>
        );
      })}
      <Chip x={RX} y={180} start={L(0, 0.5)} color={ORG} size={52}>x = 1, 2, …, n</Chip>
      <Label x={RX} y={270} center={false} size={60} weight={900} color={ORG} start={L(0, 0.8)}>n dots</Label>
      <Seg {...G0} a={O_} b={P_} color={ORG} from={L(1, 0.1)} width={8} />
      <Seg {...G0} a={O_} b={Q_} color={ORG} from={L(1, 0.2)} width={8} />
      <Label x={RX} y={370} center={false} size={50} weight={800} color={MUT} start={L(1, 0.35)}>only 1 up in n steps: no dot between</Label>
      <Dt {...G0} p={O_} color={ORG} from={L(1, 0.7)} r={14} />
      <Label x={RX} y={440} center={false} size={56} weight={900} color={ORG} start={L(1, 0.75)}>+1 for the corner (0, 0)</Label>
      <EqSplit x={RX} y={540} size={64} box={ORG} parts={[[T`\text{edge} = n + 1`, L(2, 0.35)]]} />
    </>
  );
};

const PickS: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 3);
  return (
    <>
      <Fig gridAt={0} insAt={0} edgeAt={0} labelsAt={0} />
      <Eq x={RX} y={140} size={52} color={VIO} start={L(0, 0.2)} tex={T`\text{area} = \text{inside} + \dfrac{\text{edge}}{2} - 1`} />
      <Eq x={RX} y={285} size={48} color={MUT} start={L(0, 0.65)} end={L(1, 0.4)} tex={T`n = 6:\; 17.5 = 15 + 3.5 - 1`} />
      <Eq x={RX} y={285} size={52} start={L(1, 0.45)} tex={T`\dfrac{n^2-1}{2} = 190 + \dfrac{n+1}{2} - 1`} />
      <Eq x={RX} y={440} size={52} start={L(2, 0.6)} tex={T`n^2 - 1 = 380 + (n + 1) - 2`} />
      <Eq x={RX} y={520} size={52} start={L(3, 0.2)} tex={T`n^2 - n = 380`} />
      <Eq x={RX} y={595} size={52} start={L(3, 0.45)} tex={T`n(n-1) = 20 \times 19`} />
      <Eq x={RX} y={670} size={56} start={L(3, 0.7)} color={OK} tex={T`n = 20 \;\checkmark`} />
      <Chip x={RX} y={745} start={L(4, 0.35)} color={VIO} soft size={46}>Pick: for dots not in neat rows</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const TW = 870, TH = 330;
const Card: React.FC<{ x: number; y: number; start: number; letter: string; value: string; bad?: number; children: React.ReactNode }> = ({ x, y, start, letter, value, bad = INF, children }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: TW, height: TH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />
      <Label x={x + 30} y={y + 12} center={false} size={60} weight={900} color={RED} start={start}>{letter} {value}</Label>
      {f >= bad && <Label x={x + TW - 90} y={y + 12} center={false} size={60} weight={900} color={RED} start={bad}>✗</Label>}
      {children}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const [x1, x2, y1, y2] = [60, 990, 140, 490];
  return (
    <>
      <Card x={x1} y={y1} start={L(0)} letter="A" value="19" bad={L(1, 0.7)}>
        <Eq x={x1 + 40} y={y1 + 85} size={48} start={L(0, 0.2)} tex={T`1 + 2 + \cdots + 19 = 190`} />
        <Label x={x1 + 40} y={y1 + 165} center={false} size={48} start={L(0, 0.65)} color={RED}>but the last row = n − 1</Label>
        <Eq x={x1 + 40} y={y1 + 235} size={48} start={L(1, 0.3)} tex={T`n = 19:\; 1 + \cdots + 18 = 171`} />
      </Card>
      <Card x={x2} y={y1} start={L(2)} letter="C" value="21" bad={L(2, 0.7)}>
        <Eq x={x2 + 40} y={y1 + 90} size={48} start={L(2, 0.25)} tex={T`\text{edge dots} = n + 1 = 21`} />
        <Label x={x2 + 40} y={y1 + 190} center={false} size={48} start={L(2, 0.65)} color={RED}>but the question asks for n</Label>
      </Card>
      <Card x={x1} y={y2} start={L(3)} letter="D" value="28" bad={L(3, 0.65)}>
        <Eq x={x1 + 40} y={y2 + 100} size={52} start={L(3, 0.25)} tex={T`\dfrac{28 \times 27}{2} = 378 \ne 190`} />
      </Card>
      <Card x={x2} y={y2} start={L(4)} letter="E" value="38" bad={L(5, 0.8)}>
        <Eq x={x2 + 40} y={y2 + 85} size={48} start={L(4, 0.4)} tex={T`38 \times 10 = 380`} />
        <Label x={x2 + 40} y={y2 + 165} center={false} size={48} start={L(5, 0.45)} color={RED}>38 and 10: not neighbors</Label>
        <Eq x={x2 + 40} y={y2 + 235} size={48} start={L(5, 0.6)} tex={T`\text{we need } n(n-1)`} />
      </Card>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; sz: number; y?: number; m?: number; x?: number }> = ({ w, sz, y = 180, m = INF, x = RX }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {'Same kind of triangle: (0,\u00a00), (n,\u00a01), (1,\u00a0n). Count'} the dots inside AND on the edges: {mk(m, 'together 67')}. What is n?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig gridAt={0} insAt={L(1, 0.2)} edgeAt={L(1, 0.2)} labelsAt={0} />
      <Chip x={RX} y={600} start={0} color={GRN} size={64}>Your turn!</Chip>
      <VCard w={960} sz={48} m={L(1, 0.5)} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={500} start={0} color={GRN} size={64}>Your turn!</Chip>
    <VCard x={60} w={1240} sz={52} y={150} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const VarSol: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 4);
  const rowAt = [L(1, 0.1), L(1, 0.25), L(1, 0.4), L(1, 0.55), L(1, 0.7)];
  return (
    <>
      <Fig gridAt={0} edgeAt={0} oLift={L(0, 0.2)} rowAt={rowAt} insAt={INF} edgeGreen={L(1, 0.85)} labelsAt={0} />
      <Eq x={RX} y={160} size={60} start={L(0, 0.55)} tex={T`67 - 1 = 66`} />
      <Label x={RX} y={250} center={false} size={50} weight={800} color={OK} start={L(1, 0.9)}>last row = n dots</Label>
      <Eq x={RX} y={330} size={52} start={L(2, 0.5)} tex={T`1 + 2 + \cdots + n = \dfrac{n(n+1)}{2} = 66`} />
      <Eq x={RX} y={470} size={56} start={L(3, 0.4)} tex={T`n(n+1) = 132 = 11 \times 12`} />
      <Badge x={RX} y={600} start={L(4, 0.5)} text="n = 11" />
      <Confetti x={1400} y={640} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig gridAt={0} insAt={INF} rowAt={[0, 0, 0, 0, 0]} tint edgeAt={0} labelsAt={0} end={L(2, 0.05)} />
      <Chip x={RX} y={200} start={L(0, 0.2)} color={VIO} size={54} end={L(2, 0.05)}>Count in slanted rows.</Chip>
      <Chip x={RX} y={300} start={L(0, 0.6)} color={RED} soft size={54} end={L(2, 0.05)}>Check the LAST row.</Chip>
      <EqSplit x={RX} y={440} size={52} end={L(2, 0.05)} parts={[[T`\text{area} = \text{inside} + \dfrac{\text{edge}}{2} - 1`, L(1, 0.3)]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-small': Small,
  'sol1-rows': Rows,
  'sol1-solve': Solve,
  'sol2-area': Area,
  'sol2-edge': Edge,
  'sol2-pick': PickS,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the big triangle with no dots drawn (a drawn dot set would show 15, not 190).
export const Thumb: React.FC = () => {
  const o: P = [50, 540], p: P = [530, 460], q: P = [130, 60];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="h">n = <span style={{ color: RED }}>19</span>?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <svg width={660} height={600} style={{ position: 'absolute', left: 0, top: 0 }}>
          <polygon points={[o, p, q].map((v) => v.join(',')).join(' ')} fill={VIO} fillOpacity={0.22} stroke={VIO} strokeWidth={12} strokeLinejoin="round" />
        </svg>
        <div style={{ position: 'absolute', left: 225, top: 350, transform: 'translate(-50%, -50%)', textAlign: 'center', lineHeight: 1 }}>
          <div style={{ fontSize: 126, fontWeight: 900, color: OK }}>190</div>
          <div style={{ fontSize: 70, fontWeight: 900 }}>dots</div>
        </div>
        <div style={{ position: 'absolute', left: 530, top: 375, fontSize: 48, fontWeight: 900, color: VIO }}>(n, 1)</div>
        <div style={{ position: 'absolute', left: 160, top: 22, fontSize: 48, fontWeight: 900, color: VIO }}>(1, n)</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
