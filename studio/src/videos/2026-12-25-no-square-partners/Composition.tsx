import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-no-square-partners';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const RED = C.red;
const NEU = '#e8eaf1';
const GREY = '#64748b';
const G1 = '#0cc281';
const G2 = '#7b61ff';
const G3 = '#f59e0b';
const G5 = '#3b82f6';
const G6 = '#ec4899';
const G7 = '#14b8a6';
const G10 = '#a16207';
const G11 = '#4f46e5';
const AMBER_FILL = '#fff1cf';

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
}) => <EqSplit x={x} y={y} parts={[[tex, start]]} size={size} color={color} center={center} end={end} />;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; pad?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, pad = '6px 28px', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: pad, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 76 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <circle cx="20" cy="20" r="19" fill={RED} />
      <path d="M12 12 L28 28 M28 12 L12 28" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
    </svg>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 76 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <circle cx="20" cy="20" r="19" fill={OK} />
      <path d="M11 21 L18 28 L30 13" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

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

/** A drawn line from (x1,y1) to (x2,y2) that grows from the start. */
const Edge: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; color: string; w?: number; thin?: number; dash?: boolean }> = ({ x1, y1, x2, y2, start, color, w = 12, thin = INF, dash = false }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0) return null;
  const sw = f >= thin ? 4 : w;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash ? '14 12' : undefined} />
    </svg>
  );
};

const Spark: React.FC<{ x: number; y: number; start: number; color?: string }> = ({ x, y, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f > start + 40) return null;
  const t = (f - start) / 40;
  return (
    <svg width={200} height={200} viewBox="-100 -100 200 200" style={{ position: 'absolute', left: x - 100, top: y - 100, opacity: 1 - t }}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        const r1 = 30 + 20 * t, r2 = 50 + 40 * t;
        return <line key={i} x1={Math.cos(a) * r1} y1={Math.sin(a) * r1} x2={Math.cos(a) * r2} y2={Math.sin(a) * r2} stroke={color} strokeWidth={9} strokeLinecap="round" />;
      })}
    </svg>
  );
};

// ---------- tiles and the 1-50 grid ----------
const Tile: React.FC<{ x: number; y: number; t: number; n: number | string; fill?: string; ink?: string; border?: string; opacity?: number; scale?: number; rot?: number; fs?: number; z?: number }> = ({
  x, y, t, n, fill = NEU, ink = C.ink, border = '#cfd4e2', opacity = 1, scale = 1, rot = 0, fs, z,
}) => (
  <div style={{ position: 'absolute', left: x, top: y, width: t, height: t, boxSizing: 'border-box', borderRadius: t * 0.18, background: fill, color: ink, border: `5px solid ${border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? (t >= 100 ? 72 : 48), fontWeight: 900, opacity, transform: `scale(${scale}) rotate(${rot}deg)`, whiteSpace: 'nowrap', zIndex: z }}>
    {n}
  </div>
);

type TS = { fill?: string; ink?: string; border?: string; opacity?: number; scale?: number; dx?: number; dy?: number; hide?: boolean; moved?: boolean; strokes?: [number, string][]; ring?: string };
const GX = 110, GY = 230, GSTEP = 90, GT = 82;
const cell = (n: number, y0 = GY): [number, number] => [GX + ((n - 1) % 10) * GSTEP, y0 + Math.floor((n - 1) / 10) * GSTEP];
const STROKE: [number, number, number, number][] = [[8, 74, 74, 8], [8, 8, 74, 74]];

const Grid: React.FC<{ N?: number; y0?: number; start?: number; fn?: (n: number, f: number) => TS | undefined }> = ({ N = 50, y0 = GY, start = 0, fn }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: N }, (_, i) => i + 1).map((n) => {
        const s = fn?.(n, f) ?? {};
        const [bx, by] = cell(n, y0);
        const ghost = s.hide || s.moved;
        const moving = (s.dx ?? 0) !== 0 || (s.dy ?? 0) !== 0;
        return (
          <div key={n}>
            {ghost ? <div style={{ position: 'absolute', left: bx, top: by, width: GT, height: GT, boxSizing: 'border-box', borderRadius: GT * 0.18, border: '4px dashed #dfe3ee', opacity: 0.8 }} /> : null}
            {s.hide ? null : (
              <div style={{ position: 'absolute', left: 0, top: 0, zIndex: moving ? 5 : 1 }}>
                {s.ring ? <div style={{ position: 'absolute', left: bx + (s.dx ?? 0) - 9, top: by + (s.dy ?? 0) - 9, width: GT + 18, height: GT + 18, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${s.ring}` }} /> : null}
                <Tile x={bx + (s.dx ?? 0)} y={by + (s.dy ?? 0)} t={GT} n={n} fill={s.fill} ink={s.ink} border={s.border} scale={s.scale} opacity={(s.opacity ?? 1) * ease(f, start, 8)} />
                {s.strokes?.map(([st, col], k) => {
                  const p = ease(f, st, 10);
                  if (p <= 0) return null;
                  const [a, b, c, d] = STROKE[k % 2];
                  return (
                    <svg key={k} width={GT} height={GT} style={{ position: 'absolute', left: bx, top: by }}>
                      <line x1={a} y1={b} x2={a + (c - a) * p} y2={b + (d - b) * p} stroke={col} strokeWidth={9} strokeLinecap="round" />
                    </svg>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};

const pulse = (f: number, s: number, dur = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / dur)));

// ---------- groups ----------
type G = { lo: number; col: string; nums: number[]; x: number; y: number };
const GROUPS: G[] = [
  { lo: 1, col: G1, nums: [1, 4, 9, 16, 25, 36, 49], x: 1060, y: 170 },
  { lo: 2, col: G2, nums: [2, 8, 18, 32, 50], x: 1060, y: 270 },
  { lo: 3, col: G3, nums: [3, 12, 27, 48], x: 1060, y: 370 },
  { lo: 5, col: G5, nums: [5, 20, 45], x: 1060, y: 470 },
  { lo: 6, col: G6, nums: [6, 24], x: 1060, y: 570 },
  { lo: 7, col: G7, nums: [7, 28], x: 1440, y: 570 },
  { lo: 10, col: G10, nums: [10, 40], x: 1060, y: 670 },
  { lo: 11, col: G11, nums: [11, 44], x: 1440, y: 670 },
];
const GROUPED = GROUPS.flatMap((g) => g.nums);
const ALONE = Array.from({ length: 50 }, (_, i) => i + 1).filter((n) => !GROUPED.includes(n));
const slot = (g: G, i: number, dx = 0): [number, number] => [g.x + 120 + i * 90 + dx, g.y];
const slotOf = (n: number, dx = 0): { g: G; pos: [number, number]; i: number } => {
  const g = GROUPS.find((q) => q.nums.includes(n))!;
  const i = g.nums.indexOf(n);
  return { g, pos: slot(g, i, dx), i };
};

const Badge: React.FC<{ x: number; y: number; start: number; col: string; n: number | string; t?: number; end?: number }> = ({ x, y, start, col, n, t = 82, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: t, height: t, borderRadius: '50%', background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: ease(f, start, 6), transform: `scale(${pop(f, start)})` }}>{n}</div>
  );
};

