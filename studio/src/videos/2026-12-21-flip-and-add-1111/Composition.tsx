import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-flip-and-add-1111';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // outer digits / outer sum
const OK = C.green;
const VIO = C.violet; // inner digits / inner sum
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const BLU = C.blue;
const OUT = [GRN, VIO, VIO, GRN]; // tile colours of a four-digit number: outer, inner, inner, outer

/** Frame (scene-relative) near the end of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** One KaTeX piece at a fixed x (so a strike or box can sit on it). */
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', textAlign: 'center', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: color, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: boolean }> = ({ x, y, w, h, start, end = INF, color = OK, fill = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 18, background: fill ? 'rgba(33,196,93,0.10)' : 'transparent', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number; dimAt?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1, dimAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = dimAt < INF ? 1 - (1 - dim) * ease(f, dimAt, 10) : 1;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * o }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; dimAt?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (dimAt < INF ? 1 - 0.82 * ease(f, dimAt, 10) : 1);
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- digit tiles ----------
const Tile: React.FC<{ x: number; y: number; s: number; d: string; color: string; start: number; hl?: string; dim?: boolean; fs?: number }> = ({ x, y, s, d, color, start, hl, dim = false, fs }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.17, background: color, color: '#fff', fontSize: fs ?? s * 0.66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 6) * (dim ? 0.35 : 1), transform: `scale(${Math.min(1, pop(f, start))})`, boxShadow: '0 4px 12px rgba(30,40,80,0.16)', border: hl ? `8px solid ${hl}` : 'none' }}>{d}</div>
  );
};
const TileRow: React.FC<{ x: number; y: number; s?: number; pitch?: number; d: string[]; cols?: string[]; start?: number; stagger?: number }> = ({ x, y, s = 130, pitch, d, cols = OUT, start = 0, stagger = 4 }) => (
  <>{d.map((c, i) => <Tile key={i} x={x + i * (pitch ?? s + 20)} y={y} s={s} d={c} color={cols[i]} start={start + i * stagger} />)}</>
);
/** N row, then each tile arcs to its mirror slot in the R row (colours travel with the tiles). */
const FlipRows: React.FC<{ x: number; y1: number; y2: number; s?: number; d: string[]; start?: number; flipAt: number; end?: number }> = ({ x, y1, y2, s = 130, d, start = 0, flipAt, end = INF }) => {
  const f = useCurrentFrame();
  const pitch = s + 20;
  const drop = ease(f, flipAt, 14), swap = ease(f, flipAt + 8, 22);
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <TileRow x={x} y={y1} s={s} d={d} start={start} />
      {f >= flipAt - 1 && (
        <>
          <div style={{ position: 'absolute', left: x - 100, top: y2 + s * 0.05, fontSize: s * 0.8, fontWeight: 900, color: C.muted, opacity: drop }}>+</div>
          {d.map((c, i) => {
            const to = 3 - i;
            const lx = x + (i + (to - i) * swap) * pitch;
            const ty = y1 + (y2 - y1) * drop - Math.sin(Math.PI * swap) * 36;
            return (
              <div key={i} style={{ position: 'absolute', left: lx, top: ty, width: s, height: s, borderRadius: s * 0.17, background: OUT[i], color: '#fff', fontSize: s * 0.66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, drop * 3), boxShadow: '0 4px 12px rgba(30,40,80,0.16)' }}>{c}</div>
            );
          })}
        </>
      )}
    </div>
  );
};

/** Items on one baseline; each fades in at its own frame; optional coloured box + caption under the item. */
type PItem = { n: React.ReactNode; s: number; box?: string; cap?: string };
const Parts: React.FC<{ x: number; y: number; items: PItem[]; center?: boolean; end?: number; gap?: number }> = ({ x, y, items, center = false, end = INF, gap = 18 }) => {
  const f = useCurrentFrame();
  if (f < items[0].s || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map((it, i) => (
        <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: ease(f, it.s, 8), transform: `translateY(${(1 - ease(f, it.s, 10)) * 14}px)`, border: it.box ? `6px solid ${it.box}` : 'none', borderRadius: 18, padding: it.box ? '0 14px' : 0 }}>
          {it.n}
          {it.cap && <span style={{ position: 'absolute', left: 0, right: 0, top: '100%', marginTop: 6, textAlign: 'center', fontSize: 40, fontWeight: 800, color: it.box }}>{it.cap}</span>}
        </span>
      ))}
    </div>
  );
};
const tx = (tex: string, size = 60, color: string = C.ink) => <Tex tex={tex} size={size} color={color} />;

const RuleBox: React.FC<{ x: number; y: number; start: number; size?: number; end?: number }> = ({ x, y, start, size = 72, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.08, pop(f, start));
  const box = (bg: string, t: string) => (
    <span style={{ background: bg, color: '#fff', borderRadius: 20, padding: '4px 30px', fontWeight: 900 }}>{t}</span>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${p})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 26, fontSize: size, fontWeight: 900, background: '#fff', border: `7px solid ${AMB}`, borderRadius: 34, padding: '14px 40px', boxShadow: '0 8px 30px rgba(245,159,10,0.30)' }}>
      {box(GRN, 'outer sum')}<span>=</span>{box(VIO, 'inner sum')}
    </div>
  );
};

