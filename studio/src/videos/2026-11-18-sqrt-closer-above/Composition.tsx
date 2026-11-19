import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-sqrt-closer-above';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ABOVE = C.primary; // closer to the root above (counts)
const BELOW = C.violet; // closer to the root below (doesn't count)
const SQ = '#9aa3ad'; // perfect squares
const HALF = C.amber; // halfway marker
const STRIP = C.blue; // growing strips in the picture
const INF = 1e9;

const tc = (col: string, s: string) => `\\textcolor{${col}}{${s}}`;

// ---------- layout helpers ----------
const Win: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b = INF, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, a, 10) * (1 - ease(f, b - 7, 7)), transform: `translateY(${(1 - ease(f, a, 12)) * 14}px)` }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; weight?: number; strike?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 46, color = C.ink, center = true, weight = 800, strike, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sp = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
      {sp > 0 && <div style={{ position: 'absolute', left: -6, top: '52%', height: 7, width: `calc(${sp * 100}% + 12px)`, background: C.red, borderRadius: 4, transform: 'rotate(-4deg)' }} />}
    </div>
  );
};

/** Bordered chip. (x, y) is its left/top; with `center` (x, y) is the middle of it. */
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; fill?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, color = C.ink, size = 48, center = false, fill = C.card, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translate(-50%, -50%)' : undefined }}>
      <div style={{ background: fill, border: `4px solid ${color}`, borderRadius: 22, padding: '6px 26px', fontSize: size, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: p, transform: `translateY(${(1 - p) * 14}px) scale(${0.92 + 0.08 * p})` }}>
        {children}
      </div>
    </div>
  );
};

/** Green pill. `chime` plays at its start (place it at the END of the line); without it the pill is a silent counter. */
const Badge: React.FC<{ x: number; y: number; start: number; text: string; size?: number; chime?: boolean; color?: string }> = ({ x, y, start, text, size = 84, chime = false, color = C.green }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      {chime && (
        <Sequence from={start} durationInFrames={60} layout="none">
          <Audio src={CHIME} volume={0.3} />
        </Sequence>
      )}
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, background: color, color: '#fff', borderRadius: 999, padding: '12px 44px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: `0 16px 40px ${color}55` }}>
          {text}
        </div>
      )}
    </>
  );
};

// ---------- number chips and strips ----------
type Kind = 'sq' | 'n' | 'ab' | 'be' | 'red' | 'ell';
type It = { t: string; k: Kind; at?: number; flip?: [number, Kind] };
const KS: Record<Kind, { bg: string; bd: string; rad: number; col: string }> = {
  sq: { bg: '#e6e9ed', bd: SQ, rad: 6, col: '#5d6673' },
  n: { bg: C.card, bd: '#c9ceda', rad: 18, col: C.ink },
  ab: { bg: 'rgba(12,194,129,0.20)', bd: ABOVE, rad: 18, col: C.ink },
  be: { bg: 'rgba(123,97,255,0.16)', bd: BELOW, rad: 18, col: C.ink },
  red: { bg: 'rgba(239,67,67,0.12)', bd: C.red, rad: 18, col: C.ink },
  ell: { bg: 'transparent', bd: 'transparent', rad: 18, col: C.muted },
};
const CH = 72;
const cw = (t: string) => (t === '…' ? 48 : Math.max(72, 24 * t.length + 36));
const GAP = 12;
const BARGAP = 48;

const layout = (items: It[], slot?: number, k = 1) => {
  let x = 0;
  const xs: number[] = [];
  items.forEach((it, i) => {
    xs.push(x);
    x += cw(it.t) + GAP;
    if (slot === i) x += BARGAP * k;
  });
  const w = x - GAP;
  const barX = slot === undefined ? 0 : xs[slot] + cw(items[slot].t) + (GAP + BARGAP * k) / 2;
  return { xs, w, barX };
};

/** A row of number chips centred on cx; an optional amber bar drops into the gap after item `slot`. */
const Strip: React.FC<{ items: It[]; cx: number; y: number; start?: number; end?: number; slot?: number; bar?: { at: number; tag?: string }; barTagSize?: number }> = ({ items, cx, y, start = 0, end = INF, slot, bar, barTagSize = 48 }) => {
  const f = useCurrentFrame();
  const k = bar ? ease(f, bar.at, 12) : 1;
  const { xs, barX } = layout(items, slot, k);
  const x0 = cx - layout(items, slot).w / 2;
  const o = 1 - ease(f, end - 8, 8);
  if (f < start || o <= 0) return null;
  return (
    <>
      {items.map((it, i) => {
        const a = it.at ?? start;
        const kind: Kind = it.flip && f >= it.flip[0] ? it.flip[1] : it.k;
        const s = KS[kind];
        const p = ease(f, a, 10);
        if (p <= 0) return null;
        const flipP = it.flip ? ease(f, it.flip[0], 10) : 0;
        const bump = it.flip ? 1 + 0.1 * Math.sin(Math.min(1, flipP) * Math.PI) : 1;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x0 + xs[i],
              top: y,
              width: cw(it.t),
              height: CH,
              boxSizing: 'border-box',
              background: s.bg,
              border: `4px solid ${s.bd}`,
              borderRadius: s.rad,
              color: s.col,
              fontSize: it.k === 'ell' ? 54 : 46,
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: p * o,
              transform: `translateY(${(1 - p) * 16}px) scale(${bump})`,
            }}
          >
            {it.t}
          </div>
        );
      })}
      {bar && slot !== undefined && f >= bar.at && (
        <>
          <div style={{ position: 'absolute', left: x0 + barX - 5, top: y - 16 + (1 - ease(f, bar.at, 12)) * -50, width: 10, height: CH + 32, borderRadius: 5, background: HALF, opacity: ease(f, bar.at, 8) * o }} />
          {bar.tag && (
            <div style={{ position: 'absolute', left: x0 + barX, top: y - 20 - barTagSize * 2.6, transform: 'translateX(-50%)', opacity: ease(f, bar.at + 6, 10) * o, whiteSpace: 'nowrap' }}>
              <Tex tex={bar.tag} size={barTagSize} color={HALF} />
            </div>
          )}
        </>
      )}
    </>
  );
};