/** The group rows on the panel: badge + tiles, each shown from its frame; `fn` styles a tile. */
const PanelRows: React.FC<{ dx?: number; start?: number; only?: number[]; fn?: (n: number, f: number) => TS | undefined }> = ({ dx = 0, start = 0, only, fn }) => {
  const f = useCurrentFrame();
  return (
    <>
      {GROUPS.filter((g) => !only || only.includes(g.lo)).map((g) => (
        <div key={g.lo}>
          <Badge x={g.x + dx} y={g.y} start={start} col={g.col} n={g.lo} />
          {g.nums.map((n, i) => {
            const s = fn?.(n, f) ?? {};
            const [x, y] = slot(g, i, dx);
            return (
              <div key={n}>
                {s.ring ? <div style={{ position: 'absolute', left: x - 9, top: y - 9, width: GT + 18, height: GT + 18, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${s.ring}` }} /> : null}
                <Tile x={x} y={y} t={GT} n={n} fill={s.fill ?? g.col} ink={s.ink ?? '#fff'} border={s.border ?? g.col} opacity={(s.opacity ?? 1) * ease(f, start, 8)} scale={s.scale} />
              </div>
            );
          })}
        </div>
      ))}
    </>
  );
};

// ---------- question card and the five choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; variant?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, variant = false }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>At least how many different numbers must you pick from {mk(m1, <Tex tex={T`1`} size={sz} />)} to {mk(m1, <Tex tex={T`30`} size={sz} />)} to be {mk(m2, 'SURE')} that two of them multiply to a perfect square?</>
      ) : (
        <>A set of numbers is chosen from {mk(m1, <Tex tex={T`\{1, 2, \ldots, 50\}`} size={sz} />)} so that {mk(m2, 'the product of no two different numbers in the set is a perfect square')}. {mk(m3, 'What is the largest possible size of the set?')}</>
      )}
    </div>
  );
};
const CHOICES = ['25', '30', '31', '32', '36'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pulse(f, pulses[i]);
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? G2 : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ fontSize: Math.max(48, size * 0.8), color: green ? '#fff' : G2 }}>{'ABCDE'[i]}</span>
            <span>{c}</span>
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

const fly = (f: number, s: number, from: [number, number], to: [number, number], dur = 22) => {
  const p = ease(f, s, dur);
  return { dx: (to[0] - from[0]) * p, dy: (to[1] - from[1]) * p, p };
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stamp = at(scene, 0, 0.45), cross = at(scene, 0, 0.78), L1 = at(scene, 1, 0.05), tag = at(scene, 1, 0.45);
  const [x2, y2] = cell(2), [x8, y8] = cell(8);
  const out = (n: number) => ((n === 2 || n === 8) && f >= L1 ? { scale: 1 + 0.18 * ease(f, L1, 12), border: RED, fill: '#ffe4e4' } : undefined);
  return (
    <>
      <Grid fn={out} />
      <Win from={stamp - 2} to={L1 + 6}>
        <div style={{ position: 'absolute', left: 1180, top: 300, fontSize: 230, fontWeight: 900, color: G2, transform: `scale(${pop(f, stamp)})`, opacity: ease(f, stamp, 8) }}>30?</div>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={1190} y1={310} x2={1190 + 380 * ease(f, cross, 10)} y2={310 + 300 * ease(f, cross, 10)} stroke={RED} strokeWidth={26} strokeLinecap="round" />
          <line x1={1570} y1={310} x2={1570 - 380 * ease(f, cross + 6, 10)} y2={310 + 300 * ease(f, cross + 6, 10)} stroke={RED} strokeWidth={26} strokeLinecap="round" />
        </svg>
      </Win>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {f >= L1 ? <path d={`M${x2 + 41} ${y2 - 10} Q${(x2 + x8) / 2 + 41} ${y2 - 130} ${x8 + 41} ${y8 - 10}`} fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" strokeDasharray="16 12" opacity={ease(f, L1, 10)} /> : null}
      </svg>
      <Chip x={(x2 + x8) / 2 + 41} y={y2 - 100} center start={L1 + 8} color={RED} size={60}>×</Chip>
      <Spark x={(x2 + x8) / 2 + 41} y={y2 - 70} start={L1 + 8} />
      <Label x={1060} y={430} center={false} start={tag} size={56} color={RED} w={760}>no two multiply to a square</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const p = [at(scene, 3, 0.2), at(scene, 3, 0.36), at(scene, 3, 0.52), at(scene, 3, 0.68), at(scene, 3, 0.84)];
  return (
    <>
      <QCard x={60} y={170} w={1800} sz={60} m1={at(scene, 0, 0.5)} m2={at(scene, 1, 0.1)} m3={at(scene, 2, 0.1)} />
      <ChoiceRow x={150} y={560} size={72} start={at(scene, 3, 0)} pulses={p} />
      <Chip x={960} y={760} center start={at(scene, 4, 0.1)} color={G2} size={56}>Hi, I'm Vantee</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const dots = (cols: number, rows: number, x: number, y: number, s: number, col: string) =>
    Array.from({ length: cols * rows }, (_, i) => (
      <circle key={i} cx={x + (i % cols) * 70} cy={y + Math.floor(i / cols) * 70} r={24} fill={col} opacity={ease(f, s + i * 2, 6)} />
    ));
  return (
    <>
      <Win from={0} to={L1}>
        <EqSplit x={160} y={330} size={120} parts={[[T`16 =`, at(scene, 0, 0.3)], [T`4 \times 4`, at(scene, 0, 0.62)]]} />
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{dots(4, 4, 1210, 280, at(scene, 0, 0.62), G1)}</svg>
        <Label x={1280} y={600} start={at(scene, 0, 0.62)} size={56} color={G1}>a perfect square</Label>
      </Win>
      <Win from={L1} to={L2}>
        <Tile x={300} y={250} t={140} n={2} fill={AMBER_FILL} border={RED} />
        <Tile x={800} y={250} t={140} n={8} fill={AMBER_FILL} border={RED} />
        <Edge x1={450} y1={320} x2={790} y2={320} start={at(scene, 1, 0.45)} color={RED} />
        <Eq x={300} y={470} start={at(scene, 1, 0.45)} tex={T`2 \times 8 = 16`} size={110} />
        <Cross x={1180} y={270} start={at(scene, 1, 0.75)} size={110} />
        <Label x={1340} y={280} center={false} start={at(scene, 1, 0.75)} size={56} color={RED}>clash!</Label>
      </Win>
      <Win from={L2}>
        <Tile x={300} y={250} t={140} n={2} fill={AMBER_FILL} border={OK} />
        <Tile x={800} y={250} t={140} n={5} fill={AMBER_FILL} border={OK} />
        <Eq x={300} y={470} start={at(scene, 2, 0.25)} tex={T`2 \times 5 = 10`} size={110} />
        <Tick x={1020} y={270} start={at(scene, 2, 0.55)} size={110} />
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{dots(5, 2, 1300, 300, at(scene, 2, 0.35), G2)}</svg>
        <Label x={1440} y={470} start={at(scene, 2, 0.55)} size={52} color={G2}>not a square</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1300} sz={52} y={160} />
    <ChoiceRow x={60} y={600} size={60} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- sol1-clash ----------
const Clash: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const P2: [number, number] = [960, 220], P8: [number, number] = [520, 560], P18: [number, number] = [1340, 560];
  const a = at(scene, 0, 0.12), b = at(scene, 0, 0.55), c = at(scene, 1, 0.1);
  const big = (n: number, p: [number, number], s: number) => (
    <div style={{ opacity: ease(f, s, 8) }}><Tile x={p[0] - 70} y={p[1] - 70} t={140} n={n} fill={AMBER_FILL} border={f >= L2 ? G2 : RED} scale={1} /></div>
  );
  return (
    <>
      {big(2, P2, 0)}{big(8, P8, 0)}{big(18, P18, 0)}
      <Edge x1={P2[0] - 40} y1={P2[1] + 60} x2={P8[0] + 40} y2={P8[1] - 60} start={a} color={RED} thin={L2} />
      <Edge x1={P2[0] + 40} y1={P2[1] + 60} x2={P18[0] - 40} y2={P18[1] - 60} start={b} color={RED} thin={L2} />
      <Edge x1={P8[0] + 80} y1={P8[1]} x2={P18[0] - 80} y2={P18[1]} start={c} color={RED} thin={L2} />
      <Win from={0} to={L2}>
        <Eq x={400} y={330} center start={a + 8} tex={T`2 \times 8 = 16`} size={64} color={RED} />
        <Eq x={1500} y={330} center start={b + 8} tex={T`2 \times 18 = 36`} size={64} color={RED} />
        <Eq x={930} y={650} center start={c + 8} tex={T`8 \times 18 = 144 = 12 \times 12`} size={64} color={RED} />
      </Win>
      <Label x={930} y={350} start={L2 + 8} size={170} weight={900} color={G2}>?</Label>
    </>
  );
};

// ---------- sol1-leftover ----------
const SqBox: React.FC<{ x: number; y: number; w: number; start: number; children: React.ReactNode }> = ({ x, y, w, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 90, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${G1}`, background: 'rgba(12,194,129,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, opacity: ease(f, start, 8), transform: `scale(${pop(f, start)})` }}>{children}</div>
  );
};
const Leftover: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const lab = at(scene, 1, 0.55);
  // rows: n, square part, leftover, colour, row start, badge start
  const rows: { n: number; sq: number; lo: number; col: string; y: number; s: number; sq_s: number; b: number }[] = [
    { n: 8, sq: 4, lo: 2, col: G2, y: 190, s: at(scene, 0, 0.3), sq_s: at(scene, 0, 0.5), b: lab },
    { n: 18, sq: 9, lo: 2, col: G2, y: 310, s: at(scene, 0, 0.7), sq_s: at(scene, 0, 0.85), b: lab },
    { n: 2, sq: 1, lo: 2, col: G2, y: 430, s: at(scene, 1, 0.25), sq_s: at(scene, 1, 0.3), b: lab },
    { n: 12, sq: 4, lo: 3, col: G3, y: 550, s: at(scene, 2, 0.05), sq_s: at(scene, 2, 0.25), b: at(scene, 2, 0.45) },
    { n: 16, sq: 16, lo: 1, col: G1, y: 670, s: at(scene, 2, 0.6), sq_s: at(scene, 2, 0.7), b: at(scene, 2, 0.85) },
  ];
  return (
    <>
      {rows.map((r) => {
        const p = f >= r.b ? 1 + 0.2 * pulse(f, r.b) : 1;
        return (
          <div key={r.n}>
            <Eq x={230} y={r.y + 4} start={r.s} tex={`${r.n} =`} size={80} />
            <SqBox x={470} y={r.y + 14} w={r.sq >= 10 ? 150 : 110} start={r.sq_s}>{r.sq}</SqBox>
            <Eq x={r.sq >= 10 ? 650 : 610} y={r.y + 4} start={r.sq_s + 4} tex={T`\times`} size={80} />
            {f >= r.sq_s + 8 && f < r.b ? <div style={{ position: 'absolute', left: r.sq >= 10 ? 760 : 720, top: r.y + 18, fontSize: 64, fontWeight: 900, opacity: ease(f, r.sq_s + 8, 8) }}>{r.lo}</div> : null}
            {f >= r.b ? <div style={{ position: 'absolute', left: r.sq >= 10 ? 760 : 720, top: r.y + 14, transform: `scale(${p})` }}><Badge x={0} y={0} start={r.b} col={r.col} n={r.lo} t={90} /></div> : null}
          </div>
        );
      })}
      <Chip x={1010} y={310} start={lab} color={G2} size={60}>← leftover</Chip>
      <Label x={1010} y={430} center={false} start={lab + 10} size={52} color={C.muted} w={800}>the last part: no square left to pull out</Label>
    </>
  );
};

// ---------- sol1-same ----------
const Same: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  return (
    <>
      <EqSplit x={150} y={190} size={100} parts={[[T`8 \times 18 =`, at(scene, 0, 0.18)], [T`4`, at(scene, 0, 0.5)], [T`\times 9`, at(scene, 0, 0.62)], [T`\times 2`, at(scene, 0, 0.78)], [T`\times 2`, at(scene, 0, 0.88)]]} />
      <SqBox x={160} y={398} w={120} start={at(scene, 1, 0.12)}>4</SqBox>
      <Eq x={300} y={384} start={at(scene, 1, 0.14)} tex={T`\times`} size={80} />
      <SqBox x={380} y={398} w={120} start={at(scene, 1, 0.2)}>9</SqBox>
      <Eq x={520} y={384} start={at(scene, 1, 0.22)} tex={T`\times`} size={80} />
      <SqBox x={600} y={398} w={210} start={at(scene, 1, 0.3)}>2 × 2</SqBox>
      <Label x={380} y={520} center start={at(scene, 1, 0.45)} size={52} color={G1}>all squares</Label>
      <Eq x={150} y={600} start={at(scene, 1, 0.7)} tex={T`= (2 \times 3 \times 2)^2 = 12^2`} size={96} />
      <Chip x={1100} y={380} start={at(scene, 1, 0.85)} color={RED} size={56}>same leftover → clash</Chip>
    </>
  );
};

// ---------- sol1-diff ----------
const Diff: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const px = (k: number) => 340 + k * 130;
  const primes = [2, 2, 3, 5];
  const sA = at(scene, 0, 0.6);
  const a3 = at(scene, 1, 0.5);
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={150} y={170} size={96} parts={[[T`6 \times 10 =`, at(scene, 0, 0.12)], [T`2 \times 3`, at(scene, 0, 0.3)], [T`\times 2 \times 5`, at(scene, 0, 0.45)]]} />
        <Eq x={150} y={330} start={sA} tex={T`=`} size={96} />
        {[1, 2, 3].map((k) => (
          <div key={`x${k}`} style={{ position: 'absolute', left: px(k) - 52, top: 316, fontSize: 80, fontWeight: 900, color: C.muted, opacity: ease(f, sA + k * 5, 8) }}>×</div>
        ))}
        {primes.map((p, k) => {
          const lone = k >= 2 && f >= a3;
          const pl = lone ? 1 + 0.18 * pulse(f, a3) : 1;
          return (
            <div key={k} style={{ position: 'absolute', left: px(k), top: 316, fontSize: 100, fontWeight: 900, color: lone ? RED : C.ink, opacity: ease(f, sA + k * 5, 8), transform: `scale(${pl})` }}>{p}</div>
          );
        })}
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {f >= at(scene, 1, 0.1) ? <path d={`M${px(0) + 14} 450 L${px(0) + 14} 485 L${px(1) + 36} 485 L${px(1) + 36} 450`} fill="none" stroke={G1} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, at(scene, 1, 0.1), 10)} /> : null}
        </svg>
        <Label x={px(0) + 25} y={510} start={at(scene, 1, 0.2)} size={52} color={G1}>the twos pair up</Label>
        <Label x={px(2) + 20} y={450} start={a3} size={52} color={RED} center={false} w={400}>no partner</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Label x={960} y={190} start={L2 + 4} size={60} color={G2}>A leftover never repeats a prime</Label>
        <Chip x={300} y={330} start={at(scene, 2, 0.25)} color={RED} soft size={64}><Tex tex={T`2 \times 2 \times 3`} size={64} color={RED} /> <span>leftover?</span></Chip>
        <Eq x={300} y={510} start={at(scene, 2, 0.5)} tex={T`2 \times 2 \times 3 =`} size={100} />
        <SqBox x={1000} y={535} w={130} start={at(scene, 2, 0.6)}>4</SqBox>
        <Eq x={1150} y={510} start={at(scene, 2, 0.62)} tex={T`\times 3`} size={100} />
        <Label x={1100} y={650} start={at(scene, 2, 0.7)} size={56} color={G1}>pull out the 4!</Label>
      </Win>
      <Win from={L3} to={L4}>
        {[{ cx: 700, col: G6, t: 'leftover 6' }, { cx: 1060, col: G10, t: 'leftover 10' }].map((c, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: c.cx - 230, top: 220, width: 460, height: 460, borderRadius: '50%', boxSizing: 'border-box', border: `8px solid ${c.col}`, background: `${c.col}22`, opacity: ease(f, L3 + i * 14, 10) }} />
            <Label x={c.cx} y={150} start={L3 + i * 14} size={52} color={c.col}>{c.t}</Label>
          </div>
        ))}
        <Label x={880} y={405} start={at(scene, 3, 0.3)} size={100} weight={900}>2</Label>
        <Label x={600} y={405} start={at(scene, 3, 0.45)} size={100} weight={900} color={f >= at(scene, 3, 0.7) ? RED : C.ink}>3</Label>
        <Label x={1160} y={405} start={at(scene, 3, 0.45)} size={100} weight={900} color={f >= at(scene, 3, 0.7) ? RED : C.ink}>5</Label>
      </Win>
      <Win from={L4}>
        <Card x={150} y={230} w={900} h={190} start={L4} color={G1} />
        <Label x={190} y={160} center={false} start={L4 + 6} size={48} color={G1}>square part</Label>
        <Eq x={190} y={260} start={at(scene, 4, 0.15)} tex={T`4 \times 9 = (2 \cdot 2)(3 \cdot 3)`} size={80} />
        <Label x={190} y={440} center={false} start={at(scene, 4, 0.4)} size={52} color={G1} w={860}>primes come in pairs: they can't help</Label>
        <Label x={1130} y={250} center={false} start={at(scene, 4, 0.5)} size={56} color={RED} w={560}>the lone prime stays alone</Label>
        <Tile x={1480} y={340} t={140} n={5} fill="#ffe4e4" border={RED} opacity={ease(f, at(scene, 4, 0.5), 8)} />
        <Chip x={960} y={650} center start={at(scene, 4, 0.8)} color={G1} size={56}>different leftovers → no clash</Chip>
      </Win>
    </>
  );
};

// ---------- sol1-groups ----------
const COUNT_AT = [0.92, 0.88, 0.88, 0.88];
const Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 5);
  const at13 = at(scene, 5, 0.1), grey = at(scene, 5, 0.5);
  const tStart: Record<number, number> = {};
  GROUPS.forEach((g, gi) => {
    g.nums.forEach((n, i) => {
      if (gi < 4) tStart[n] = at(scene, gi, [0.4, 0.15, 0.2, 0.2][gi] + i * [0.07, 0.1, 0.12, 0.14][gi]);
      else tStart[n] = at(scene, 4, [0.1, 0.2, 0.3, 0.4][gi - 4] + (n >= 20 ? 0.45 : 0) * 1);
    });
  });
  // partners arrive after their small number
  const fn = (n: number): TS | undefined => {
    if (GROUPED.includes(n)) {
      const { g, pos } = slotOf(n);
      const [bx, by] = cell(n);
      const m = fly(f, tStart[n], [bx, by], pos);
      const col = m.p > 0.15 ? g.col : undefined;
      return { dx: m.dx, dy: m.dy, moved: m.p > 0.02, fill: col, ink: col ? '#fff' : undefined, border: col, scale: 1 };
    }
    if (n === 13) return { scale: 1 + 0.3 * pulse(f, at13), border: f >= at13 ? RED : undefined, fill: f >= at13 ? '#ffe4e4' : undefined };
    if (f >= grey) return { fill: GREY, ink: '#fff', border: GREY };
    return undefined;
  };
  const badgeAt = [at(scene, 0, 0.25), at(scene, 1, 0.05), at(scene, 2, 0.05), at(scene, 3, 0.05), at(scene, 4, 0.04), at(scene, 4, 0.04), at(scene, 4, 0.04), at(scene, 4, 0.04)];
  return (
    <>
      <Grid fn={fn} />
      {GROUPS.map((g, gi) => <Badge key={g.lo} x={g.x} y={g.y} start={badgeAt[gi]} col={g.col} n={g.lo} />)}
      {GROUPS.slice(0, 4).map((g, gi) => (
        <Label key={g.lo} x={slot(g, g.nums.length - 1)[0] + 96} y={g.y + 4} center={false} start={at(scene, gi, COUNT_AT[gi])} size={64} color={g.col} weight={900}>{g.nums.length}</Label>
      ))}
      <Chip x={1765} y={622} center={false} start={at(scene, 4, 0.9)} color={G2} size={48} pad="4px 18px">× 4</Chip>
      <Eq x={110} y={700} start={at13 + 8} tex={T`4 \times 13 = 52 > 50`} size={68} color={RED} />
    </>
  );
};