// ---------- question card ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      A {mk(m1, 'four-digit number N')} has a units digit that is not 0. R is the four-digit number made by {mk(m2, 'writing the digits of N in reverse order')}. For how many such N is {mk(m3, 'N + R divisible by 1111')}?
    </div>
  );
};
const CHOICES = ['489', '525', '561', '615', '670'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start?: number }> = ({ x, y, size, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ background: C.card, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>{LET[i]} {c}</div>
      ))}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const sums = [3, 2, 1, 0].map((k) => at(scene, 0, 0.55) + k * 10); // units first
  return (
    <>
      <FlipRows x={670} y1={150} y2={320} d={['2', '8', '1', '7']} flipAt={at(scene, 0, 0.18)} />
      <div style={{ position: 'absolute', left: 570, top: 480, width: 640 * ease(f, at(scene, 0, 0.5), 14), height: 8, borderRadius: 4, background: C.ink }} />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 670 + i * 150, top: 505, width: 130, textAlign: 'center', fontSize: 120, fontWeight: 900, color: C.ink, opacity: ease(f, sums[i], 8), transform: `scale(${0.8 + 0.2 * ease(f, sums[i], 10)})` }}>9</div>
      ))}
      <Chip x={1330} y={520} start={at(scene, 0, 0.92)} color={AMB} size={64}>= 9 × 1111</Chip>
      <Label x={1560} y={190} size={150} weight={900} color={VIO} start={L1 + 40}>?</Label>
      <Label x={1560} y={370} size={48} weight={800} color={C.muted} start={L1 + 60}>which other numbers?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard y={150} w={1780} sz={54} start={at(scene, 1, 0)} m1={at(scene, 1, 0.3)} m2={at(scene, 2, 0.3)} m3={at(scene, 3, 0.55)} />
    <ChoiceRow x={60} y={560} size={64} start={at(scene, 1, 0.5)} />
    <div style={{ opacity: 0.9 }}>
      <TileRow x={60} y={720} s={80} pitch={92} d={['2', '8', '1', '7']} start={0} />
      <TileRow x={500} y={720} s={80} pitch={92} d={['7', '1', '8', '2']} start={6} />
      <Label x={440} y={722} center={false} size={64} color={C.muted} start={0}>↔</Label>
    </div>
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const X = 380, S = 130, P = 150, Y1 = 160, Y2 = 330;
  const ls = ['a', 'b', 'c', 'd'];
  const f = useCurrentFrame();
  return (
    <>
      <FlipRows x={X} y1={Y1} y2={Y2} d={ls} flipAt={at(scene, 0, 0.45)} />
      <Label x={X - 250} y={Y1 + 25} center={false} size={64} weight={900} color={C.muted} start={0}>N</Label>
      <Label x={X - 250} y={Y2 + 25} center={false} size={64} weight={900} color={C.muted} start={at(scene, 0, 0.5)}>R</Label>
      {/* L1: zero at either end is not allowed */}
      <Tile x={X - 4} y={Y1 - 4} s={S + 8} d="" color="transparent" start={L1 + 20} hl={RED} />
      <Tile x={X + 3 * P - 4} y={Y2 - 4} s={S + 8} d="" color="transparent" start={L1 + 90} hl={RED} />
      <Chip x={1100} y={Y1 + 10} start={L1 + 20} color={RED} soft size={46}>0 ✗  N would lose a digit</Chip>
      <Chip x={1100} y={Y1 + 110} start={L1 + 90} color={RED} soft size={46}>0 ✗  R would start with 0</Chip>
      {/* L2: ranges */}
      {[0, 1, 2, 3].map((i) => (
        <Label key={i} x={X + i * P + S / 2} y={Y2 + S + 28} size={60} weight={900} color={OUT[i]} start={L2 + 14 + (i === 0 || i === 3 ? 0 : 55)}>{i === 0 || i === 3 ? '1–9' : '0–9'}</Label>
      ))}
      <Chip x={X + 280} y={Y2 + S + 140} center start={L2 + 100} color={C.ink} soft size={52}>count N where N + R is divisible by 1111</Chip>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} sz={48} y={160} />
    <ChoiceRow x={60} y={560} size={52} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- key rule: add by place value ----------
