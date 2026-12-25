import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-first-thirty-equal-steps';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

/** Scene-relative frame where `needle` starts in line i (estimated from its place in the text). */
const w = (s: Scene, i: number, needle: string, nth = 0) => {
  const t = s.lines[i].text;
  let k = -1;
  for (let j = 0; j <= nth; j++) {
    k = t.indexOf(needle, k + 1);
    if (k < 0) throw new Error(`"${needle}" #${nth} not in ${s.id}:${i}`);
  }
  return at(s, i, Math.min(0.92, 0.04 + 0.86 * (k / t.length)));
};
const lineEnd = (s: Scene, i: number) => Math.min(s.lines[i].from + s.lines[i].frames - 4, at(s, i, 0.96));
const lerp = (p: number, a: number, b: number) => a + (b - a) * p;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- building blocks ----------
type Part = [string, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; gap?: number; center?: boolean }> = ({
  x, y, parts, size = 60, color = C.ink, lastColor, gap = 12, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: center ? 'translateX(-50%)' : undefined }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', zIndex: 5, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w: ww, h, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: ww, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w: ww, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: ww * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A group that shows from `from` to `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const CountBadge: React.FC<{ cx: number; cy: number; text: string; start: number }> = ({ cx, cy, text, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 200, top: cy - 70, width: 400, height: 140, borderRadius: 70, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {text}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- tiles, braces, arrows ----------
type Lay = { x: number; y: number; w: number; h: number };
const Tiles: React.FC<{ n: number; lay: (i: number) => Lay; start?: number; stag?: number; color?: (i: number) => string; text?: (i: number) => React.ReactNode; size?: number }> = ({
  n, lay, start = -99, stag = 0, color = () => MET, text, size = 52,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const s = start + i * stag;
        if (f < s) return null;
        const L = lay(i);
        const col = color(i);
        return (
          <div key={i} style={{ position: 'absolute', left: L.x, top: L.y, width: L.w, height: L.h, boxSizing: 'border-box', borderRadius: Math.min(14, L.w / 3), background: '#fff', border: `${L.w > 40 ? 5 : 4}px solid ${col}`, boxShadow: `inset 0 0 0 100px ${col}22`, transform: `scale(${Math.min(1.08, pop(f, s))})`, opacity: ease(f, s, 5), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: col }}>
            {text?.(i)}
          </div>
        );
      })}
    </>
  );
};