// ---------- sol1-count ----------
const countGrid = (f: number, ringAt = INF): ((n: number) => TS | undefined) => (n) => {
  if (GROUPED.includes(n)) return { hide: true };
  const r = ALONE.indexOf(n);
  return { fill: GREY, ink: '#fff', border: GREY, ring: f >= ringAt + r * 2 ? G2 : undefined };
};
const CountScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  return (
    <>
      <Grid fn={countGrid(f, at(scene, 1, 0.35))} />
      <Win from={0} to={L1}><PanelRows /></Win>
      <Win from={0} to={L1}><EqSplit x={110} y={715} size={64} parts={[[T`7`, at(scene, 0, 0.22)], [T`+ 5`, at(scene, 0, 0.34)], [T`+ 4`, at(scene, 0, 0.43)], [T`+ 3`, at(scene, 0, 0.52)], [T`+ 4 \times 2`, at(scene, 0, 0.6)], [T`= 27`, at(scene, 0, 0.85)]]} /></Win>
      <Chip x={1060} y={80} start={at(scene, 0, 0.05)} end={L1} color={G1} size={56}>8 groups</Chip>
      <Chip x={1060} y={320} start={L1} color={G1} size={56}>8 groups</Chip>
      <Eq x={1060} y={450} start={L1 + 4} tex={T`50 - 27 = 23`} size={84} />
      <EqSplit x={1060} y={610} size={92} parts={[[T`8 + 23 =`, at(scene, 2, 0.15)], [<span key="b" style={{ display: 'inline-block', width: 150, height: 90, boxSizing: 'border-box', border: `6px dashed ${G2}`, borderRadius: 20 }} />, at(scene, 2, 0.5)]]} />
    </>
  );
};