const KeyAdd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const X = 300, S = 110, P = 130, Y1 = 200, Y2 = 370;
  const hdr = ['Th', 'H', 'T', 'O'];
  const nv = ['1000', '100', '10', '1'], rv = ['1', '10', '100', '1000'];
  const ls = ['a', 'b', 'c', 'd'], rl = ['d', 'c', 'b', 'a'];
  const colBox = (i: number, s: number, color: string) => (
    <div key={i} style={{ position: 'absolute', left: X + i * P - 14, top: Y1 - 14, width: S + 28, height: Y2 + S + 100 - Y1, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 24, background: color + '14', opacity: ease(f, s, 8) }} />
  );
  return (
    <>
      {hdr.map((h, i) => <Label key={i} x={X + i * P + S / 2} y={130} size={44} color={C.muted} start={0}>{h}</Label>)}
      <Label x={X - 110} y={Y1 + 14} center={false} size={56} weight={900} color={C.muted} start={0}>N</Label>
      <Label x={X - 110} y={Y2 + 14} center={false} size={56} weight={900} color={C.muted} start={0}>R</Label>
      {colBox(0, L[0] + 10, GRN)}{colBox(3, L[0] + 10, GRN)}
      {colBox(1, L[1] + 10, VIO)}{colBox(2, L[1] + 10, VIO)}
      <TileRow x={X} y={Y1} s={S} pitch={P} d={ls} start={0} />
      <TileRow x={X} y={Y2} s={S} pitch={P} d={rl} start={4} />
      {[0, 1, 2, 3].map((i) => {
        const s0 = i === 0 || i === 3 ? L[0] + 20 : L[1] + 20;
        return (
          <span key={i}>
            <Label x={X + i * P + S / 2} y={Y1 + S + 6} size={40} weight={800} color={OUT[i]} start={s0}>{nv[i]}</Label>
            <Label x={X + i * P + S / 2} y={Y2 + S + 6} size={40} weight={800} color={OUT[i]} start={s0 + 8}>{rv[i]}</Label>
          </span>
        );
      })}
      <Eq x={1060} y={200} start={L[0] + 70} tex={gc(T`1000 + 1 = 1001`)} size={60} />
      <Eq x={1060} y={330} start={L[1] + 70} tex={vc(T`100 + 10 = 110`)} size={60} />
      <Parts x={90} y={590} items={[
        { n: tx(T`N + R =`, 56), s: L[2] + 6 },
        { n: tx(gc(T`1001`) + T`\times (\text{outer sum}) +`, 56), s: L[2] + 22 },
        { n: tx(vc(T`110`) + T`\times (\text{inner sum})`, 56), s: L[2] + 60 },
      ]} />
      <Chip x={90} y={700} start={L[3] + 4} color={C.ink} soft size={44}>check 2817</Chip>
      <Parts x={420} y={695} items={[
        { n: tx(gc(T`1001 \times 9`), 52), s: L[3] + 30 },
        { n: tx(T`+`, 52), s: L[3] + 30 },
        { n: tx(vc(T`110 \times 9`), 52), s: L[3] + 40 },
        { n: tx(T`= 9009 + 990 = 9999`, 52), s: L[3] + 100 },
      ]} />
    </>
  );
};

// ---------- key rule: split off a multiple of 1111 ----------
const KeySplit: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  return (
    <>
      <Parts x={960} y={170} center items={[{ n: tx(T`1001 = 1111 - 110`, 80), s: L[0] + 25 }]} />
      <Parts x={110} y={320} items={[
        { n: tx(T`N + R =`, 56), s: L[1] + 4 },
        { n: tx(T`1111 \times` + gc(T`\text{outer}`) + T`- 110 \times` + gc(T`\text{outer}`), 56), s: L[1] + 20 },
        { n: tx(T`+ 110 \times` + vc(T`\text{inner}`), 56), s: L[1] + 30 },
      ]} />
      <Parts x={50} y={470} items={[
        { n: tx(T`N + R =`, 50), s: L[1] + 90 },
        { n: tx(T`1111 \times` + gc(T`\text{outer sum}`), 50), s: L[1] + 100, box: undefined },
        { n: tx(T`+ 110 \times (` + vc(T`\text{inner sum}`) + T`-` + gc(T`\text{outer sum}`) + T`)`, 50), s: L[2] + 20, box: AMB, cap: 'the leftover' },
      ]} />
      <Label x={1100} y={640} size={44} color={AMB} start={L[2] + 90}>inner − outer = the gap</Label>
      <Chip x={110} y={620} start={L[3] + 20} color={OK} size={46}>✓ always a multiple of 1111</Chip>
      <Chip x={1060} y={740} start={L[3] + 110} color={AMB} soft size={46}>so the leftover must be one too</Chip>
    </>
  );
};