const nums = (a: number, b: number, k: Kind = 'n', at?: number): It[] => Array.from({ length: b - a + 1 }, (_, i) => ({ t: String(a + i), k, at }));

// ---------- root ruler (ticks at lo and lo + 1) ----------
const RX = (lo: number) => (v: number) => 560 + (v - lo) * 800;

const RulerLine: React.FC<{ y: number; lo: number; o?: number; ticks?: number[] }> = ({ y, lo, o = 1, ticks }) => {
  const x = RX(lo);
  return (
    <g opacity={o}>
      <line x1={300} y1={y} x2={1620} y2={y} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      {(ticks ?? [lo, lo + 1]).map((v) => (
        <line key={v} x1={x(v)} y1={y - 22} x2={x(v)} y2={y + 22} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      ))}
    </g>
  );
};

const Dot: React.FC<{ x: number; y: number; start: number; color?: string; recolor?: [number, string] }> = ({ x, y, start, color = C.ink, recolor }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  const col = recolor && f >= recolor[0] ? recolor[1] : color;
  return <circle cx={x} cy={y} r={16 * s} fill={col} stroke="#fff" strokeWidth={4} />;
};

const HalfTick: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return <line x1={x} y1={y - 34 * p} x2={x} y2={y + 34 * p} stroke={HALF} strokeWidth={10} strokeLinecap="round" />;
};

// ---------- question text ----------
const CHOICES = ['180', '189', '190', '200', '210'];

const PromptCard: React.FC<{ marks?: number[]; width?: number; size?: number; y?: number; x?: number; fade?: boolean }> = ({ marks, width = 1760, size = 46, y = 130, x = 80, fade = false }) => {
  const f = useCurrentFrame();
  const M = (i: number, t: React.ReactNode) => (marks ? <Mark on={marks[i]}>{t}</Mark> : t);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 600, lineHeight: 1.3, ...(fade ? fadeUp(f, 0, 8) : {}) }}>
      Take each whole number <i>n</i> from {M(0, '1 to 400')}, and its square root. How many of those roots are {M(1, 'not whole')}, and {M(2, 'closer to the whole number just above')} than just below?
    </div>
  );
};