// ---------- sol1-answer ----------
const AnswerScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const end = at(scene, 1, 1);
  const tryAt = at(scene, 0, 0.18), dim = at(scene, 0, 0.42), firsts = at(scene, 0, 0.55);
  const green = at(scene, 1, 0.12);
  const firstOf = GROUPS.map((g) => g.nums[0]);
  const panel = (n: number): TS | undefined => {
    const g = slotOf(n).g;
    const isFirst = firstOf.includes(n);
    const gi = firstOf.indexOf(n);
    if (g.lo === 2 && n === 8) {
      if (f < tryAt) return undefined;
      if (f < dim) return { border: RED, scale: 1 + 0.12 * pulse(f, tryAt) };
      return { opacity: 0.25 };
    }
    if (g.lo === 2 && n === 2 && f >= tryAt && f < dim) return { border: RED };
    if (isFirst) {
      if (f >= green) return { fill: OK, border: OK, scale: 1 + 0.1 * pulse(f, green + gi * 3) };
      if (f >= firsts + gi * 5 && g.lo !== 2) return { scale: 1 + 0.1 * pulse(f, firsts + gi * 5), ring: '#333333' };
      return undefined;
    }
    if (f >= firsts) return { opacity: 0.35 };
    return undefined;
  };
  const gridFn = (n: number): TS | undefined => {
    if (GROUPED.includes(n)) return { hide: true };
    const r = ALONE.indexOf(n);
    if (f >= green + r) return { fill: OK, ink: '#fff', border: OK };
    return { fill: GREY, ink: '#fff', border: GREY };
  };
  return (
    <>
      <Grid fn={gridFn} />
      <PanelRows fn={panel} />
      <Chip x={1600} y={160} start={tryAt} end={dim + 8} color={RED} size={48}>2 × 8 clash!</Chip>
      <EqSplit x={110} y={715} size={78} parts={[[T`8 + 23 =`, green + 4], [T`31`, at(scene, 1, 0.71)]]} lastColor={OK} />
      <Chip x={720} y={720} start={at(scene, 1, 0.86)} color={OK} size={64}>C  31</Chip>
      <Confetti x={960} y={450} start={end} seed={31} />
      <Chime start={end} />
    </>
  );
};