// ---------- key rule: the number line and the rule ----------
const KeyRule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const X0 = 160, X1 = 1760, Y = 320, k = (X1 - X0) / 3960;
  const px = (v: number) => (X0 + X1) / 2 + v * k;
  const dot = (v: number, s: number, lab: string, color = AMB, big = 1) => (
    <span key={v}>
      <div style={{ position: 'absolute', left: px(v) - 18 * big, top: Y - 18 * big, width: 36 * big, height: 36 * big, borderRadius: '50%', background: color, opacity: ease(f, s, 8), transform: `scale(${Math.min(1.2, pop(f, s))})` }} />
      <Label x={px(v)} y={Y + 34} size={44} color={color} weight={900} start={s}>{lab}</Label>
    </span>
  );
  return (
    <>
      <Eq x={960} y={160} center start={L[0] + 5} tex={T`-18 \le \text{gap} \le 18 \;\Rightarrow\; -1980 \le 110 \times \text{gap} \le 1980`} size={48} />
      <div style={{ position: 'absolute', left: X0, top: Y - 4, width: (X1 - X0) * ease(f, L[0] + 20, 24), height: 8, borderRadius: 4, background: C.ink }} />
      {[-1980, 1980].map((v) => (
        <span key={v}>
          <div style={{ position: 'absolute', left: px(v) - 4, top: Y - 24, width: 8, height: 48, background: C.ink, opacity: ease(f, L[0] + 30, 8) }} />
          <Label x={px(v)} y={Y - 90} size={44} weight={800} color={C.ink} start={L[0] + 40}>{v < 0 ? '−1980' : '1980'}</Label>
        </span>
      ))}
      {dot(-1111, L[1] + 20, '−1111')}
      {dot(1111, L[1] + 90, '1111')}
      {dot(0, L[1] + 150, '0', AMB)}
      {/* L2: ends in 0 vs ends in 1 */}
      <Parts x={110} y={440} items={[
        { n: tx(T`110 \times \text{whole number}`, 50), s: L[2] + 12 },
        { n: tx(T`\to \text{ends in } 0`, 50, OK), s: L[2] + 50 },
      ]} />
      <Parts x={1060} y={440} items={[
        { n: tx(T`1111 \to \text{ends in } 1`, 50, RED), s: L[2] + 110 },
      ]} />
      {[-1111, 1111].map((v) => (
        <Label key={v} x={px(v)} y={Y - 84} size={100} weight={900} color={RED} start={L[2] + 150}>✗</Label>
      ))}
      <RuleBox x={960} y={560} start={L[3] + 40} size={76} end={INF} />
      <Label x={960} y={725} size={48} weight={800} color={C.muted} start={L[3] + 70} end={L[4]}>so the leftover is 0</Label>
      <Parts x={960} y={715} center items={[{ n: tx(T`\text{sum} = k \;\Rightarrow\; N + R = 1001k + 110k = 1111k`, 52), s: L[4] + 30 }]} />
      <Chip x={1500} y={575} start={L[4] + 160} color={C.ink} soft size={38}>2817: 9 × 1111</Chip>
    </>
  );
};

// ---------- solution 1: one sum at a time ----------
const Pair: React.FC<{ x: number; y: number; a: number; b: number; start: number; color: string; end?: number; hot?: boolean }> = ({ x, y, a, b, start, color, end = INF, hot = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6), background: color, color: '#fff', borderRadius: 18, padding: '0 24px', height: 60, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: hot ? `0 0 0 6px ${AMB}` : '0 3px 10px rgba(30,40,80,0.16)' }}>
      ({a}, {b})
    </div>
  );
};
const spread = (n: number, t0: number, t1: number) => Array.from({ length: n }, (_, k) => Math.round(t0 + ((t1 - t0) * k) / Math.max(1, n - 1)));

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const LY = 330, PP = 66;
  const outer = [[1, 4], [2, 3], [3, 2], [4, 1]];
  const inner = [[0, 5], [1, 4], [2, 3], [3, 2], [4, 1], [5, 0]];
  const os = spread(4, at(scene, 1, 0.35), at(scene, 1, 0.85));
  const is = [at(scene, 2, 0.3), ...spread(4, at(scene, 2, 0.02), at(scene, 2, 0.28)), at(scene, 2, 0.5)];
  const iOrder = [1, 2, 3, 4]; // the four shared pairs first, then the two zero pairs
  const inStart = (k: number) => (k === 0 ? at(scene, 2, 0.35) : k === 5 ? at(scene, 2, 0.55) : spread(4, at(scene, 2, 0.02), at(scene, 2, 0.25))[iOrder.indexOf(k)]);
  const dg = (r: number, c: number) => ({ x: 1160 + c * 66, y: 345 + r * 66 });
  return (
    <>
      <Label x={100} y={160} center={false} size={50} weight={900} color={GRN} start={L[0] + 10}>outer pairs (1–9)</Label>
      <Label x={560} y={160} center={false} size={50} weight={900} color={VIO} start={L[0] + 10}>inner pairs (0–9)</Label>
      <Chip x={100} y={235} start={L[0] + 60} end={L[1] + 20} color={C.ink} soft size={50}>same sum for both</Chip>
      <Chip x={100} y={235} start={L[1] + 20} color={C.ink} soft size={50}>sum = 5</Chip>
      {outer.map(([a, b], k) => <Pair key={k} x={100} y={LY + k * PP} a={a} b={b} start={os[k]} color={GRN} />)}
      <Chip x={300} y={LY + 4 * PP + 4} start={at(scene, 1, 0.9)} color={GRN} soft size={50}>4 pairs</Chip>
      {inner.map(([a, b], k) => <Pair key={k} x={560} y={LY + k * PP} a={a} b={b} start={inStart(k)} color={k === 0 || k === 5 ? '#a98fff' : VIO} hot={k === 0 || k === 5} />)}
      <Chip x={760} y={LY + 6 * PP + 4} start={at(scene, 2, 0.8)} color={VIO} soft size={50}>6 pairs</Chip>
      <Parts x={1060} y={180} items={[{ n: tx(gc(T`4`) + T`\times` + vc(T`6`) + T`= 24`, 84), s: L[3] + 20 }]} />
      {[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3, 4, 5].map((c) => {
        const s = L[3] + 70 + r * 8 + c * 2;
        const p = dg(r, c);
        return <div key={r * 6 + c} style={{ position: 'absolute', left: p.x, top: p.y, width: 44, height: 44, borderRadius: '50%', background: BLU, opacity: ease(f, s, 6), transform: `scale(${Math.min(1, pop(f, s))})` }} />;
      }))}
      <Label x={1160 + 165} y={345 + 4 * 66 + 6} size={40} color={C.muted} start={L[3] + 110}>each dot is one N</Label>
    </>
  );
};