/** A bracket under tiles (ticks point up) with a pill label centred on its line. */
const Brace: React.FC<{ x0: number; x1: number; y: number; color: string; label: React.ReactNode; start: number; end?: number; glow?: number; size?: number }> = ({
  x0, x1, y, color, label, start, end = INF, glow = INF, size = 52,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = f >= glow ? 0.5 + 0.5 * Math.sin((f - glow) / 5) : 0;
  return (
    <>
      <div style={{ position: 'absolute', left: x0, top: y - 22, width: (x1 - x0) * ease(f, start, 14), height: 22, boxSizing: 'border-box', borderLeft: `7px solid ${color}`, borderRight: `7px solid ${color}`, borderBottom: `7px solid ${color}`, borderRadius: '0 0 6px 6px', opacity: g ? 1 : 1 }} />
      <div style={{ position: 'absolute', left: (x0 + x1) / 2, top: y - size * 0.62, transform: `translateX(-50%) scale(${pop(f, start + 6)})`, opacity: ease(f, start + 6, 6), whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${color}`, borderRadius: 999, padding: '0 30px', fontSize: size, fontWeight: 900, color, lineHeight: 1.25, boxShadow: g ? `0 0 0 ${6 + 8 * g}px rgba(245,159,10,0.45)` : '0 4px 14px rgba(30,40,80,0.10)' }}>
        {label}
      </div>
    </>
  );
};

const VArrow: React.FC<{ x: number; y1: number; y2: number; start: number; color?: string }> = ({ x, y1, y2, start, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12), len = (y2 - y1) * p;
  return (
    <div style={{ position: 'absolute', left: x - 4, top: y1, width: 8, height: Math.max(0, len), background: color, borderRadius: 4, opacity: 0.9 }}>
      {p > 0.9 && <div style={{ position: 'absolute', left: -9, bottom: -4, width: 0, height: 0, borderLeft: '13px solid transparent', borderRight: '13px solid transparent', borderTop: `20px solid ${color}` }} />}
    </div>
  );
};

type BraceDef = { n: number; label: React.ReactNode; color: string; y: number; start: number; end?: number; glow?: number };
const RowGeo = { x0: 90, pitch: 58, w: 52, h: 60 };
const rowLay = (g: { x0: number; pitch: number; w: number; h: number }, y: number) => (i: number): Lay => ({ x: g.x0 + i * g.pitch, y, w: g.w, h: g.h });
const braceEnd = (g: { x0: number; pitch: number; w: number }, n: number) => g.x0 + (n - 1) * g.pitch + g.w;

/** A row of blank equal tiles with braces under it. */
const Figure: React.FC<{ n: number; g: { x0: number; pitch: number; w: number; h: number }; y: number; braces: BraceDef[]; start?: number; stag?: number; size?: number }> = ({ n, g, y, braces, start = -99, stag = 0, size = 52 }) => (
  <>
    <Tiles n={n} lay={rowLay(g, y)} start={start} stag={stag} />
    {braces.map((b, k) => (
      <Brace key={k} x0={g.x0} x1={braceEnd(g, b.n)} y={b.y} color={b.color} label={b.label} start={b.start} end={b.end} glow={b.glow} size={size} />
    ))}
  </>
);

// ---------- the question card and the choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; fade?: number }> = ({ x = 60, y, w: ww, sz, fade = 8, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, fade) }}>
      In a list of numbers, {mk(m1, 'each number is the same amount more')} than the one before. The {mk(m2, <>first 10 numbers add up to <Tex tex="100" size={sz} /></>)}, and the {mk(m3, <>first 20 numbers add up to <Tex tex="400" size={sz} /></>)}. What is the sum of the first 30 numbers?
    </div>
  );
};
const CHOICES = ['600', '700', '800', '900', '1200'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; fade?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, fade = 8, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, fade) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const BR = (s: number, y: number, n: number, lab: React.ReactNode, col: string): BraceDef => ({ n, label: lab, color: col, y, start: s });

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g = RowGeo;
  return (
    <Figure n={30} g={g} y={250} start={0} stag={1} size={64}
      braces={[BR(at(scene, 0, 0.18), 470, 10, '100', GRN), BR(at(scene, 0, 0.42), 610, 20, '400', VIO), BR(at(scene, 0, 0.72), 750, 30, '?', AMB)]} />
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = RowGeo;
  const pulses = ['Six', 'seven', 'eight', 'nine', 'twelve'].map((x) => w(scene, 4, x));
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const arcs = [0, 1, 2, 3, 4];
  return (
    <>
      <Tiles n={30} lay={rowLay(g, 235)} />
      {arcs.map((k) => {
        const s = L2 + 20 + k * 8;
        if (f < s) return null;
        const x = g.x0 + k * g.pitch + g.w / 2;
        return (
          <svg key={k} style={{ position: 'absolute', left: x, top: 170, overflow: 'visible', opacity: ease(f, s, 8) }} width={g.pitch} height={60}>
            <path d={`M 0 56 Q ${g.pitch / 2} 0 ${g.pitch} 56`} stroke={VIO} strokeWidth={6} fill="none" strokeLinecap="round" />
            <path d={`M ${g.pitch - 12} 40 L ${g.pitch} 58 L ${g.pitch - 24} 56`} stroke={VIO} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      })}
      <Label x={520} y={150} start={L2 + 30} center={false} size={52} color={VIO}>+ same amount</Label>
      <Brace x0={g.x0} x1={braceEnd(g, 10)} y={330} color={GRN} label="100" start={L3 + 20} />
      <Brace x0={g.x0} x1={braceEnd(g, 20)} y={395} color={VIO} label="400" start={w(scene, 2, 'twenty')} />
      <Brace x0={g.x0} x1={braceEnd(g, 30)} y={460} color={AMB} label="?" start={L4 + 20} />
      {f >= L2 - 4 && <QCard y={525} w={1800} sz={48} fade={6} m1={L2 + 10} m2={L3} m3={w(scene, 2, 'twenty')} />}
      {f >= L2 - 4 && <ChoiceRow x={90} y={765} size={48} start={L2 + 10} pulses={pulses} gap={16} />}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = RowGeo;
  const L2 = at(scene, 1);
  const gl = L2 + 10;
  return (
    <>
      <QCard y={140} w={1800} sz={48} fade={3} />
      <ChoiceRow x={90} y={385} size={48} start={0} fade={3} gap={16} />
      <Tiles n={30} lay={rowLay(g, 560)} />
      <Chip x={90} y={480} start={w(scene, 0, 'first number')} color={GRN} soft size={48}>first number = ?</Chip>
      <Chip x={600} y={480} start={w(scene, 0, 'the step')} color={VIO} soft size={48}>step = ?</Chip>
      <Brace x0={g.x0} x1={braceEnd(g, 10)} y={700} color={GRN} label="100" start={-99} glow={gl} />
      <Brace x0={g.x0} x1={braceEnd(g, 20)} y={790} color={VIO} label="400" start={-99} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const g = { x0: 60, pitch: 38, w: 34, h: 40 };
  return (
    <>
      <QCard y={140} w={1230} sz={48} fade={3} />
      <ChoiceRow x={60} y={505} size={48} start={0} fade={3} gap={14} />
      <Tiles n={30} lay={rowLay(g, 600)} />
      <Brace x0={g.x0} x1={braceEnd(g, 10)} y={675} color={GRN} label="100" start={-99} size={48} />
      <Brace x0={g.x0} x1={braceEnd(g, 20)} y={735} color={VIO} label="400" start={-99} size={48} />
      <Brace x0={g.x0} x1={braceEnd(g, 30)} y={795} color={AMB} label="?" start={-99} size={48} />
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- blocks layout (3 rows of k) ----------
type BG = { k: number; x0: number; pitch: number; w: number; h: number; ys: number[] };
const BL30: BG = { k: 10, x0: 260, pitch: 80, w: 72, h: 84, ys: [180, 380, 590] };
const BCOL = [GRN, VIO, AMB];
const blockLay = (g: BG, i: number): Lay => ({ x: g.x0 + (i % g.k) * g.pitch, y: g.ys[Math.floor(i / g.k)], w: g.w, h: g.h });

/** Tiles that slide from one long row into three stacked blocks. */
const Cut: React.FC<{ n: number; row: { x0: number; pitch: number; w: number; h: number; y: number }; g: BG; at0: number; dur?: number; colorAt?: number }> = ({ n, row, g, at0, dur = 26, colorAt }) => {
  const f = useCurrentFrame();
  const p = ease(f, at0, dur);
  return (
    <Tiles n={n} lay={(i) => {
      const a = { x: row.x0 + i * row.pitch, y: row.y, w: row.w, h: row.h };
      const b = blockLay(g, i);
      return { x: lerp(p, a.x, b.x), y: lerp(p, a.y, b.y), w: lerp(p, a.w, b.w), h: lerp(p, a.h, b.h) };
    }} color={(i) => (f >= (colorAt ?? at0) ? BCOL[Math.floor(i / g.k)] : MET)} />
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, start, color, children }) => (
  <Chip x={x} y={y} start={start} color={color} soft size={52}>{children}</Chip>
);

// ---------- solution 1 ----------
const Blocks: SceneComponent = ({ scene }) => {
  const g = BL30;
  const L = (i: number, t = 0) => at(scene, i, t);
  const y0 = g.ys[0], y1 = g.ys[1];
  const mid = (a: number, b: number) => (a + b) / 2;
  return (
    <>
      <Cut n={30} row={{ ...RowGeo, y: 300 }} g={g} at0={w(scene, 0, 'cut')} />
      <Label x={40} y={y0 + 14} start={L(1)} center={false} size={48} color={GRN}>Block 1</Label>
      <Label x={40} y={y1 + 14} start={L(2)} center={false} size={48} color={VIO}>Block 2</Label>
      <Label x={40} y={g.ys[2] + 14} start={L(5, 0.05)} center={false} size={48} color={AMB}>Block 3</Label>
      <Tag x={1100} y={y0 + 4} start={w(scene, 1, 'one hundred')} color={GRN}>= 100</Tag>
      <EqSplit x={1100} y={y1 + 10} size={60} parts={[[T`400 - 100`, w(scene, 2, 'Four')], [T`= 300`, w(scene, 2, 'leaves')]]} />
      {/* L4: first column, tile 1 -> tile 11 */}
      <VArrow x={g.x0 + g.w / 2} y1={y0 + g.h + 4} y2={y1 - 24} start={w(scene, 3, 'ten steps after')} />
      <Chip x={1100} y={284} start={w(scene, 3, 'ten steps after')} color={VIO} soft size={48}>+ 10 steps</Chip>
      {/* L5: second column, then all ten */}
      <VArrow x={g.x0 + g.pitch + g.w / 2} y1={y0 + g.h + 4} y2={y1 - 24} start={L(4)} />
      {Array.from({ length: 8 }, (_, k) => (
        <VArrow key={k} x={g.x0 + (k + 2) * g.pitch + g.w / 2} y1={y0 + g.h + 4} y2={y1 - 24} start={w(scene, 4, 'all ten') + k * 3} />
      ))}
      {/* L6: block 3 the same way */}
      {Array.from({ length: 10 }, (_, k) => (
        <VArrow key={k} x={g.x0 + k * g.pitch + g.w / 2} y1={y1 + g.h + 4} y2={g.ys[2] - 24} start={L(5) + k * 2} />
      ))}
      <Chip x={1100} y={485} start={L(5)} color={VIO} soft size={48}>+ 10 steps</Chip>
      <Label x={mid(1100, 1880)} y={g.ys[2] + 12} start={w(scene, 5, 'grows')} size={52} color={VIO}>block totals grow equally</Label>
      <div style={{ display: 'none' }}>{mid(0, 1)}</div>
    </>
  );
};

const Third: SceneComponent = ({ scene }) => {
  const g = BL30;
  const L = (i: number, t = 0) => at(scene, i, t);
  const y0 = g.ys[0], y1 = g.ys[1], y2 = g.ys[2];
  const end = lineEnd(scene, 3);
  return (
    <>
      <Tiles n={30} lay={(i) => blockLay(g, i)} color={(i) => BCOL[Math.floor(i / g.k)]} />
      <Label x={40} y={y0 + 14} start={-99} center={false} size={48} color={GRN}>Block 1</Label>
      <Label x={40} y={y1 + 14} start={-99} center={false} size={48} color={VIO}>Block 2</Label>
      <Label x={40} y={y2 + 14} start={-99} center={false} size={48} color={AMB}>Block 3</Label>
      <Tag x={1100} y={y0 + 4} start={-99} color={GRN}>100</Tag>
      <Tag x={1100} y={y1 + 4} start={-99} color={VIO}>300</Tag>
      <EqSplit x={1100} y={y0 + 100} size={56} parts={[[T`300 - 100`, w(scene, 0, 'two hundred') - 40], [T`= 200`, w(scene, 0, 'two hundred')]]} color={VIO} />
      <EqSplit x={1100} y={y1 + 100} size={56} parts={[[T`300 + 200`, L(1, 0.3)], [T`= 500`, w(scene, 1, 'five hundred')]]} color={AMB} />
      <Tag x={1100} y={y2 + 4} start={w(scene, 1, 'five hundred')} color={AMB}>500</Tag>
      <EqSplit x={1100} y={y2 + 100} size={56} parts={[[T`100 + 300 + 500`, w(scene, 2, 'one hundred')], [T`= 900`, w(scene, 3, 'Nine')]]} lastColor={OK} />
      <ChoiceRow x={90} y={782} size={48} start={-99} fade={1} greenAt={w(scene, 3, 'Nine')} gap={16} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const L3 = L(2), L6 = L(5);
  const bg: BG = { k: 10, x0: 260, pitch: 80, w: 72, h: 64, ys: [150, 270, 0] };
  const stepTiles = (i: number) => ({ x: 100 + i * 175, y: 170, w: 150, h: 100 });
  const slots = [0, 1, 2, 3, 4, 5, 6].map((k) => ({ x: 100 + k * 240, y: 170, w: 180, h: 100 }));
  const vals: (string | null)[] = ['1', '3', '5', '7', null, '57', '59'];
  const at6 = [w(scene, 5, 'One'), w(scene, 5, 'three'), w(scene, 5, 'five'), w(scene, 5, 'seven'), w(scene, 5, 'odd'), L(6, 0.05), w(scene, 5, 'fifty-nine')];
  const cx = (k: number) => slots[k].x + slots[k].w / 2;
  const arc = (a: number, b: number, d: number, col: string, s: number) => f >= s && (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: ease(f, s, 10) }} width={1920} height={1080}>
      <path d={`M ${cx(a)} 280 C ${cx(a)} ${280 + d} ${cx(b)} ${280 + d} ${cx(b)} 280`} stroke={col} strokeWidth={7} fill="none" strokeLinecap="round" />
    </svg>
  );
  return (
    <>
      {/* L1-L2: block 2 beats block 1 */}
      <Win from={0} to={L3}>
        <Tiles n={20} lay={(i) => ({ x: bg.x0 + (i % 10) * bg.pitch, y: bg.ys[Math.floor(i / 10)], w: bg.w, h: bg.h })} color={(i) => BCOL[Math.floor(i / 10)]} />
        <Label x={40} y={bg.ys[0] + 6} start={-99} center={false} size={48} color={GRN}>Block 1</Label>
        <Label x={40} y={bg.ys[1] + 6} start={-99} center={false} size={48} color={VIO}>Block 2</Label>
        {Array.from({ length: 10 }, (_, k) => (
          <VArrow key={k} x={bg.x0 + k * bg.pitch + bg.w / 2} y1={bg.ys[0] + bg.h + 4} y2={bg.ys[1] - 22} start={w(scene, 1, 'ten pairs') + k * 3} />
        ))}
        <EqSplit x={260} y={380} size={60} parts={[[T`\text{block 2} - \text{block 1} = 200`, L(0, 0.45)]]} />
        <EqSplit x={260} y={480} size={60} parts={[[T`200 \div 10 = 20`, w(scene, 1, 'ten pairs')]]} />
        <EqSplit x={260} y={580} size={60} parts={[[T`20 \div 10 = ${vc(2)}`, w(scene, 1, 'one step')]]} />
        <Chip x={880} y={578} start={w(scene, 1, 'one step')} color={VIO} soft size={52}>1 step = 2</Chip>
      </Win>
      {/* L3-L5: find the first number */}
      <Win from={L3} to={L6}>
        <Tiles n={10} lay={stepTiles} start={w(scene, 2, 'zero')} stag={7} color={() => GRN} text={(i) => <span style={{ color: VIO }}>+{i}</span>} size={56} />
        {/* tiles appear with the spoken numbers */}
        <Label x={100} y={300} start={w(scene, 2, 'first number')} center={false} size={48} color={GRN}>each = first number + steps</Label>
        <EqSplit x={100} y={380} size={60} parts={[[T`0 + 1 + \dots + 9 = ${vc('45 \\text{ steps}')}`, w(scene, 3, 'Zero')]]} />
        <EqSplit x={100} y={470} size={60} parts={[[T`45 \times 2 = 90`, w(scene, 3, 'forty-five times')]]} />
        <EqSplit x={100} y={590} size={60} parts={[[T`100 - 90 = 10`, w(scene, 4, 'One hundred')]]} />
        <EqSplit x={100} y={680} size={60} parts={[[T`10 \div 10 = 1`, w(scene, 4, 'ten copies')]]} />
        <Chip x={800} y={676} start={w(scene, 4, 'starts at')} color={GRN} size={56}>first number = 1</Chip>
      </Win>
      {/* L6-L8: odd numbers, pair the ends */}
      <Win from={L6} to={INF}>
        {[0, 1, 2, 3, 5, 6].map((k) => (
          <Tiles key={k} n={1} lay={() => slots[k]} start={k === 5 ? L(6) : at6[k]} color={() => (k < 4 ? GRN : VIO)} text={() => vals[k]} size={64} />
        ))}
        {f >= at6[4] && <div style={{ position: 'absolute', left: slots[4].x, top: slots[4].y + 6, width: slots[4].w, textAlign: 'center', fontSize: 90, fontWeight: 900, color: MET, opacity: ease(f, at6[4], 8) }}>…</div>}
        <Label x={cx(6)} y={108} start={w(scene, 5, 'thirtieth')} size={48} color={VIO}>30th</Label>
        <EqSplit x={100} y={700} size={60} parts={[[T`1 + 29 \times 2`, w(scene, 5, 'one plus')], [T`= 59`, w(scene, 5, 'fifty-nine')]]} />
        {arc(0, 6, 190, AMB, L(6, 0.05))}
        {arc(1, 5, 110, GRN, w(scene, 6, 'every pair'))}
        <EqSplit x={100} y={480} size={60} parts={[[T`1 + 59 = 60`, w(scene, 6, 'First')]]} />
        <EqSplit x={100} y={570} size={60} parts={[[T`3 + 57 = 60`, w(scene, 6, 'every pair')]]} />
        <Chip x={900} y={480} start={w(scene, 7, 'fifteen pairs')} color={VIO} soft size={52}>30 numbers = 15 pairs</Chip>
        <EqSplit x={900} y={570} size={64} parts={[[T`15 \times 60 = 900`, w(scene, 7, 'Fifteen times')]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hs = [
    { v: 'A 600', x: 100, s: 0 },
    { v: 'B 700', x: 520, s: L(2) },
    { v: 'C 800', x: 940, s: L(3) },
    { v: 'E 1200', x: 1360, s: L(4) },
  ];
  const f = useCurrentFrame();
  const L2 = L(1), L3 = L(2), L4 = L(3), L5 = L(4);
  const cur = (k: number) => (k === 0 ? f < L3 : k === 1 ? f >= L3 && f < L4 : k === 2 ? f >= L4 && f < L5 : f >= L5);
  const bars = [{ x: 480, h: 60, c: GRN, t: 'Block 1' }, { x: 840, h: 180, c: VIO, t: 'Block 2' }, { x: 1200, h: 300, c: AMB, t: 'Block 3' }];
  return (
    <>
      {hs.map((h, k) => (
        <Chip key={h.v} x={h.x} y={150} start={h.s} color={RED} size={56}><span style={{ opacity: cur(k) ? 1 : 0.35 }}>{h.v}</span></Chip>
      ))}
      <Card x={100} y={250} w={1720} h={560} start={0} />
      {/* A: average twenty */}
      <Win from={0} to={L3}>
        <EqSplit x={200} y={300} size={64} parts={[[T`400 \div 20 = 20`, w(scene, 0, 'average')]]} />
        <EqSplit x={200} y={400} size={64} parts={[[T`20 \times 30 = 600`, w(scene, 0, 'thirty times')]]} color={f >= L2 ? RED : C.ink} />
        <Strike x={190} y={452} w={440} start={w(scene, 1, 'pull')} />
        <Tiles n={10} lay={(i) => ({ x: 200 + i * 150, y: 540, w: 130, h: 90 })} start={L2 + 6} stag={3} color={() => VIO} text={(i) => <span>{41 + 2 * i}</span>} size={52} />
        <Label x={200} y={655} start={w(scene, 1, 'all bigger')} center={false} size={52} color={RED}>the next ten: all more than 20</Label>
      </Win>
      {/* B: 400 + 300 */}
      <Win from={L3} to={L4}>
        <EqSplit x={200} y={300} size={64} parts={[[T`400 + 300 = 700`, w(scene, 2, 'Seven')]]} />
        {bars.map((b, k) => (
          <div key={k} style={{ position: 'absolute', left: b.x, top: 700 - b.h, width: 240, height: b.h, boxSizing: 'border-box', borderRadius: '14px 14px 0 0', background: `${b.c}33`, border: `6px solid ${b.c}`, borderBottom: 'none', opacity: ease(f, L3 + 20 + k * 16, 10) }} />
        ))}
        <Chip x={780} y={430} start={w(scene, 2, 'again')} color={RED} soft size={48}>block 2 again?</Chip>
        <Label x={1000} y={330} start={w(scene, 2, 'But block')} center={false} size={48} color={RED}>block 3 is bigger</Label>
        {bars.map((b, k) => <Label key={k} x={b.x + 120} y={708} start={L3 + 20 + k * 16} size={48} color={b.c}>{b.t}</Label>)}
      </Win>
      {/* C: double 400 */}
      <Win from={L4} to={L5}>
        <EqSplit x={200} y={300} size={64} parts={[[T`2 \times 400 = 800`, w(scene, 3, 'Eight')]]} />
        <EqSplit x={200} y={420} size={64} parts={[[T`800 - 400 = 400`, w(scene, 3, 'only')]]} color={RED} />
        <Label x={200} y={540} start={w(scene, 3, 'only')} center={false} size={52} color={RED}>block 3 would be only 400</Label>
        <Label x={200} y={640} start={w(scene, 3, 'four hundred.')} center={false} size={52} color={OK}>but block 3 is really 500</Label>
      </Win>
      {/* E: triple 400 */}
      <Win from={L5} to={INF}>
        <EqSplit x={200} y={290} size={64} parts={[[T`3 \times 400 = 1200`, w(scene, 4, 'Twelve')]]} />
        {bars.map((b, k) => (
          <div key={k} style={{ position: 'absolute', left: b.x - 100, top: 690 - b.h * 0.9, width: 240, height: b.h * 0.9, boxSizing: 'border-box', borderRadius: '14px 14px 0 0', background: `${b.c}33`, border: `6px solid ${b.c}`, borderBottom: 'none' }} />
        ))}
        <Brace x0={380} x1={980} y={745} color={VIO} label="400" start={w(scene, 4, 'But four')} />
        <Label x={1040} y={715} start={w(scene, 4, 'already')} center={false} size={48} color={RED}>covers blocks 1 and 2</Label>
        {bars.map((b, k) => <Label key={k} x={b.x + 20} y={690 - b.h * 0.9 - 58} start={w(scene, 4, 'But four')} size={48} color={b.c}>{`Block ${k + 1}`}</Label>)}
      </Win>
    </>
  );
};

// ---------- variant ----------
const VG = { x0: 210, pitch: 100, w: 90, h: 80 };
const VCard: React.FC<{ w: number; sz: number; m1?: number; m2?: number }> = ({ w: ww, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 140, width: ww, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      In a new list with equal steps, {mk(m1, <>the first 5 numbers add up to <Tex tex="50" size={sz} /></>)}. The {mk(m2, <>first 10 add up to <Tex tex="175" size={sz} /></>)}. What is the sum of the first 15?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VG;
  return (
    <>
      <Chip x={60} y={330} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard w={1800} sz={52} m1={w(scene, 0, 'first five')} m2={at(scene, 1, 0.02)} />
      <Tiles n={15} lay={rowLay(g, 440)} start={4} stag={1} />
      <Brace x0={g.x0} x1={braceEnd(g, 5)} y={600} color={GRN} label="50" start={w(scene, 0, 'fifty')} />
      <Brace x0={g.x0} x1={braceEnd(g, 10)} y={700} color={VIO} label="175" start={w(scene, 1, 'one hundred')} />
      <Brace x0={g.x0} x1={braceEnd(g, 15)} y={800} color={AMB} label="?" start={w(scene, 1, 'sum of')} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = { x0: 60, pitch: 76, w: 68, h: 60 };
  return (
    <>
      <VCard w={1230} sz={48} />
      <Chip x={60} y={410} start={0} color={GRN} size={52}>Your turn!</Chip>
      <Tiles n={15} lay={rowLay(g, 520)} />
      <Brace x0={g.x0} x1={braceEnd(g, 5)} y={650} color={GRN} label="50" start={-99} size={48} />
      <Brace x0={g.x0} x1={braceEnd(g, 10)} y={730} color={VIO} label="175" start={-99} size={48} />
      <Brace x0={g.x0} x1={braceEnd(g, 15)} y={810} color={AMB} label="?" start={-99} size={48} />
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g: BG = { k: 5, x0: 330, pitch: 120, w: 108, h: 84, ys: [180, 380, 580] };
  const end = lineEnd(scene, 4);
  return (
    <>
      <Cut n={15} row={{ x0: VG.x0, pitch: VG.pitch, w: VG.w, h: VG.h, y: 300 }} g={g} at0={0} dur={22} />
      <Label x={40} y={g.ys[0] + 14} start={w(scene, 0, 'Block one')} center={false} size={48} color={GRN}>Block 1</Label>
      <Label x={40} y={g.ys[1] + 14} start={L(1)} center={false} size={48} color={VIO}>Block 2</Label>
      <Label x={40} y={g.ys[2] + 14} start={L(2, 0.35)} center={false} size={48} color={AMB}>Block 3</Label>
      <Tag x={970} y={g.ys[0] + 4} start={w(scene, 0, 'fifty')} color={GRN}>= 50</Tag>
      <EqSplit x={1220} y={g.ys[1] + 10} size={60} parts={[[T`175 - 50`, w(scene, 1, 'one hundred')], [T`= 125`, w(scene, 1, "that's")]]} />
      <EqSplit x={1220} y={g.ys[1] + 100} size={60} parts={[[T`125 - 50 = 75`, w(scene, 2, 'seventy-five')]]} color={VIO} />
      <EqSplit x={1220} y={g.ys[2] + 10} size={60} parts={[[T`125 + 75`, w(scene, 2, 'again')], [T`= 200`, w(scene, 2, 'two hundred')]]} color={AMB} />
      <EqSplit x={1220} y={g.ys[2] + 100} size={60} parts={[[T`175 + 200`, L(3, 0.1)]]} />
      <EqSplit x={1220} y={g.ys[2] + 190} size={64} parts={[[T`= 375`, L(4, 0.1)]]} lastColor={OK} />
      <CountBadge cx={640} cy={800} text="375" start={L(4, 0.1)} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const bars = [{ x: 560, h: 120, c: GRN }, { x: 900, h: 220, c: VIO }, { x: 1240, h: 320, c: AMB }];
  return (
    <>
      <Win from={0} to={L2}>
        {bars.map((b, k) => (
          <div key={k} style={{ position: 'absolute', left: b.x, top: 720 - b.h * ease(f, 12 + k * 14, 16), width: 240, height: b.h * ease(f, 12 + k * 14, 16), boxSizing: 'border-box', borderRadius: '14px 14px 0 0', background: `${b.c}33`, border: `6px solid ${b.c}`, borderBottom: 'none' }} />
        ))}
        <Label x={680} y={730} start={14} size={48} color={GRN}>block</Label>
        <Label x={1020} y={730} start={28} size={48} color={VIO}>block</Label>
        <Label x={1360} y={730} start={42} size={48} color={AMB}>block</Label>
        <Label x={960} y={260} start={w(scene, 0, 'grow')} size={64} weight={900} color={VIO}>same jump each time</Label>
      </Win>
      <Win from={L2} to={at(scene, 2, 0.1) + 12}>
        <Chip x={100} y={330} start={w(scene, 1, 'running totals')} color={GRN} soft size={56}>running totals</Chip>
        <Label x={830} y={335} start={w(scene, 1, 'subtract')} size={64} color={C.ink}>→ subtract →</Label>
        <Chip x={1120} y={330} start={w(scene, 1, 'blocks')} color={VIO} soft size={56}>the blocks</Chip>
        <Label x={960} y={520} start={w(scene, 1, 'Then')} size={60} weight={900} color={VIO}>then look at how they grow</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep climbing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-blocks': Blocks,
  'sol1-third': Third,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a row of blank tiles and three braces, 100 / 400 / "?". No blocks, no list numbers.
export const Thumb: React.FC = () => {
  const row = { x0: 0, pitch: 22, w: 18, h: 90 };
  const pill = (y: number, col: string, t: string) => (
    <div key={t}>
      <div style={{ position: 'absolute', left: 0, top: y - 26, width: braceEnd(row, t.startsWith('10') ? 10 : t.startsWith('20') ? 20 : 30), height: 26, boxSizing: 'border-box', borderLeft: `8px solid ${col}`, borderRight: `8px solid ${col}`, borderBottom: `8px solid ${col}` }} />
      <div style={{ position: 'absolute', left: 0, top: y + 8, fontSize: 56, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>{t}</div>
    </div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Sum of', <span key="u" style={{ color: RED }}>30?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        {Array.from({ length: 30 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: row.x0 + i * row.pitch, top: 30, width: row.w, height: row.h, borderRadius: 5, border: `4px solid ${MET}`, background: '#fff', boxSizing: 'border-box' }} />
        ))}
        {pill(230, GRN, '10 numbers: 100')}
        {pill(370, VIO, '20 numbers: 400')}
        {pill(510, AMB, '30 numbers: ?')}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