// ---------- sol2-idea ----------
const Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const firsts = GROUPS.map((g) => g.nums[0]);
  const fn = (n: number): TS | undefined => {
    const gi = firsts.indexOf(n);
    if (gi >= 0 && f >= at(scene, 0, 0.3) + gi * 6) return { fill: AMBER_FILL, border: GROUPS[gi].col, scale: 1 + 0.12 * pulse(f, at(scene, 0, 0.3) + gi * 6) };
    return undefined;
  };
  return (
    <>
      <Grid fn={fn} />
      <Label x={1060} y={190} center={false} start={at(scene, 0, 0.15)} size={52} color={G2}>smallest in each group = leftover</Label>
      {GROUPS.map((g, gi) => (
        <Tile key={g.lo} x={1060 + gi * 92} y={290} t={82} n={g.nums[0]} fill={g.col} ink="#fff" border={g.col} opacity={ease(f, at(scene, 0, 0.3) + gi * 6, 8)} scale={pop(f, at(scene, 0, 0.3) + gi * 6)} />
      ))}
      <Label x={1060} y={450} center={false} w={800} start={at(scene, 1, 0.25)} size={56} color={G2}>no square bigger than 1 divides it</Label>
      <Chip x={1060} y={600} start={at(scene, 1, 0.55)} color={RED} soft size={52}><Tex tex="12" size={52} color={RED} /> ✗ <span>4 divides it</span></Chip>
      <Chip x={1060} y={700} start={at(scene, 1, 0.75)} color={OK} soft size={52}><Tex tex="10" size={52} color={OK} /> ✓ <span>no square</span></Chip>
    </>
  );
};