type Hi = { i: number; from: number; to?: number; color: string };
const ChoiceRow: React.FC<{ x?: number; y: number; hi?: Hi[]; start?: number; align?: 'center' | 'left'; size?: number }> = ({ x = 0, y, hi = [], start = 0, align = 'center', size = 46 }) => {
  const f = useCurrentFrame();
  const style: React.CSSProperties = align === 'center' ? { left: 0, width: 1920, justifyContent: 'center' } : { left: x };
  return (
    <div style={{ position: 'absolute', top: y, display: 'flex', gap: 22, ...style, ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const h = hi.find((q) => q.i === i && f >= q.from && (q.to === undefined || f < q.to));
        const pu = h ? 1 + 0.07 * Math.sin(Math.min(1, (f - h.from) / 18) * Math.PI) : 1;
        return (
          <div key={i} style={{ background: h ? `${h.color}1f` : C.card, border: `4px solid ${h ? h.color : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${pu})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const x = RX(3);
  const y = 640;
  return (
    <>
      <PromptCard size={44} />
      <ChoiceRow y={375} />
      <Stage>
        <RulerLine y={y} lo={3} />
      </Stage>
      <Label x={x(3)} y={y + 34} start={t(0, 0.45)} size={56}>
        3
      </Label>
      <Label x={x(4)} y={y + 34} start={t(0, 0.55)} size={56}>
        4
      </Label>
      <Eq x={960} y={y - 130} center start={t(0, 0.25)} tex={'\\sqrt{13}\\ \\text{is closer to}\\ 3\\ \\text{or}\\ 4\\ ?'} size={64} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <PromptCard size={44} marks={[t(1, 0.62), t(2, 0.3), t(2, 0.62)]} />
      <ChoiceRow y={375} hi={CHOICES.map((_, i) => ({ i, from: t(3, 0.04 + i * 0.185), to: t(3, 0.04 + (i + 1) * 0.185), color: C.primary }))} />
      <Eq x={960} y={530} center start={t(1, 0.5)} tex={'n = 1, 2, 3, \\dots, 400'} size={60} />
      <Eq x={960} y={640} center start={t(1, 0.8)} tex={'\\sqrt{n}'} size={68} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const x = RX(2);
  const yR = 640;
  return (
    <>
      <PromptCard size={34} y={130} />
      <Stage>
        <RulerLine y={yR} lo={2} />
        {f >= t(1, 0.3) && <circle cx={x(3)} cy={yR} r={34 * ease(f, t(1, 0.3), 14)} fill="none" stroke={ABOVE} strokeWidth={10} />}
        {f >= t(0, 0.18) && (
          <path d={`M${x(2)} ${yR - 50} V${yR - 82} H${x(3)} V${yR - 50}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={ease(f, t(0, 0.18), 12)} />
        )}
      </Stage>
      <Label x={x(2)} y={yR + 34} start={4} size={60}>
        2
      </Label>
      <Label x={x(3)} y={yR + 34} start={4} size={60}>
        3
      </Label>
      <Eq x={(x(2) + x(3)) / 2 - 20} y={yR - 190} center start={t(0, 0.18)} tex={'\\sqrt{8}'} size={64} />
      <Label x={(x(2) + x(3)) / 2 + 70} y={yR - 190} start={t(0, 0.22)} size={64} weight={900}>
        ?
      </Label>
      <Eq x={x(2)} y={yR + 120} center start={t(0, 0.5)} tex={'2^2 = 4'} size={56} />
      <Eq x={x(3)} y={yR + 120} center start={t(0, 0.62)} tex={'3^2 = 9'} size={56} />
      <Eq x={960} y={340} center start={t(0, 0.8)} tex={'4 < 8 < 9'} size={64} />
      <Label x={x(3)} y={yR - 175} start={t(1, 0.3)} color={ABOVE} size={44}>
        upper whole number
      </Label>
      <Chip x={1330} y={340} center={false} start={t(1, 0.62)} color={SQ} size={52} fill="#e6e9ed">
        9 <span style={{ color: C.red, fontSize: 46 }}>✗ never counts</span>
      </Chip>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => (
  <>
    {variant ? <VariantCard /> : <PromptCard width={1130} size={40} y={140} />}
    {!variant && <ChoiceRow x={80} y={700} start={10} align="left" />}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const VariantCard: React.FC<{ width?: number; size?: number; y?: number; x?: number }> = ({ width = 1130, size = 56, y = 200, x = 80 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
    From 1 to 144, how many roots are not whole, and closer to the whole number just <span style={{ color: BELOW, fontWeight: 900 }}>BELOW</span>?
  </div>
);

const VariantScene: SceneComponent = () => <VariantCard width={1500} x={210} y={300} size={62} />;

// ---- Solution 1: blocks ----
const SQUARES = new Set([1, 4, 9, 16]);

const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const row: It[] = nums(1, 16).map((it) => (SQUARES.has(Number(it.t)) ? { ...it, flip: [t(0, 0.5), 'sq'] as [number, Kind] } : it));
  const lay = layout(row);
  const rx0 = 960 - lay.w / 2;
  const ys = 270;
  const brackets: [number, number][] = [[2, 3], [5, 8], [10, 15]];
  const yR = 650;
  const x1 = RX(1);
  const x2 = RX(2);
  const b1 = [
    { t: '1', k: 'sq' as Kind },
    { t: '2', k: 'n' as Kind, flip: [t(3, 0.2), 'be'] as [number, Kind] },
    { t: '3', k: 'n' as Kind, flip: [t(3, 0.5), 'ab'] as [number, Kind] },
    { t: '4', k: 'sq' as Kind },
  ];
  const b2 = [
    { t: '4', k: 'sq' as Kind },
    { t: '5', k: 'n' as Kind, flip: [t(5, 0.55), 'be'] as [number, Kind] },
    { t: '6', k: 'n' as Kind, flip: [t(5, 0.55), 'be'] as [number, Kind] },
    { t: '7', k: 'n' as Kind, flip: [t(5, 0.8), 'ab'] as [number, Kind] },
    { t: '8', k: 'n' as Kind, flip: [t(5, 0.8), 'ab'] as [number, Kind] },
    { t: '9', k: 'sq' as Kind },
  ];
  return (
    <>
      <Win a={0} b={t(1, 0)}>
        <Strip items={row.map((it, i) => ({ ...it, at: 4 + i * 2 }))} cx={960} y={ys} />
        <Stage>
          {brackets.map(([a, b], i) => {
            const xa = rx0 + lay.xs[a - 1];
            const xb = rx0 + lay.xs[b - 1] + cw(String(b));
            const p = ease(f, t(0, 0.6 + i * 0.08), 12);
            return <path key={i} d={`M${xa} ${ys + 98} V${ys + 114} H${xb} V${ys + 98}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={p} />;
          })}
        </Stage>
      </Win>
      <Win a={t(1, 0)} b={t(4, 0)}>
        <Strip items={b1} cx={960} y={ys} slot={1} start={t(1, 0)} bar={{ at: t(2, 0.7), tag: '2\\dfrac{1}{4}' }} />
        <Stage>
          <RulerLine y={yR} lo={1} />
          <HalfTick x={x1(1.5)} y={yR} start={t(2, 0.1)} />
          <Dot x={x1(Math.SQRT2)} y={yR} start={t(1, 0.55)} recolor={[t(3, 0.2), BELOW]} />
          <Dot x={x1(Math.sqrt(3))} y={yR} start={t(1, 0.7)} recolor={[t(3, 0.5), ABOVE]} />
        </Stage>
        <Label x={x1(1)} y={yR + 34} start={t(1, 0.3)} size={56}>
          1
        </Label>
        <Label x={x1(2)} y={yR + 34} start={t(1, 0.3)} size={56}>
          2
        </Label>
        <Eq x={x1(Math.SQRT2)} y={yR - 100} center start={t(1, 0.58)} tex={'\\sqrt{2}'} size={50} />
        <Eq x={x1(Math.sqrt(3))} y={yR - 100} center start={t(1, 0.72)} tex={'\\sqrt{3}'} size={50} />
        <Eq x={x1(1.5)} y={yR + 34} center start={t(2, 0.1)} tex={'1\\dfrac{1}{2}'} size={56} color={HALF} />
        <Eq x={960} y={400} center start={t(2, 0.4)} tex={'1\\dfrac{1}{2} \\times 1\\dfrac{1}{2} = 2\\dfrac{1}{4}'} size={60} />
        <Badge x={1640} y={400} start={t(3, 0.8)} text="block 1: 1" size={54} />
      </Win>
      <Win a={t(4, 0)}>
        <Strip items={b2} cx={960} y={ys} slot={2} start={t(4, 0)} bar={{ at: t(5, 0.45), tag: '6\\dfrac{1}{4}' }} />
        <Stage>
          <RulerLine y={yR} lo={2} />
          <HalfTick x={x2(2.5)} y={yR} start={t(4, 0.62)} />
          <Dot x={x2(Math.sqrt(5))} y={yR} start={t(4, 0.3)} recolor={[t(5, 0.55), BELOW]} />
          <Dot x={x2(Math.sqrt(6))} y={yR} start={t(4, 0.34)} recolor={[t(5, 0.55), BELOW]} />
          <Dot x={x2(Math.sqrt(7))} y={yR} start={t(4, 0.38)} recolor={[t(5, 0.8), ABOVE]} />
          <Dot x={x2(Math.sqrt(8))} y={yR} start={t(4, 0.42)} recolor={[t(5, 0.8), ABOVE]} />
        </Stage>
        <Label x={x2(2)} y={yR + 34} start={t(4, 0.1)} size={56}>
          2
        </Label>
        <Label x={x2(3)} y={yR + 34} start={t(4, 0.1)} size={56}>
          3
        </Label>
        <Eq x={x2(2.5)} y={yR + 34} center start={t(4, 0.62)} tex={'2\\dfrac{1}{2}'} size={56} color={HALF} />
        <Eq x={960} y={400} center start={t(5, 0.12)} tex={'\\left(2\\dfrac{1}{2}\\right)^2 = 6\\dfrac{1}{4}'} size={60} />
        <Badge x={1640} y={400} start={t(5, 0.92)} text="block 2: 2" size={54} />
      </Win>
    </>
  );
};

// ---- why: the growing square ----
const U = 90;
const GX = 230;
const GY = 230;

const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const items: It[] = [
    { t: '9', k: 'sq' },
    ...nums(10, 12).map((it, i) => ({ ...it, flip: [t(5, 0.2), 'be'] as [number, Kind], at: t(0, 0.6 + i * 0.02) })),
    ...nums(13, 15).map((it, i) => ({ ...it, flip: [t(5, 0.55), 'ab'] as [number, Kind], at: t(0, 0.66 + i * 0.02) })),
    { t: '16', k: 'sq' },
  ];
  const full = f < t(3, 0);
  const pA = ease(f, t(1, 0.35), 14);
  const pB = ease(f, t(1, 0.55), 14);
  const pC = ease(f, t(1, 0.75), 14);
  const q = 0.5; // half-width strips
  const hA = ease(f, t(3, 0.4), 14);
  const hC = ease(f, t(3, 0.7), 14);
  const rect = (x: number, y: number, w: number, h: number, fill: string, stroke: string, o = 1) => <rect x={x} y={y} width={w} height={h} fill={fill} stroke={stroke} strokeWidth={4} opacity={o} rx={4} />;
  const sf = 'rgba(60,131,246,0.22)';
  const af = 'rgba(245,159,10,0.40)';
  const side = GX + 3 * U;
  return (
    <>
      <Stage>
        {/* the 3x3 square */}
        {rect(GX, GY, 3 * U, 3 * U, '#d9e6df', '#8fb3a3')}
        {[1, 2].map((i) => (
          <g key={i} stroke="#8fb3a3" strokeWidth={3}>
            <line x1={GX + i * U} y1={GY} x2={GX + i * U} y2={GY + 3 * U} />
            <line x1={GX} y1={GY + i * U} x2={GX + 3 * U} y2={GY + i * U} />
          </g>
        ))}
        {full ? (
          <>
            {rect(side, GY, U * pA, 3 * U, sf, STRIP, pA)}
            {rect(GX, GY + 3 * U, 3 * U, U * pB, sf, STRIP, pB)}
            {rect(side, GY + 3 * U, U * pC, U * pC, af, HALF, pC)}
          </>
        ) : (
          <>
            {rect(side, GY, U * q * hA, 3 * U, sf, STRIP, hA)}
            {rect(GX, GY + 3 * U, 3 * U, U * q * hA, sf, STRIP, hA)}
            {rect(side, GY + 3 * U, U * q * hC, U * q * hC, af, HALF, hC)}
          </>
        )}
      </Stage>
      <Eq x={GX + 135} y={GY + 100} center start={4} tex={'9'} size={72} />
      {full && (
        <>
          <Eq x={side + 45} y={GY + 100} center start={t(1, 0.4)} tex={'3'} size={56} />
          <Eq x={GX + 135} y={GY + 3 * U + 16} center start={t(1, 0.58)} tex={'3'} size={56} />
          <Eq x={side + 45} y={GY + 3 * U + 16} center start={t(1, 0.78)} tex={'1'} size={56} />
          <Eq x={GX + 180} y={GY - 78} center start={t(1, 0.2)} tex={'3 + 1 = 4'} size={52} />
        </>
      )}
      {!full && (
        <>
          <Eq x={side + 62} y={GY + 100} start={t(3, 0.45)} end={t(4, 0.3)} tex={'3 \\times \\dfrac{1}{2}'} size={50} />
          <Eq x={GX + 135} y={GY + 3 * U + 62} center start={t(3, 0.55)} end={t(4, 0.3)} tex={'3 \\times \\dfrac{1}{2}'} size={50} />
          <Eq x={side + 62} y={GY + 100} start={t(4, 0.3)} tex={'1\\dfrac{1}{2}'} size={52} />
          <Eq x={GX + 135} y={GY + 3 * U + 62} center start={t(4, 0.4)} tex={'1\\dfrac{1}{2}'} size={52} />
          <Eq x={side + 62} y={GY + 3 * U + 20} start={t(3, 0.75)} tex={'\\dfrac{1}{4}'} size={52} />
          <Eq x={GX + 180} y={GY - 120} center start={t(3, 0.3)} tex={'3\\dfrac{1}{2}'} size={52} />
        </>
      )}
      <Strip items={items} cx={1340} y={270} slot={3} start={t(0, 0.4)} bar={{ at: t(4, 0.72), tag: '12\\dfrac{1}{4}' }} />
      <Eq x={1340} y={370} center start={t(2, 0.45)} tex={'6\\text{ numbers} = 3 + 3'} size={50} end={t(3, 0)} />
      <Eq x={800} y={450} start={t(2, 0.12)} end={t(4, 0.35)} tex={'16 = 9 + 3 + 3 + 1'} size={56} />
      <Eq x={800} y={450} start={t(4, 0.35)} tex={'9 + 3 + \\dfrac{1}{4} = 12\\dfrac{1}{4}'} size={56} />
      <Eq x={1340} y={370} center start={t(5, 0.75)} tex={'\\sqrt{13}\\text{ is closer to }4'} size={52} />
      <Eq x={800} y={640} start={t(6, 0.35)} tex={'\\text{after } 9 = 3^2:\\ 3'} size={50} />
      <Eq x={800} y={725} start={t(6, 0.6)} tex={'\\text{after } 16 = 4^2:\\ 4'} size={50} />
      <Badge x={1660} y={700} start={t(5, 0.9)} text="block 3: 3" size={54} />
    </>
  );
};

/** A small white pill sitting on an arc. */
const ArcTag: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, 0)', background: '#fff', border: `3px solid ${HALF}`, borderRadius: 999, padding: '2px 22px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap', opacity: p }}>
      {text}
    </div>
  );
};

// ---- count: the ladder ----
const LX = 200;
const lr = (a: string, b: string, n: string) => `${a} \\to ${b}:\\ ${tc(ABOVE, n)}`;

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const ladderEnd = t(3, 0);
  // pair row
  const terms = ['1', '2', '3', '…', '10', '…', '17', '18', '19'];
  const tx = (i: number) => 330 + i * 160;
  const ty = 480;
  const arc = (i: number, j: number, h: number, start: number) => {
    const p = ease(f, start, 14);
    const a = tx(i);
    const b = tx(j);
    return <path d={`M${a} ${ty - 10} C${a} ${ty - 10 - h} ${b} ${ty - 10 - h} ${b} ${ty - 10}`} fill="none" stroke={HALF} strokeWidth={8} strokeLinecap="round" strokeDasharray={3000} strokeDashoffset={3000 * (1 - p)} />;
  };
  return (
    <>
      <Win a={0} b={ladderEnd}>
        <Eq x={LX} y={190} start={t(0, 0.3)} tex={lr('1', '4', '1')} size={56} />
        <Eq x={LX} y={285} start={t(0, 0.5)} tex={lr('4', '9', '2')} size={56} />
        <Eq x={LX} y={380} start={t(0, 0.68)} tex={lr('9', '16', '3')} size={56} />
        <Eq x={LX + 70} y={455} start={t(0, 0.8)} tex={'\\vdots'} size={56} />
        <Eq x={LX + 20} y={570} start={t(0, 0.88)} end={t(2, 0.2)} tex={tc(C.red, '?')} size={64} />
        <Eq x={1000} y={230} start={t(1, 0.18)} tex={'19^2 = 361'} size={60} />
        <Eq x={1000} y={330} start={t(1, 0.6)} tex={'\\boxed{20^2 = 400}'} size={60} />
        <Label x={1500} y={338} start={t(1, 0.85)} size={42} color={C.muted} center={false}>
          last number
        </Label>
        <Eq x={LX} y={600} start={t(2, 0.25)} tex={`361 \\to 400:\\ 362 \\text{ to } 399 \\Rightarrow ${tc(ABOVE, '19')}`} size={56} />
      </Win>
      <Win a={ladderEnd} b={t(4, 0)}>
        <Eq x={960} y={150} center start={t(3, 0.05)} tex={'1 + 2 + 3 + \\dots + 19'} size={56} />
        <Stage>
          {arc(0, 8, 200, t(3, 0.3))}
          {arc(1, 7, 110, t(3, 0.5))}
          {f >= t(3, 0.85) && <circle cx={tx(4)} cy={ty + 36} r={54 * ease(f, t(3, 0.85), 10)} fill="none" stroke={ABOVE} strokeWidth={8} />}
        </Stage>
        {terms.map((s, i) => (
          <div key={i} style={{ position: 'absolute', left: tx(i), top: ty, transform: 'translateX(-50%)', fontSize: 56, fontWeight: 900, color: s === '…' ? C.muted : C.ink, opacity: ease(f, t(3, 0.1) + i, 10) }}>
            {s}
          </div>
        ))}
        <ArcTag x={(tx(0) + tx(8)) / 2} y={ty - 190} start={t(3, 0.4)} text="1 + 19 = 20" />
        <ArcTag x={(tx(1) + tx(7)) / 2} y={ty - 122} start={t(3, 0.55)} text="2 + 18 = 20" />
        <Eq x={960} y={650} center start={t(3, 0.7)} end={t(4, 0)} tex={'9 \\times 20 = 180'} size={64} />
        <Label x={tx(4)} y={ty + 90} start={t(3, 0.88)} size={44} color={ABOVE}>
          the middle
        </Label>
      </Win>
      <Win a={t(4, 0)}>
        <Confetti x={960} y={640} start={t(4, 0.93)} seed={19} />
        <Eq x={960} y={470} center start={t(4, 0.05)} end={t(4, 0.84)} tex={'180 + 10'} size={72} />
        <Eq x={960} y={470} center start={t(4, 0.84)} tex={'180 + 10 = 190'} size={72} />
        <Badge x={960} y={680} start={t(4, 0.93)} text="190" size={110} chime />
        <Chip x={1330} y={640} center={false} start={t(4, 0.96)} color={C.green} size={56} fill="#e8f9ee">
          C
        </Chip>
      </Win>
    </>
  );
};

// ---- half: the half-and-half bar ----
const Half: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const mk = (a: number, mid: number, b: number): It[] => [...nums(a, mid, 'be'), ...nums(mid + 1, b, 'ab')];
  const barW = 1300;
  const bx = 310;
  const by = 250;
  const pulse = (a: number) => 1 + 0.06 * Math.sin(Math.min(1, Math.max(0, (f - a) / 20)) * Math.PI);
  return (
    <>
      <Win a={0} b={t(2, 0)}>
        <div style={{ transform: `scale(${pulse(t(1, 0.35))})`, transformOrigin: '960px 420px', position: 'absolute', inset: 0 }}>
          <Strip items={mk(2, 2, 3)} cx={348} y={400} slot={0} start={t(0, 0.25)} bar={{ at: t(1, 0.1), tag: '2\\dfrac{1}{4}' }} />
          <Strip items={mk(5, 6, 8)} cx={756} y={400} slot={1} start={t(0, 0.4)} bar={{ at: t(1, 0.2), tag: '6\\dfrac{1}{4}' }} />
          <Strip items={mk(10, 12, 15)} cx={1368} y={400} slot={2} start={t(0, 0.55)} bar={{ at: t(1, 0.3), tag: '12\\dfrac{1}{4}' }} />
        </div>
        <Label x={348} y={500} start={t(0, 0.3)} size={44} color={C.muted}>
          block 1
        </Label>
        <Label x={756} y={500} start={t(0, 0.45)} size={44} color={C.muted}>
          block 2
        </Label>
        <Label x={1368} y={500} start={t(0, 0.6)} size={44} color={C.muted}>
          block 3
        </Label>
        <Label x={960} y={600} start={t(0, 0.8)} size={50} color={C.ink}>
          bottom group = top group: same size
        </Label>
        <Eq x={960} y={700} center start={t(1, 0.45)} tex={'\\text{always ends in } \\dfrac{1}{4} \\Rightarrow \\text{no ties}'} size={54} />
      </Win>
      <Win a={t(2, 0)} b={t(5, 0)}>
        <Label x={bx} y={by - 90} start={t(2, 0.1)} size={48} center={false}>
          1 to 400
        </Label>
        <Stage>
          {f >= t(2, 0.1) && (
            <>
              <rect x={bx} y={by} width={barW * 0.06} height={80} fill="#e6e9ed" stroke={SQ} strokeWidth={4} rx={6} opacity={ease(f, t(2, 0.2), 10)} />
              <rect x={bx + barW * 0.06} y={by} width={(barW * 0.94) / 2} height={80} fill="rgba(123,97,255,0.18)" stroke={BELOW} strokeWidth={4} opacity={ease(f, t(2, 0.5), 10)} />
              <rect x={bx + barW * 0.06 + (barW * 0.94) / 2} y={by} width={(barW * 0.94) / 2} height={80} fill="rgba(12,194,129,0.22)" stroke={ABOVE} strokeWidth={4} opacity={ease(f, t(2, 0.5), 10)} />
            </>
          )}
        </Stage>
        <Label x={bx + barW * 0.03} y={by + 92} start={t(2, 0.3)} size={40} color={C.muted}>
          squares
        </Label>
        <Label x={bx + barW * 0.06 + (barW * 0.94) / 4} y={by + 92} start={t(2, 0.6)} size={40} color={BELOW}>
          closer below
        </Label>
        <Label x={bx + barW * 0.06 + (barW * 0.94) * 0.75} y={by + 92} start={t(2, 0.6)} size={40} color={ABOVE}>
          closer above
        </Label>
        <Label x={bx + barW * 0.06 + (barW * 0.94) * 0.75} y={by - 62} start={t(2, 0.75)} size={50} color={ABOVE}>
          half
        </Label>
      </Win>
      <Win a={t(3, 0)} b={t(4, 0)}>
        <Eq x={960} y={470} center start={t(3, 0.2)} tex={'1^2,\\ 2^2,\\ 3^2,\\ \\dots,\\ 20^2'} size={60} />
        <Eq x={960} y={570} center start={t(3, 0.78)} tex={`${tc(SQ, '20')}\\text{ squares}`} size={60} />
      </Win>
      <Win a={t(4, 0)} b={t(5, 0)}>
        <Eq x={960} y={470} center start={t(4, 0.05)} tex={'400 - 20 = 380'} size={64} />
        <Eq x={960} y={590} center start={t(4, 0.55)} end={t(4, 0.86)} tex={'380 \\div 2'} size={72} />
        <Eq x={960} y={590} center start={t(4, 0.86)} tex={`380 \\div 2 = ${tc(C.green, '190')}`} size={72} />
      </Win>
      <Win a={t(5, 0)}>
        <div style={{ position: 'absolute', left: 260, top: 450, width: 1400, background: C.card, borderRadius: 28, padding: '28px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.35 }}>
          Numbers run from <span style={{ color: ABOVE }}>1 up to a square</span> → every block is complete → <span style={{ color: BELOW }}>split in half</span>
        </div>
      </Win>
    </>
  );
};

// ---- traps ----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const RX0 = 960;
  const hdr = (letter: string, val: string, a: number, b?: number) => (
    <Chip x={RX0} y={170} start={a} end={b} color={C.red} size={56} fill="#fff">
      {letter} <span style={{ color: C.ink }}>{val}</span>
    </Chip>
  );
  const strip: It[] = [{ t: '401', k: 'n' }, { t: '…', k: 'ell' }, { t: '420', k: 'n' }, { t: '421', k: 'red' }, { t: '…', k: 'ell' }, { t: '440', k: 'red' }];
  return (
    <>
      {/* ladder, left */}
      <Win a={0} b={t(7, 0)}>
      <Eq x={LX - 60} y={190} start={4} tex={lr('1', '4', '1')} size={48} />
      <Eq x={LX - 60} y={270} start={8} tex={lr('4', '9', '2')} size={48} />
      <Eq x={LX - 60} y={350} start={12} tex={lr('9', '16', '3')} size={48} />
      <Eq x={LX - 20} y={430} start={16} tex={'\\vdots'} size={48} />
      <Eq x={LX - 60} y={500} start={20} tex={lr('361', '400', '19')} size={48} />
      <Eq x={LX - 60} y={590} start={t(0, 0.6)} tex={`${tc(C.red, '400 \\to 441:\\ 20')}`} size={48} />
      {f >= t(5, 0.5) && <div style={{ position: 'absolute', left: LX - 70, top: 215, width: 440, height: 7, background: C.red, borderRadius: 4, transform: 'rotate(-3deg)', opacity: ease(f, t(5, 0.5), 10) }} />}
      </Win>
      {/* trap E */}
      <Win a={t(0, 0)} b={t(2, 0)}>
        {hdr('E', '210', t(0, 0.05))}
        <Eq x={RX0} y={300} start={t(0, 0.35)} end={t(1, 0.2)} tex={'1 + 2 + \\dots + 20 = 210'} size={56} />
        <Strip items={strip} cx={RX0 + 460} y={430} start={t(1, 0.2)} slot={2} bar={{ at: t(1, 0.4) }} />
        <Label x={RX0 + 700} y={340} start={t(1, 0.6)} color={C.red} size={50}>
          &gt; 400
        </Label>
        <Label x={RX0 + 700} y={545} start={t(1, 0.62)} color={C.red} size={50}>
          20 numbers
        </Label>
      </Win>
      {/* trap D */}
      <Win a={t(2, 0)} b={t(3, 0)}>
        {hdr('D', '200', t(2, 0.05))}
        <Eq x={RX0} y={300} start={t(2, 0.3)} tex={'400 \\div 2 = 200'} size={60} />
        {Array.from({ length: 20 }, (_, i) => {
          const col = i % 10;
          const r = Math.floor(i / 10);
          const p = ease(f, t(2, 0.6) + i, 8);
          return <div key={i} style={{ position: 'absolute', left: RX0 + col * 88, top: 450 + r * 90, width: 72, height: 72, background: '#e6e9ed', border: `4px solid ${SQ}`, borderRadius: 6, opacity: p }} />;
        })}
        <Label x={RX0} y={650} start={t(2, 0.75)} color={C.red} size={52} center={false}>
          ✗ squares never count
        </Label>
      </Win>
      {/* trap A */}
      <Win a={t(3, 0)} b={t(5, 0)}>
        {hdr('A', '180', t(3, 0.05))}
        <Eq x={RX0} y={290} start={t(3, 0.3)} tex={'400 \\div 2 = 200'} size={58} />
        <Eq x={RX0} y={390} start={t(3, 0.6)} tex={'200 - 20 = 180'} size={58} />
        <Eq x={RX0} y={520} start={t(4, 0.1)} tex={tc(C.green, '(400 - 20) \\div 2')} size={60} />
        <Label x={RX0} y={610} start={t(4, 0.3)} color={C.green} size={44} center={false}>
          squares out first, then halve
        </Label>
      </Win>
      {/* trap B */}
      <Win a={t(5, 0)} b={t(7, 0)}>
        {hdr('B', '189', t(5, 0.05))}
        <Eq x={RX0} y={300} start={t(5, 0.4)} end={t(6, 0.1)} tex={'2 + 3 + \\dots + 19 = 189'} size={56} />
        <Strip
          items={[{ t: '1', k: 'sq' }, { t: '2', k: 'be' }, { t: '3', k: 'ab', flip: [t(6, 0.5), 'ab'] }, { t: '4', k: 'sq' }]}
          cx={RX0 + 330}
          y={330}
          slot={1}
          start={t(6, 0.1)}
          bar={{ at: t(6, 0.3), tag: '2\\dfrac{1}{4}' }}
        />
        <Chip x={RX0 + 110} y={520} start={t(6, 0.6)} color={C.green} size={50} fill="#e8f9ee">
          ✓ 3 counts
        </Chip>
      </Win>
      <Win a={t(7, 0)}>
        <div style={{ position: 'absolute', left: 200, top: 380, width: 1520, background: C.card, borderRadius: 28, padding: '28px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.35 }}>
          Square the <span style={{ color: HALF }}>halfway point</span> → see which side each number lands
        </div>
      </Win>
    </>
  );
};

// ---- variant answer ----
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const barX = 460;
  const barW = 1000;
  const sqs: It[] = [{ t: '1²', k: 'sq' }, { t: '2²', k: 'sq' }, { t: '3²', k: 'sq' }, { t: '…', k: 'ell' }, { t: '12²', k: 'sq' }];
  const terms = ['1', '2', '3', '…', '6', '…', '9', '10', '11'];
  const tx = (i: number) => 330 + i * 160;
  const ty = 480;
  const arc = (i: number, j: number, h: number, start: number) => {
    const p = ease(f, start, 14);
    const a = tx(i);
    const b = tx(j);
    return <path d={`M${a} ${ty - 10} C${a} ${ty - 10 - h} ${b} ${ty - 10 - h} ${b} ${ty - 10}`} fill="none" stroke={HALF} strokeWidth={8} strokeLinecap="round" strokeDasharray={3000} strokeDashoffset={3000 * (1 - p)} />;
  };
  return (
    <>
      <Win a={0} b={t(3, 0)}>
        <Eq x={560} y={190} center start={t(0, 0.1)} tex={'144 = 12^2'} size={64} />
        <Label x={1280} y={200} start={t(0, 0.35)} size={44} color={ABOVE}>
          every block is complete
        </Label>
        <Strip items={sqs} cx={760} y={310} start={t(0, 0.62)} />
        <Label x={1380} y={322} start={t(0, 0.8)} size={48} color={SQ} center={false}>
          12 squares
        </Label>
        <Eq x={960} y={450} center start={t(1, 0.3)} tex={'144 - 12 = 132'} size={64} />
        <Stage>
          {f >= t(2, 0.15) && (
            <>
              <rect x={barX} y={550} width={barW / 2} height={70} fill="rgba(123,97,255,0.18)" stroke={BELOW} strokeWidth={4} rx={6} opacity={ease(f, t(2, 0.15), 10)} />
              <rect x={barX + barW / 2} y={550} width={barW / 2} height={70} fill="rgba(12,194,129,0.22)" stroke={ABOVE} strokeWidth={4} rx={6} opacity={ease(f, t(2, 0.15), 10)} />
            </>
          )}
        </Stage>
        <Label x={barX + barW / 4} y={630} start={t(2, 0.25)} size={42} color={BELOW}>
          closer below
        </Label>
        <Eq x={960} y={710} center start={t(2, 0.35)} end={t(2, 0.86)} tex={'132 \\div 2'} size={64} />
        <Eq x={960} y={710} center start={t(2, 0.86)} tex={`132 \\div 2 = ${tc(C.green, '66')}`} size={64} />
        <Confetti x={1700} y={640} start={t(2, 0.93)} seed={7} />
        <Badge x={1700} y={640} start={t(2, 0.93)} text="66" size={100} chime />
      </Win>
      <Win a={t(3, 0)} b={t(4, 0)}>
        <Eq x={700} y={200} center start={t(3, 0.15)} tex={'11^2 = 121'} size={64} />
        <Eq x={560} y={330} start={t(3, 0.4)} tex={`121 \\to 144:\\ ${tc(BELOW, '11')}`} size={64} />
        <Eq x={560} y={470} start={t(3, 0.7)} tex={'1 + 2 + \\dots + 11'} size={64} />
      </Win>
      <Win a={t(4, 0)}>
        <Eq x={960} y={150} center start={4} tex={'1 + 2 + \\dots + 11'} size={56} />
        <Stage>
          {arc(0, 8, 200, t(4, 0.12))}
          {arc(1, 7, 110, t(4, 0.25))}
        </Stage>
        {terms.map((s, i) => (
          <div key={i} style={{ position: 'absolute', left: tx(i), top: ty, transform: 'translateX(-50%)', fontSize: 56, fontWeight: 900, color: s === '…' ? C.muted : C.ink, opacity: ease(f, 6 + i, 10) }}>
            {s}
          </div>
        ))}
        <ArcTag x={(tx(0) + tx(8)) / 2} y={ty - 190} start={t(4, 0.2)} text="1 + 11 = 12" />
        <ArcTag x={(tx(1) + tx(7)) / 2} y={ty - 122} start={t(4, 0.3)} text="2 + 10 = 12" />
        <Eq x={960} y={600} center start={t(4, 0.45)} tex={'5 \\times 12 + 6 = 66'} size={68} />
      </Win>
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const items: It[] = [
    { t: '', k: 'sq' },
    ...Array.from({ length: 3 }, () => ({ t: '', k: 'be' as Kind })),
    ...Array.from({ length: 3 }, () => ({ t: '', k: 'ab' as Kind })),
    { t: '', k: 'sq' },
  ];
  const lay = layout(items, 3);
  const x0 = 960 - lay.w / 2;
  return (
    <>
      <Win a={4} b={t(2, 0.1)}>
        <Strip items={items.map((it, i) => ({ ...it, at: 6 + i * 2 }))} cx={960} y={300} slot={3} start={6} bar={{ at: t(0, 0.6) }} />
        <Label x={x0 + 36} y={220} start={t(0, 0.2)} size={42} color={C.muted}>
          square
        </Label>
        <Label x={x0 + lay.w - 36} y={220} start={t(0, 0.2)} size={42} color={C.muted}>
          square
        </Label>
        <Label x={x0 + lay.xs[2] - 30} y={400} start={t(0, 0.5)} size={46} color={BELOW}>
          bottom half
        </Label>
        <Label x={x0 + lay.xs[5] + 30} y={400} start={t(1, 0.05)} size={46} color={ABOVE}>
          top half
        </Label>
        <Eq x={960} y={540} center start={t(0, 0.55)} tex={'\\text{split evenly}'} size={60} />
        <Label x={960} y={650} start={t(1, 0.15)} size={50} color={ABOVE}>
          top half → closer to the whole number above
        </Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Find the halfway point!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  blocks: Blocks,
  why: Why,
  count: Count,
  half: Half,
  traps: Traps,
  variant: VariantScene,
  try2: makePause(true),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the block strip with an amber "?" halfway bar. No answer.
export const Thumb: React.FC = () => {
  const chip = (x: number, w: number, label: string, sq: boolean, ell = false) => ell ? (
    <text key={x} x={x + w / 2} y={330} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={80} fill={C.muted}>
      {label}
    </text>
  ) : (
    <g key={x}>
      <rect x={x} y={250} width={w} height={118} rx={sq ? 8 : 20} fill={sq ? '#e6e9ed' : '#fff'} stroke={sq ? SQ : '#b9bfcc'} strokeWidth={6} />
      <text x={x + w / 2} y={330} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={68} fill={sq ? '#5d6673' : C.ink}>
        {label}
      </text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['√13: closer', <span key="a" style={{ color: C.red }}>to 3 or 4?</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        {chip(32, 118, '9', true)}
        {chip(160, 60, '…', false, true)}
        {chip(230, 118, '12', false)}
        {chip(358, 118, '13', false)}
        {chip(486, 60, '…', false, true)}
        {chip(556, 118, '16', true)}
        <text x={353} y={200} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={104} fill={HALF}>
          ?
        </text>
        <g stroke={C.ink} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M70 100 H20 M42 80 L20 100 L42 120" />
          <path d="M630 100 H680 M658 80 L680 100 L658 120" />
        </g>
        <text x={86} y={118} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={C.ink}>
          closer?
        </text>
        <text x={614} y={118} textAnchor="end" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={C.ink}>
          closer?
        </text>
        <text x={350} y={540} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={120} fill={C.ink}>
          √n
        </text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