// ---------- solution 1: the table ----------
const RH = 58;
const TCOL = [0, 140, 310, 480];
const TW = [140, 170, 170, 210];
const TRow: React.FC<{ x: number; y: number; cells: (string | number)[]; starts: (number | null)[]; colors?: string[]; hot?: boolean }> = ({ x, y, cells, starts, colors = [C.ink, GRN, VIO, C.ink], hot }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: RH, width: 700 }}>
      {hot && <div style={{ position: 'absolute', left: -10, top: -4, width: 700, height: RH + 4, borderRadius: 14, border: `6px solid ${AMB}`, boxSizing: 'border-box' }} />}
      {cells.map((c, i) => starts[i] === null ? null : (
        <div key={i} style={{ position: 'absolute', left: TCOL[i], top: 0, width: TW[i], height: RH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900, color: colors[i], opacity: ease(f, starts[i] as number, 8), transform: `scale(${0.85 + 0.15 * ease(f, starts[i] as number, 10)})` }}>{c}</div>
      ))}
    </div>
  );
};
const Sol1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const LX = 50, RX = 980, Y0 = 225;
  const left = Array.from({ length: 8 }, (_, k) => k + 2);
  const right = Array.from({ length: 9 }, (_, k) => k + 10);
  const sl0 = spread(8, at(scene, 0, 0.3), at(scene, 0, 0.85));
  const pl = spread(8, at(scene, 1, 0.04), at(scene, 1, 0.6));
  const sr0 = spread(9, at(scene, 2, 0.15), at(scene, 3, 0.1));
  const pr = spread(9, at(scene, 4, 0.08), at(scene, 4, 0.62));
  const hd = (x: number, labels: string[], s: number) => labels.map((t, i) => { const [a, b] = t.split('|'); return <Label key={x + i} x={x + TCOL[i] + TW[i] / 2} y={134} size={36} weight={800} color={[C.ink, GRN, VIO, C.ink][i]} start={s}><div style={{ lineHeight: 1.1 }}>{a}</div><div style={{ lineHeight: 1.1, fontSize: 34 }}>{b ?? '\u00a0'}</div></Label>; });
  return (
    <>
      <Win from={0} to={INF} dimAt={L[5]}>
        {hd(LX, ['sum|k', 'outer|k − 1', 'inner|k + 1', 'outer × inner'], L[0] + 4)}
        {hd(RX, ['sum|k', 'outer|19 − k', 'inner|19 − k', 'outer × inner'], sr0[0] - 10)}
        {left.map((k, i) => <TRow key={k} x={LX} y={Y0 + i * RH} cells={[k, k - 1, k + 1, (k - 1) * (k + 1)]} starts={[sl0[i], sl0[i], sl0[i], pl[i]]} colors={[C.ink, GRN, VIO, C.ink]} />)}
        {right.map((k, i) => <TRow key={k} x={RX} y={Y0 + i * RH} cells={[k, 19 - k, 19 - k, (19 - k) ** 2]} starts={[sr0[i], sr0[i], sr0[i], pr[i]]} hot={(i === 0 && f >= L[3] && f < L[4]) || (i === 8 && f >= at(scene, 3, 0.6) && f < L[4])} />)}
        <Chip x={LX + 440} y={Y0 + 8 * RH + 8} start={at(scene, 1, 0.82)} color={C.ink} size={50}>= 276</Chip>
        <Label x={RX} y={Y0 + 9 * RH + 14} center={false} size={42} weight={800} color={C.muted} start={sr0[0] + 12} end={at(scene, 4, 0.5)}>both = 19 − sum, never 0</Label>
        <Label x={RX + 700} y={Y0 + 8 * RH - 6} center={false} size={52} weight={900} color={AMB} start={at(scene, 3, 0.6)} end={L[4]}>(9, 9)</Label>
        <Chip x={RX + 440} y={Y0 + 9 * RH + 8} start={at(scene, 4, 0.82)} color={C.ink} size={50}>= 285</Chip>
      </Win>
      <Card x={380} y={270} w={1160} h={380} start={L[5] + 4} color={OK} />
      <Parts x={960} y={300} center items={[
        { n: tx(T`276 + 285 = 561`, 120), s: L[5] + 14 },
      ]} />
      <Chip x={960} y={480} center start={at(scene, 5, 0.7)} color={OK} size={84}>C 561 ✓</Chip>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2: count all, then remove ----------
const SUMB = Array.from({ length: 19 }, (_, s) => Math.min(s, 18 - s) + 1);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = Array.from({ length: 10 }, (_, i) => at(scene, i));
  const X0 = 660, BW2 = 64, BY = 620, U = 40;
  const grey = MET;
  const bs = spread(19, at(scene, 1, 0.15), at(scene, 1, 0.9));
  const tilesCols = [grey, grey, grey, grey];
  const small = (d: string[], cols: string[], s: number) => <TileRow x={100} y={190} s={110} pitch={130} d={d} cols={cols} start={s} stagger={3} />;
  return (
    <>
      {/* 0-3: all digits 0-9, the tent chart */}
      <Win from={0} to={L[4]}>
        <TileRow x={100} y={170} s={110} pitch={130} d={['a', 'b', 'c', 'd']} cols={tilesCols} start={0} />
        {[0, 1, 2, 3].map((i) => <Label key={i} x={100 + i * 130 + 55} y={290} size={44} weight={900} color={C.ink} start={L[0] + 40 + i * 6}>0–9</Label>)}
        <Label x={X0} y={140} center={false} size={44} weight={800} color={C.muted} start={L[1]}>pairs for each common sum</Label>
        {SUMB.map((c, s) => {
          const g = ease(f, bs[s], 12);
          if (g <= 0.01) return null;
          const col = s <= 9 ? BLU : AMB;
          const h = c * U * g;
          return (
            <span key={s}>
              <div style={{ position: 'absolute', left: X0 + s * BW2, top: BY - h, width: BW2 - 6, height: h, borderRadius: '10px 10px 0 0', background: col, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', color: '#fff', fontSize: 38, fontWeight: 900, paddingTop: 4, boxSizing: 'border-box', overflow: 'hidden' }}>{g > 0.8 ? c : ''}</div>
              <Label x={X0 + s * BW2 + (BW2 - 6) / 2} y={BY + 6} size={36} weight={800} color={C.muted} start={bs[s]}>{s}</Label>
            </span>
          );
        })}
        <Label x={X0 + 9.5 * BW2} y={BY + 52} size={36} weight={800} color={C.muted} start={L[1] + 30}>common sum</Label>
        <Eq x={X0} y={735} start={L[2] + 70} tex={T`1^2 + 2^2 + \dots + 10^2 = 385`} size={44} color={BLU} />
        <Eq x={1300} y={735} start={L[3] + 30} tex={T`9^2 + \dots + 1^2 = 285`} size={44} color={AMB} />
        <Chip x={100} y={430} start={at(scene, 3, 0.78)} color={C.ink} size={64}>total 670</Chip>
      </Win>
      {/* 4: first digit zero */}
      <Win from={L[4]} to={L[6]}>
        <Tile x={100} y={190} s={110} d="0" color={RED} start={L[4] + 4} />
        <TileRow x={230} y={190} s={110} pitch={130} d={['b', 'c', 'd']} cols={[VIO, VIO, GRN]} start={L[4] + 8} />
        <Chip x={740} y={205} start={L[4] + 40} color={RED} soft size={46}>first digit 0 ✗</Chip>
        <Eq x={1260} y={190} start={at(scene, 4, 0.55)} tex={gc(T`d`) + T`= ` + vc(T`b + c`)} size={80} />
        <Win from={L[5]} to={INF}>
          {Array.from({ length: 10 }, (_, s) => {
            const t = at(scene, 5, 0.14 + 0.06 * s);
            return (
              <span key={s}>
                <Label x={200 + s * 160 + 60} y={400} size={50} weight={900} color={VIO} start={t}>{s}</Label>
                <Label x={200 + s * 160 + 60} y={470} size={50} weight={900} color={C.ink} start={t + 4}>{s + 1}</Label>
              </span>
            );
          })}
          <Label x={160} y={405} size={38} weight={800} color={VIO} start={L[5] + 8} center>b + c</Label>
          <Label x={160} y={475} size={38} weight={800} color={C.ink} start={L[5] + 8} center>ways</Label>
          <Eq x={960} y={570} center start={at(scene, 5, 0.78)} tex={T`1 + 2 + \dots + 10 = 55`} size={78} />
        </Win>
      </Win>
      {/* 6: last digit zero */}
      <Win from={L[6]} to={L[7]}>
        <TileRow x={100} y={190} s={110} pitch={130} d={['a', 'b', 'c']} cols={[GRN, VIO, VIO]} start={L[6] + 4} />
        <Tile x={490} y={190} s={110} d="0" color={RED} start={L[6] + 12} />
        <Chip x={640} y={205} start={L[6] + 40} color={RED} soft size={46}>last digit 0 ✗</Chip>
        <Eq x={1160} y={190} start={L[6] + 80} tex={gc(T`a`) + T`= ` + vc(T`b + c`)} size={80} />
        <Eq x={960} y={420} center start={L[6] + 150} tex={T`\text{again } 1 + 2 + \dots + 10 = 55`} size={70} />
      </Win>
      {/* 7: both zeros */}
      <Win from={L[7]} to={L[8]}>
        <TileRow x={500} y={190} s={130} pitch={150} d={['0', '0', '0', '0']} cols={[RED, RED, RED, RED]} start={L[7] + 6} />
        <Chip x={960} y={400} center start={L[7] + 60} color={RED} soft size={56}>removed twice</Chip>
        <Chip x={960} y={500} center start={at(scene, 7, 0.65)} color={OK} size={60}>add back 1</Chip>
      </Win>
      {/* 8: the subtraction */}
      <Win from={L[8]} to={L[9]}>
        <Parts x={960} y={300} center items={[{ n: tx(T`670 - 55 - 55 + 1 = 561`, 110), s: L[8] + 10 }]} />
        <Chip x={960} y={500} center start={at(scene, 8, 0.7)} color={OK} size={70}>C 561 ✓ again</Chip>
        <Chime start={lineEnd(scene, 8)} />
      </Win>
      {/* 9: when to pick */}
      <Win from={L[9]}>
        <Card x={110} y={230} w={820} h={380} start={L[9] + 6} color={VIO} />
        <Card x={990} y={230} w={820} h={380} start={L[9] + 6} color={BLU} />
        <Label x={520} y={260} size={56} weight={900} color={VIO} start={L[9] + 12}>Table of sums</Label>
        <Label x={520} y={360} size={46} weight={700} color={C.ink} start={L[9] + 20} w={720}>every number is visible, so it is easy to check</Label>
        <Label x={1400} y={260} size={56} weight={900} color={BLU} start={L[9] + 60}>All, then remove</Label>
        <Label x={1400} y={360} size={46} weight={700} color={C.ink} start={L[9] + 70} w={720}>fast if you know the sum of squares up to 10²</Label>
      </Win>
      <div style={{ display: 'none' }}>{small.length}</div>
    </>
  );
};

// ---------- common traps ----------
const TrapCard: React.FC<{ from: number; to: number; color: string; head: string; children: React.ReactNode }> = ({ from, to, color, head, children }) => (
  <Win from={from} to={to}>
    <Card x={160} y={170} w={1600} h={560} start={from + 2} color={color} />
    <Label x={960} y={195} size={90} weight={900} color={color} start={from + 8}>{head}</Label>
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = Array.from({ length: 8 }, (_, i) => (i < 7 ? at(scene, i) : INF));
  return (
    <>
      <TrapCard from={L[0]} to={L[1]} color={RED} head="E  670">
        <Label x={960} y={330} size={54} weight={800} color={C.ink} start={L[0] + 30}>both end digits may be 0</Label>
        <Parts x={960} y={440} center items={[{ n: tx(T`385 + 285 = 670`, 90), s: L[0] + 60 }]} />
        <Chip x={960} y={600} center start={L[0] + 100} color={RED} soft size={46}>nothing removed yet</Chip>
      </TrapCard>
      <TrapCard from={L[1]} to={L[2]} color={RED} head="D  615">
        <Parts x={960} y={340} center items={[{ n: tx(T`670 - 55 = 615`, 100), s: L[1] + 30 }]} />
        <Chip x={960} y={520} center start={L[1] + 90} color={RED} soft size={50}>first digit fixed, units digit may be 0</Chip>
      </TrapCard>
      <TrapCard from={L[2]} to={L[3]} color={RED} head="A  489">
        <Label x={960} y={320} size={50} weight={800} color={C.ink} start={L[2] + 20}>zeros banned in the middle too: digits 1–9 only</Label>
        <Parts x={960} y={430} center items={[{ n: tx(T`1^2 + 2^2 + \dots + 9^2 + 8^2 + \dots + 1^2 = 489`, 64), s: L[2] + 60 }]} />
      </TrapCard>
      <TrapCard from={L[3]} to={L[4]} color={OK} head="Middle zeros are fine">
        <TileRow x={450} y={320} s={110} pitch={130} d={['1', '3', '0', '2']} start={L[3] + 20} />
        <Label x={1090} y={340} center={false} size={80} weight={900} color={C.muted} start={L[3] + 40}>+</Label>
        <TileRow x={1180} y={320} s={110} pitch={130} d={['2', '0', '3', '1']} start={L[3] + 44} />
        <Parts x={960} y={490} center items={[{ n: tx(T`1302 + 2031 = 3333`, 90), s: L[3] + 120 }]} />
        <Chip x={960} y={650} center start={L[3] + 200} color={OK} soft size={44}>{'outer 1 + 2 = inner 3 + 0 = 3  ✓'}</Chip>
      </TrapCard>
      <TrapCard from={L[4]} to={L[5]} color={RED} head="B  525">
        <Label x={960} y={320} size={50} weight={800} color={C.ink} start={L[4] + 20}>what you'd get if you banned 0 in just one middle spot</Label>
        <TileRow x={660} y={430} s={110} pitch={130} d={['a', 'b', 'c', 'd']} start={L[4] + 60} />
        <Chip x={720} y={570} start={L[4] + 120} color={RED} soft size={46}>b ≠ 0</Chip>
      </TrapCard>
      <TrapCard from={L[5]} to={L[6]} color={MET} head="276">
        <Label x={960} y={330} size={54} weight={800} color={C.ink} start={L[5] + 20}>stopping at sums up to 9</Label>
        <Parts x={960} y={440} center items={[{ n: tx(T`3 + 8 + 15 + \dots + 80 = 276`, 70), s: L[5] + 50 }]} />
        <Chip x={960} y={600} center start={L[5] + 100} color={MET} soft size={46}>not even a choice</Chip>
      </TrapCard>
      <Win from={L[6]}>
        <Card x={160} y={170} w={1600} h={560} start={L[6] + 2} color={OK} />
        <TileRow x={400} y={230} s={100} pitch={118} d={['4', '7', '3', '6']} start={L[6] + 10} />
        <Label x={880} y={235} center={false} size={80} weight={900} color={C.muted} start={L[6] + 20}>+</Label>
        <TileRow x={970} y={230} s={100} pitch={118} d={['6', '3', '7', '4']} start={L[6] + 24} />
        <Parts x={960} y={400} center items={[{ n: tx(T`4736 + 6374 = 11110 = 10 \times 1111`, 76), s: L[6] + 90 }]} />
        <Chip x={960} y={570} center start={L[6] + 150} color={OK} soft size={46}>outer 4 + 6 = inner 7 + 3 = 10 counts too</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <TileRow x={470} y={290} s={130} d={['a', 'b', 'c', 'd']} start={at(scene, 0, 0.3)} />
    {[0, 1, 2, 3].map((i) => <Label key={i} x={470 + i * 150 + 65} y={440} size={44} weight={900} color={OUT[i]} start={at(scene, 0, 0.55)}>odd</Label>)}
    <Chip x={1200} y={300} start={at(scene, 0, 0.6)} color={AMB} soft size={52}>digits 1 3 5 7 9</Chip>
    <Parts x={960} y={600} center items={[{ n: tx(T`\text{how many } N \text{ make } N + R \text{ divisible by } 1111\,?`, 64), s: at(scene, 1, 0.3) }]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <TileRow x={140} y={290} s={130} d={['a', 'b', 'c', 'd']} start={-100} />
    {[0, 1, 2, 3].map((i) => <Label key={i} x={140 + i * 150 + 65} y={440} size={44} weight={900} color={OUT[i]} start={0}>odd</Label>)}
    <Chip x={140} y={540} start={0} color={AMB} soft size={52}>every digit is 1 3 5 7 9</Chip>
    <Parts x={140} y={650} items={[{ n: tx(T`N + R \text{ divisible by } 1111\,?`, 60), s: 0 }]} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const sums = [2, 4, 6, 8, 10, 12, 14, 16, 18];
  const cnt = [1, 2, 3, 4, 5, 4, 3, 2, 1];
  const ss = spread(9, at(scene, 1, 0.45), at(scene, 1, 0.9));
  const cs = spread(9, at(scene, 2, 0.35), at(scene, 2, 0.95));
  const X = 180, P = 190;
  const end = lineEnd(scene, 3);
  return (
    <>
      <RuleBox x={960} y={160} start={L[0] + 30} size={64} />
      <Label x={110} y={350} center={false} size={44} weight={800} color={C.muted} start={L[1] + 10}>common sum</Label>
      <Label x={110} y={460} center={false} size={44} weight={800} color={C.muted} start={L[2] + 10}>pairs</Label>
      {sums.map((s, i) => (
        <span key={s}>
          <Label x={X + 260 + i * 160 + 50} y={340} size={64} weight={900} color={C.ink} start={ss[i]}>{s}</Label>
          <Label x={X + 260 + i * 160 + 50} y={450} size={64} weight={900} color={i === 4 ? AMB : BLU} start={cs[i]}>{cnt[i]}</Label>
        </span>
      ))}
      <Parts x={960} y={620} center items={[
        { n: tx(T`1 + 4 + 9 + 16 + 25 + 16 + 9 + 4 + 1`, 62), s: at(scene, 3, 0.45) },
        { n: tx(T`= 85`, 90, OK), s: at(scene, 3, 0.8) },
      ]} />
      <Confetti x={960} y={700} start={end} seed={5} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{P}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={165} size={58} weight={900} start={0}>Split each place value:</Label>
    <Label x={960} y={245} size={52} weight={800} color={BLU} start={at(scene, 0, 0.5)}>a multiple of the divisor + a leftover</Label>
    <Parts x={960} y={350} center items={[{ n: tx(T`1001 = 1111 - 110`, 84), s: at(scene, 0, 0.6) }]} />
    <RuleBox x={960} y={540} start={at(scene, 1, 0.3)} size={70} />
    <Chip x={960} y={700} center start={at(scene, 1, 0.65)} color={C.ink} soft size={50}>then a table of sums does the rest</Chip>
    <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'key-add': KeyAdd,
  'key-split': KeySplit,
  'key-rule': KeyRule,
  sol1: Sol1,
  'sol1-table': Sol1Table,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): 2817 flipped, "÷ 1111 ?". No answer, no choices.
export const Thumb: React.FC = () => {
  const row = (d: string[]) => (
    <div style={{ display: 'flex', gap: 14 }}>
      {d.map((c, i) => (
        <div key={i} style={{ width: 118, height: 118, borderRadius: 22, background: OUT[i], color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>{c}</div>
      ))}
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="u" style={{ color: RED }}>670?</span>]}>
      <div style={{ position: 'relative', width: 580, height: 620, paddingLeft: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        {row(['2', '8', '1', '7'])}
        <div style={{ fontSize: 90, color: AMB, fontWeight: 900, lineHeight: 0.8 }}>⇅</div>
        {row(['7', '1', '8', '2'])}
        <div style={{ position: 'absolute', left: -6, top: 330, fontSize: 90, fontWeight: 900, color: C.muted }}>+</div>
        <div style={{ width: 540, height: 8, background: C.ink, borderRadius: 4, marginTop: 6 }} />
        <div style={{ background: C.ink, color: '#fff', borderRadius: 999, padding: '4px 40px', fontSize: 76, fontWeight: 900, marginTop: 14 }}>÷ 1111 ?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