// ---------- sol2-cross ----------
const M4 = Array.from({ length: 12 }, (_, i) => 4 * (i + 1));
const M9 = [9, 18, 27, 36, 45];
const crossFn = (f: number, st: { m4: (i: number) => number; m9: (i: number) => number; m25: (i: number) => number; m49: number }, pulses?: Record<number, number>) => (n: number): TS | undefined => {
  const strokes: [number, string][] = [];
  const i4 = M4.indexOf(n), i9 = M9.indexOf(n);
  if (i4 >= 0) strokes.push([st.m4(i4), RED]);
  if (i9 >= 0) strokes.push([st.m9(i9), G3]);
  if (n === 25 || n === 50) strokes.push([st.m25(n === 25 ? 0 : 1), G5]);
  if (n === 49) strokes.push([st.m49, G2]);
  const on = strokes.some(([s]) => f >= s);
  const sc = pulses?.[n] !== undefined ? 1 + 0.22 * pulse(f, pulses[n]) : 1;
  return strokes.length ? { strokes, opacity: on ? 0.55 : 1, scale: sc } : pulses?.[n] !== undefined ? { scale: sc } : undefined;
};
const Cross2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3);
  const st = {
    m4: (i: number) => at(scene, 0, 0.1 + i * 0.045),
    m9: (i: number) => at(scene, 1, 0.08 + i * 0.12),
    m25: (i: number) => at(scene, 2, 0.15 + i * 0.12),
    m49: at(scene, 2, 0.75),
  };
  const pul: Record<number, number> = {};
  [16, 32, 48, 36].forEach((n, i) => { pul[n] = L3 + 20 + i * 8; });
  return (
    <>
      <Grid fn={crossFn(f, st, pul)} />
      <Chip x={1060} y={230} start={at(scene, 0, 0.62)} color={RED} size={52}>multiples of 4: 12</Chip>
      <Chip x={1060} y={330} start={at(scene, 1, 0.78)} color={G3} size={52}>multiples of 9: 5</Chip>
      <Chip x={1060} y={430} start={at(scene, 2, 0.35)} color={G5} size={52}>multiples of 25: 2</Chip>
      <Chip x={1060} y={530} start={at(scene, 2, 0.9)} color={G2} size={52}>multiples of 49: 1</Chip>
      <Label x={1060} y={650} center={false} w={800} start={L3 + 20} size={52} color={C.muted}>16 = 4 × 4, 36 = 4 × 9: already gone</Label>
    </>
  );
};

// ---------- sol2-total ----------
const FULL = { m4: () => 0, m9: () => 0, m25: () => 0, m49: 0 };
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const lit = at(scene, 1, 0.8);
  const base = crossFn(INF, FULL);
  const fn = (n: number): TS | undefined => {
    const s = base(n) ?? {};
    const out = { ...s, strokes: s.strokes?.map(([, c]) => [0, c] as [number, string]), opacity: s.strokes ? 0.55 : 1 };
    if (n === 36) return { ...out, scale: 1 + 0.2 * pulse(f, at(scene, 0, 0.6)) };
    if (!s.strokes && f >= lit + (n % 10) * 2) return { fill: OK, ink: '#fff', border: OK };
    return out;
  };
  return (
    <>
      <Grid fn={fn} />
      <EqSplit x={1060} y={210} size={72} parts={[[T`12 + 5 + 2 + 1 =`, at(scene, 0, 0.1)], [T`20`, at(scene, 0, 0.45)]]} />
      <Chip x={1060} y={330} start={at(scene, 0, 0.62)} color={G3} soft size={48}>36 counted twice</Chip>
      <Eq x={1060} y={450} start={L1 + 4} tex={T`20 - 1 = 19`} size={80} />
      <Eq x={1060} y={570} start={at(scene, 1, 0.55)} tex={T`50 - 19 = 31`} size={80} />
      <Chip x={1060} y={720} start={at(scene, 2, 0.45)} color={G2} size={52}>Long list? Cross out.</Chip>
    </>
  );
};

// ---------- traps ----------
const Strikes2: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y }}>
      <Tile x={0} y={0} t={GT} n={36} opacity={0.6} />
      <svg width={GT} height={GT} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={8} y1={74} x2={74} y2={8} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        <line x1={8} y1={8} x2={74} y2={74} stroke={G3} strokeWidth={9} strokeLinecap="round" />
      </svg>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L1 = at(scene, 1);
  const LX = 60, RX = 980, CW = 880;
  const head = (x: number, y: number, ch: string, s: number, e: number) => <Chip x={x} y={y} start={s} end={e} color={RED} size={60}>{ch}</Chip>;
  const sq = [1, 4, 9, 16, 25, 36, 49];
  const slideT = at(scene, 0, 0.7);
  const s = ease(f, slideT, 24);
  const boxStart = at(scene, 3, 0.35);
  const bx = (i: number) => LX + 40 + (i % 8) * 100, by = (i: number) => 330 + Math.floor(i / 8) * 90;
  return (
    <>
      {/* B */}
      <Card x={LX} y={160} w={CW} h={680} start={0} end={L3} />
      {head(LX + 40, 190, 'B', 0, L3)}
      <Cross x={LX + CW - 120} y={190} start={at(scene, 1, 0.85)} end={L3} />
      <Win from={0} to={L1}>
        <EqSplit x={LX + 200} y={185} size={72} parts={[[T`30 = 31 - 1`, at(scene, 0, 0.35)]]} />
        <Label x={LX + 40} y={310} center={false} start={at(scene, 0, 0.45)} size={48} color={C.muted}>the squares group: one can join</Label>
        {sq.map((n, i) => {
          const x = LX + 40 + i * 110, y = 420;
          const mv = n === 49;
          return (
            <div key={n} style={{ opacity: ease(f, at(scene, 0, 0.5) + i * 3, 8) }}>
              <div style={{ position: 'absolute', left: x, top: y, width: GT, height: GT, boxSizing: 'border-box', borderRadius: 15, border: `4px dashed ${G1}` }} />
              <Tile x={x} y={mv ? y + 140 * s : y} t={GT} n={n} fill={mv ? OK : '#fff'} ink={mv ? '#fff' : G1} border={G1} />
            </div>
          );
        })}
        <Label x={LX + 40} y={700} center={false} start={slideT + 24} size={52} color={OK}>one square joins the set</Label>
      </Win>
      <Win from={L1} to={L3}>
        <EqSplit x={LX + 200} y={185} size={72} parts={[[T`30 = 50 - 20`, L1 + 6]]} />
        <Strikes2 x={LX + 60} y={340} start={L1 + 12} />
        <Label x={LX + 170} y={355} center={false} start={L1 + 20} size={52} color={G3}>counted twice</Label>
        <Label x={LX + 40} y={500} center={false} w={780} start={L1 + 40} size={52} color={C.muted}>counting it twice removes one number too many</Label>
      </Win>
      {/* D */}
      <Card x={RX} y={160} w={CW} h={680} start={L2} end={L4} />
      {head(RX + 40, 190, 'D', L2, L4)}
      <Eq x={RX + 200} y={185} start={L2 + 6} end={L4} tex={T`32 = 50 - 18`} size={72} />
      <Eq x={RX + 40} y={340} start={at(scene, 2, 0.45)} end={L4} tex={T`18 = 12 + 5 + 2 - 1`} size={72} />
      <Tile x={RX + 40} y={500} t={GT} n={49} opacity={ease(f, at(scene, 2, 0.7), 8)} />
      <Label x={RX + 150} y={515} center={false} start={at(scene, 2, 0.7)} end={L4} size={52} color={RED}>left uncrossed</Label>
      <Cross x={RX + CW - 120} y={190} start={at(scene, 2, 0.9)} end={L4} />
      {/* E */}
      <Card x={LX} y={160} w={CW} h={680} start={L3} />
      {head(LX + 40, 190, 'E', L3, INF)}
      <Eq x={LX + 200} y={185} start={L3 + 6} tex={T`36`} size={72} />
      {Array.from({ length: 31 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: bx(i), top: by(i), width: GT, height: GT, boxSizing: 'border-box', borderRadius: 15, border: `4px dashed ${G2}`, opacity: ease(f, L3 + 10 + i * 1.5, 6) }} />
      ))}
      <Eq x={LX + 40} y={700} start={at(scene, 3, 0.55)} tex={T`32 > 31, \; 36 > 31`} size={64} color={RED} />
      <Tile x={bx(0)} y={by(0) - 240 * (1 - ease(f, boxStart, 16))} t={GT} n={2} opacity={ease(f, boxStart - 10, 6)} fill={G2} ink="#fff" border={G2} />
      <Tile x={bx(0) + 60} y={by(0) - 240 * (1 - ease(f, boxStart + 22, 16))} t={GT} n={8} opacity={ease(f, boxStart + 12, 6)} fill={RED} ink="#fff" border={RED} z={3} />
      <Spark x={bx(0) + 41} y={by(0) + 20} start={boxStart + 38} />
      <Cross x={LX + CW - 120} y={190} start={at(scene, 3, 0.85)} />
      {/* A */}
      <Card x={RX} y={160} w={CW} h={680} start={L4} />
      {head(RX + 40, 190, 'A', L4, INF)}
      <Eq x={RX + 200} y={185} start={L4 + 6} tex={T`25 = 50 \div 2`} size={72} />
      <Chip x={RX + 40} y={400} start={at(scene, 4, 0.6)} color={OK} soft size={52}>possible, not the largest</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={110} y={135} start={0} color={C.primary} size={56}>Your turn!</Chip>
      <Grid N={30} y0={260} fn={(n) => ({ opacity: ease(f, 4 + n, 6) })} />
      <QCard x={110} y={570} w={1700} sz={52} variant m1={at(scene, 1, 0.1)} m2={at(scene, 1, 0.55)} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1250} sz={52} variant />
    <Grid N={30} y0={470} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- variant-sol ----------
const V4 = [4, 8, 12, 16, 20, 24, 28];
const V9 = [9, 18, 27];
const VGROUP = [1, 2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17, 19, 21, 22, 23, 26, 29, 30];
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const s4 = (i: number) => at(scene, 0, 0.15 + i * 0.07);
  const s9 = (i: number) => at(scene, 0, 0.7 + i * 0.1);
  const s25 = at(scene, 1, 0.15);
  const boxPos = (i: number): [number, number] => [1060 + (i % 8) * 100, 230 + Math.floor(i / 8) * 100];
  const tile8 = at(scene, 3, 0.55);
  const fn = (n: number): TS | undefined => {
    const strokes: [number, string][] = [];
    const i4 = V4.indexOf(n), i9 = V9.indexOf(n);
    if (i4 >= 0) strokes.push([s4(i4), RED]);
    if (i9 >= 0) strokes.push([s9(i9), G3]);
    if (n === 25) strokes.push([s25, G5]);
    if (f >= L3) {
      const bi = VGROUP.indexOf(n);
      if (bi >= 0) {
        const m = fly(f, L3 + 6 + bi * 4, cell(n), boxPos(bi), 20);
        return { dx: m.dx, dy: m.dy, moved: m.p > 0.02, fill: G1, ink: '#fff', border: G1 };
      }
      if (n === 8) {
        const bt = boxPos(1);
        const m = fly(f, tile8, cell(8), [bt[0], bt[1] - 72], 20);
        return { dx: m.dx, dy: m.dy, moved: m.p > 0.02, fill: RED, ink: '#fff', border: RED, strokes: [] };
      }
      return { opacity: 0.45, strokes };
    }
    return strokes.length ? { strokes, opacity: f >= strokes[0][0] ? 0.55 : 1 } : undefined;
  };
  return (
    <>
      <Grid N={30} fn={fn} />
      <Win from={0} to={L3}>
        <Chip x={1060} y={210} start={s4(6) + 8} color={RED} size={46} pad="6px 22px">multiples of 4: 7</Chip>
        <Chip x={1060} y={310} start={s9(2) + 8} color={G3} size={46} pad="6px 22px">multiples of 9: 3</Chip>
        <Chip x={1060} y={410} start={s25 + 8} color={G5} size={46} pad="6px 22px">multiples of 25: 1</Chip>
        <Eq x={1060} y={520} start={at(scene, 1, 0.55)} tex={T`36 > 30`} size={72} color={RED} />
        <Eq x={1060} y={610} start={at(scene, 2, 0.1)} tex={T`7 + 3 + 1 = 11`} size={76} />
        <EqSplit x={1060} y={700} size={76} parts={[[T`30 - 11 =`, at(scene, 2, 0.45)], [T`19`, at(scene, 2, 0.6)], [<span key="g" style={{ fontSize: 52, color: G1 }}>groups</span>, at(scene, 2, 0.7)]]} lastColor={G1} />
      </Win>
      {Array.from({ length: 19 }, (_, i) => {
        const [x, y] = boxPos(i);
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: GT, height: GT, boxSizing: 'border-box', borderRadius: 15, border: `4px dashed ${G1}`, opacity: ease(f, L3 + i, 6) }} />;
      })}
      <Spark x={boxPos(1)[0] + 41} y={boxPos(1)[1] + 41} start={tile8 + 20} />
      <Eq x={1060} y={500} start={tile8 + 20} tex={T`2 \times 8 = 16`} size={72} color={RED} />
      <EqSplit x={1060} y={640} size={96} parts={[[T`19 + 1 =`, L4 + 2], [T`20`, at(scene, 4, 0.7)]]} lastColor={OK} />
      <Chip x={110} y={640} start={at(scene, 4, 0.75)} color={OK} size={60}>Answer: 20</Chip>
      <Confetti x={1500} y={560} start={at(scene, 4, 0.9)} seed={20} />
      <Chime start={at(scene, 4, 0.9)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const firsts = GROUPS.map((g) => g.nums[0]);
  const fn = (n: number): TS | undefined => {
    if (!firsts.includes(n)) return { opacity: 0.55, scale: slotOf(n).g.lo === 1 ? 1 + 0.1 * pulse(f, at(scene, 1, 0.55)) : 1 };
    const gi = firsts.indexOf(n);
    return { ring: '#333333', scale: 1 + 0.1 * pulse(f, L1 + 30 + gi * 4) };
  };
  return (
    <>
      <Win from={0} to={L1}>
        <Eq x={200} y={200} start={at(scene, 0, 0.12)} tex={T`8 = 4 \times 2`} size={96} />
        <Eq x={200} y={340} start={at(scene, 0, 0.3)} tex={T`18 = 9 \times 2`} size={96} />
        <Chip x={1000} y={270} start={at(scene, 0, 0.5)} color={G2} size={60}>same leftover: 2</Chip>
        <Eq x={200} y={520} start={at(scene, 0, 0.7)} tex={T`8 \times 18 = 12^2`} size={110} color={G1} />
      </Win>
      <Win from={L1} to={L2 + 400}>
        <PanelRows dx={-420} start={L1 + 4} fn={fn} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-clash': Clash,
  'sol1-leftover': Leftover,
  'sol1-same': Same,
  'sol1-diff': Diff,
  'sol1-groups': Groups,
  'sol1-count': CountScene,
  'sol1-answer': AnswerScene,
  'sol2-idea': Idea,
  'sol2-cross': Cross2,
  'sol2-total': Total,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): tiles 1-10, 2 and 8 tilted and outlined red with "2 × 8 = 16". No answer, no groups.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How many', <span key="s">can <span style={{ color: RED }}>stay?</span></span>]}>
    <div style={{ position: 'relative', width: 650, height: 600 }}>
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
        const x = ((n - 1) % 5) * 132, y = n <= 5 ? 20 : 350;
        const hot = n === 2 || n === 8;
        return <Tile key={n} x={x} y={y} t={122} n={n} fs={72} fill={hot ? '#ffe4e4' : NEU} border={hot ? RED : '#cfd4e2'} rot={n === 2 ? -8 : n === 8 ? 8 : 0} scale={hot ? 1.08 : 1} />;
      })}
      <div style={{ position: 'absolute', left: 325, top: 212, transform: 'translateX(-50%)', background: RED, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap' }}>2 × 8 = 16</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
