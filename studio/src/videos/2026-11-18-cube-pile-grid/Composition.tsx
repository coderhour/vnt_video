import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark, Pill, Text } from '../../lib/ui';

export const SLUG = '2026-11-18-cube-pile-grid';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet;
const GRN = C.primary;
const ERR = C.red;
const ORG = C.amber;
const GRAY = '#8a91a0';

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Frame where `phrase` starts (w = 0) or ends (w = 1) in line i, from its share of the line's characters (before any pause);
 * `from` = search for the phrase after this one (second occurrence of a word). */
const wt = (s: Scene, i: number, phrase: string, w = 0, from?: string) => {
  const t = s.lines[i].text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const k0 = from ? t.indexOf(from) : 0;
  const k = t.indexOf(phrase, Math.max(0, k0));
  if (k < 0) throw new Error(`wt: "${phrase}" not in line ${i} of ${s.id}`);
  return at(s, i, Math.min(0.97, ((k + w * phrase.length) / t.length) * 0.94 + 0.02));
};
const endOf = (s: Scene, i: number, before = 10) => s.lines[i].from + s.lines[i].frames - before;

/** Opacity window: fades in at a (a < 0 = already there), fades out at b. */
const win = (f: number, a: number, b?: number) => (a < 0 ? 1 : ease(f, a, 8)) * (b === undefined ? 1 : 1 - ease(f, b, 10));
/** A short pulse starting at a. */
const pulse = (f: number, a: number, len = 40) => ease(f, a, 6) * (1 - ease(f, a + len - 12, 12));

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Fade: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  return o < 0.01 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Answer badge: green rounded rectangle, pops in. */
const Badge: React.FC<{ x: number; y: number; w: number; start: number; size?: number; text: string }> = ({ x, y, w, start, size = 76, text }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start || s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - 80, width: w, height: 160, borderRadius: 44, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {text}
    </div>
  );
};

/** A rotated stamp. */
const Stamp: React.FC<{ x: number; y: number; start: number; color: string; size?: number; rot?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 52, rot = -6, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start || s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, border: `8px solid ${color}`, background: '#fff', color, borderRadius: 20, fontSize: size, fontWeight: 900, padding: '2px 26px', whiteSpace: 'nowrap', transform: `rotate(${rot}deg) scale(${s})` }}>{children}</div>
  );
};

/** Maths row that grows: shows the last step whose start frame has passed. */
const Eq: React.FC<{ x: number; y: number; steps: [string, number][]; size?: number; color?: string; b?: number }> = ({ x, y, steps, size = 62, color = C.ink, b }) => {
  const f = useCurrentFrame();
  let cur = -1;
  steps.forEach(([, a], i) => {
    if (f >= a) cur = i;
  });
  if (cur < 0) return null;
  const o = (cur === 0 ? ease(f, steps[0][1], 8) : 1) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={steps[cur][0]} size={size} color={color} />
    </div>
  );
};

// ---------- the views (the question's two pictures, exact) ----------
const CUBE = 64;
const FX = 110;
const RX = 420;
const GY = 600;

const ViewDraw: React.FC<{ x0: number; h: number[]; label: string; o: number; hl?: number[]; col: string; ring: number; dir?: number }> = ({ x0, h, label, o, hl = [], col, ring, dir }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      {h.map((n, i) =>
        range(n).map((k) => <rect key={`${i}-${k}`} x={x0 + i * CUBE} y={GY - (k + 1) * CUBE} width={CUBE} height={CUBE} fill="#e6e6e6" stroke="#444" strokeWidth={3} />),
      )}
      <line x1={x0 - 14} y1={GY} x2={x0 + 3 * CUBE + 14} y2={GY} stroke="#444" strokeWidth={4} strokeLinecap="round" />
      {dir !== undefined && [0, 2].map((i) => <text key={`d${i}`} x={x0 + i * CUBE + CUBE / 2} y={GY + 32} textAnchor="middle" fontSize={28} fontWeight={800} fill={GRAY} opacity={ease(f, dir, 8)}>{i === 0 ? 'front' : 'back'}</text>)}
      {h.map((n, i) => {
        const p = hl[i] === undefined ? 0 : pulse(f, hl[i], 44);
        return p > 0.01 ? <rect key={`h${i}`} x={x0 + i * CUBE} y={GY - n * CUBE} width={CUBE} height={n * CUBE} fill={col} fillOpacity={0.45 * p} stroke={col} strokeWidth={6} strokeOpacity={p} /> : null;
      })}
      {ring > 0.01 && <rect x={x0 - 24} y={GY - 3 * CUBE - 24} width={3 * CUBE + 48} height={3 * CUBE + 48} rx={20} fill="none" stroke={col} strokeWidth={7} opacity={ring} />}
      <text x={x0 + 1.5 * CUBE} y={GY + (dir === undefined ? 66 : 84)} textAnchor="middle" fontSize={42} fontWeight={800} fill={C.ink}>{label}</text>
    </g>
  );
};

const Views: React.FC<{ front: number[]; right: number[]; fa?: number; ra?: number; hf?: number[]; hr?: number[]; pf?: number; pr?: number; o?: number; dir?: number }> = ({ front, right, fa = -1, ra = -1, hf, hr, pf, pr, o = 1, dir }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <ViewDraw x0={FX} h={front} label="Front view" o={win(f, fa)} hl={hf} col={VIO} ring={pf === undefined ? 0 : pulse(f, pf, 50)} />
      <ViewDraw x0={RX} h={right} label="Right view" o={win(f, ra)} hl={hr} col={GRN} ring={pr === undefined ? 0 : pulse(f, pr, 50)} dir={dir} />
    </svg>
  );
};

// ---------- the grid map: top-down 3x3, front row at the bottom ----------
type Cell = { r: number; c: number; v?: string | number; a: number; b?: number; col?: string; bg?: string; x?: boolean; ghost?: boolean };
type Hl = { k: 'col' | 'row' | 'cell' | 'fchip' | 'rchip'; i: number; j?: number; a: number; b?: number; col: string; s?: boolean };
type GM = {
  ox?: number; oy?: number; cs?: number; cells?: Cell[]; hl?: Hl[];
  fv?: number[]; fa?: number[]; ff?: [number, number][]; fo?: number[];
  rv?: number[]; ra?: number[]; rf?: [number, number][]; ro?: number[];
  labels?: boolean; o?: number; dx?: number;
};

const ChipBox: React.FC<{ cx: number; cy: number; size: number; v: string | number; col: string; a: number; from?: [number, number]; op?: number }> = ({ cx, cy, size, v, col, a, from, op = 1 }) => {
  const f = useCurrentFrame();
  if (a >= 0 && f < a) return null;
  let x = cx;
  let y = cy;
  let o = 1;
  let sc = 1;
  if (a >= 0) {
    if (from) {
      const p = ease(f, a, 18);
      x = from[0] + (cx - from[0]) * p;
      y = from[1] + (cy - from[1]) * p;
      o = ease(f, a, 5);
    } else {
      sc = pop(f, a);
    }
  }
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size * 0.24, background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.72, fontWeight: 900, opacity: o * op, transform: `scale(${sc})`, boxShadow: '0 4px 12px rgba(30,40,80,0.18)' }}>{v}</div>
  );
};

const GridMap: React.FC<GM> = ({ ox = 1000, oy = 190, cs = 140, cells = [], hl = [], fv, fa, ff, fo, rv, ra, rf, ro, labels = true, o = 1, dx = 0 }) => {
  const f = useCurrentFrame();
  const chip = cs * 0.56;
  const fcx = (i: number) => ox + i * cs + cs / 2;
  const fcy = oy + 3 * cs + cs * 0.42;
  const rcx = ox + 3 * cs + cs * 0.42;
  const rcy = (r: number) => oy + (2 - r) * cs + cs / 2;
  const cx = (c: number) => ox + c * cs;
  const cy = (r: number) => oy + (2 - r) * cs;
  const band = (x: number, y: number, w: number, h: number, col: string, op: number, key: string, st = false) =>
    op > 0.01 ? <div key={key} style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 22, boxSizing: 'border-box', background: `color-mix(in srgb, ${col} ${st ? 34 : 16}%, transparent)`, border: `${st ? 10 : 5}px solid ${col}`, opacity: op }} /> : null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `translateX(${dx}px)` }}>
      {range(9).map((n) => {
        const r = Math.floor(n / 3);
        const c = n % 3;
        return <div key={n} style={{ position: 'absolute', left: cx(c) + 4, top: cy(r) + 4, width: cs - 8, height: cs - 8, borderRadius: cs * 0.1, background: '#fff', border: '3px solid #c4cad6', boxSizing: 'border-box' }} />;
      })}
      {labels && (
        <>
          <Text x={ox - 190} y={cy(0) + cs / 2 - 26} w={165} size={42} weight={800} color={GRAY} align="left" style={{ textAlign: 'right' }}>front</Text>
          <Text x={ox - 190} y={cy(2) + cs / 2 - 26} w={165} size={42} weight={800} color={GRAY} style={{ textAlign: 'right' }}>back</Text>
        </>
      )}
      {cells.map((e, i) => {
        if (f < e.a) return null;
        const p = pop(f, e.a);
        const ob = e.b === undefined ? 1 : 1 - ease(f, e.b, 8);
        if (ob < 0.01) return null;
        const x = cx(e.c);
        const y = cy(e.r);
        return (
          <div key={i} style={{ position: 'absolute', left: x + 4, top: y + 4, width: cs - 8, height: cs - 8, opacity: ob * (e.ghost ? 0.6 : 1) }}>
            {e.bg && <div style={{ position: 'absolute', inset: 0, borderRadius: cs * 0.1, background: e.bg }} />}
            {e.ghost && <div style={{ position: 'absolute', inset: 0, borderRadius: cs * 0.1, border: `6px dashed ${ERR}`, boxSizing: 'border-box' }} />}
            {e.x && (
              <svg width={cs - 8} height={cs - 8} viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0 }}>
                <path d="M 24 24 L 76 76 M 76 24 L 24 76" stroke={ERR} strokeWidth={12} strokeLinecap="round" />
              </svg>
            )}
            {e.v !== undefined && e.v !== '' && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, cs * 0.55), fontWeight: 900, color: e.col ?? C.ink, transform: `scale(${p})` }}>{e.v}</div>
            )}
          </div>
        );
      })}
      {hl.map((h, i) => {
        const op = win(f, h.a, h.b);
        if (h.k === 'col') return band(cx(h.i) - 6, oy - 6, cs + 12, 3.72 * cs + 12, h.col, op, `h${i}`);
        if (h.k === 'row') return band(ox - 6, cy(h.i) - 6, 3.72 * cs + 12, cs + 12, h.col, op, `h${i}`, h.s);
        if (h.k === 'cell') return band(cx(h.j ?? 0) + 2, cy(h.i) + 2, cs - 4, cs - 4, h.col, op, `h${i}`);
        const [px, py] = h.k === 'fchip' ? [fcx(h.i), fcy] : [rcx, rcy(h.i)];
        const sz = chip + 22;
        return op > 0.01 ? <div key={`h${i}`} style={{ position: 'absolute', left: px - sz / 2, top: py - sz / 2, width: sz, height: sz, borderRadius: sz * 0.28, border: `7px solid ${h.col}`, boxSizing: 'border-box', opacity: op }} /> : null;
      })}
      {fv?.map((v, i) => <ChipBox key={`f${i}`} cx={fcx(i)} cy={fcy} size={chip} v={v} col={VIO} a={fa?.[i] ?? -1} from={ff?.[i]} op={fo?.[i] ?? 1} />)}
      {rv?.map((v, i) => <ChipBox key={`r${i}`} cx={rcx} cy={rcy(i)} size={chip} v={v} col={GRN} a={ra?.[i] ?? -1} from={rf?.[i]} op={ro?.[i] ?? 1} />)}
    </div>
  );
};

/** Summary numbers to the right of the three rows (row sums). */
const RowSum: React.FC<{ r: number; v: number; a: number; ox?: number; oy?: number; cs?: number; col?: string }> = ({ r, v, a, ox = 1000, oy = 190, cs = 140, col = C.ink }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const s = pop(f, a);
  return (
    <div style={{ position: 'absolute', left: ox + 3 * cs + 105, top: oy + (2 - r) * cs + cs / 2 - 40, width: 110, height: 80, borderRadius: 20, border: `5px solid ${col}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: col, background: '#fff', transform: `scale(${s})` }}>{v}</div>
  );
};

// ---------- tower icons and the pairing picture ----------
const Tower: React.FC<{ x: number; base: number; h: number; col: string; a: number; u?: number; glow?: boolean }> = ({ x, base, h, col, a, u = 44, glow }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const s = pop(f, a);
  return (
    <div style={{ position: 'absolute', left: x, top: base - h * u, width: u + 8, height: h * u, transform: `scale(${s})`, transformOrigin: 'bottom center', filter: glow ? `drop-shadow(0 0 14px ${col})` : undefined }}>
      {range(h).map((k) => (
        <div key={k} style={{ position: 'absolute', left: 0, bottom: k * u, width: u + 8, height: u, background: col, border: '4px solid #fff', boxSizing: 'border-box', borderRadius: 8 }} />
      ))}
    </div>
  );
};

const PX = 1000;
const PG = 130;
type Link = { fi: number; ri: number; a: number };
type Glow = { i: number; a: number };
const Pairing: React.FC<{
  front: number[]; right: number[]; fa: number[]; ra: number[]; links: Link[]; glowF: Glow[]; glowR: Glow[];
  towers: { h: number; a: number; col: string; slot: number }[]; labelA: number;
}> = ({ front, right, fa, ra, links, glowF, glowR, towers, labelA }) => {
  const f = useCurrentFrame();
  const glowAt = (g: Glow[], i: number) => g.find((q) => q.i === i)?.a;
  const chipRow = (vals: number[], starts: number[], y: number, col: string, gl: Glow[]) =>
    vals.map((v, i) => {
      const g = glowAt(gl, i);
      const on = g !== undefined && f >= g;
      return (
        <div key={i}>
          <ChipBox cx={PX + i * PG + 50} cy={y} size={100} v={v} col={on ? ORG : col} a={starts[i]} />
          {on && <div style={{ position: 'absolute', left: PX + i * PG - 10, top: y - 60, width: 120, height: 120, borderRadius: 30, border: `8px solid ${ORG}`, boxSizing: 'border-box', opacity: ease(f, g, 8), boxShadow: `0 0 26px ${ORG}` }} />}
        </div>
      );
    });
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Text x={720} y={250 - 34} w={260} size={52} weight={900} color={VIO} style={{ opacity: win(f, labelA) }}>Front:</Text>
      <Text x={720} y={470 - 34} w={260} size={52} weight={900} color={GRN} style={{ opacity: win(f, labelA) }}>Right:</Text>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {links.map((l, i) => {
          const p = ease(f, l.a, 14);
          const x1 = PX + l.fi * PG + 50;
          const x2 = PX + l.ri * PG + 50;
          const lc = i === 0 ? C.ink : '#2563eb';
          const my = i === 0 ? 372 : 348;
          return p > 0 ? <path key={i} d={`M ${x1} 304 C ${x1} ${my}, ${x2} ${my}, ${x2} 416`} fill="none" stroke={lc} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} /> : null;
        })}
      </svg>
      {chipRow(front, fa, 250, VIO, glowF)}
      {chipRow(right, ra, 470, GRN, glowR)}
      {towers.map((t, i) => <Tower key={i} x={1500 + t.slot * 95} base={610} h={t.h} col={t.col} a={t.a} glow={t.col === ORG} />)}
    </div>
  );
};

// ---------- scenes ----------

// ---- intro ----
const Intro: SceneComponent = ({ scene }) => {
  const W = (ph: string, w = 0) => wt(scene, 0, ph, w);
  const t9 = W('Nine');
  const cells: Cell[] = range(9).map((n) => ({ r: Math.floor(n / 3), c: n % 3, a: t9 + n * 4, b: t9 + n * 4 + 14, bg: 'rgba(12,194,129,0.35)' }));
  return (
    <Bg>
      <Views front={[3, 1, 2]} right={[3, 3, 1]} pf={W('two views')} pr={W('two views') + 8} />
      <GridMap cells={cells} labels={false} />
      <Text x={110} y={150} w={880} size={84} weight={900} style={{ opacity: win(useCurrentFrame(), W('Could')) }}>More than 9 cubes?</Text>
      <YesNo a={W('cubes')} />
    </Bg>
  );
};
const YesNo: React.FC<{ a: number }> = ({ a }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (f < a) return null;
  return (
    <>
      <Pill x={110} y={280} color={GRN} style={{ transform: `scale(${s})`, transformOrigin: 'left center' }}>Yes</Pill>
      <Pill x={290} y={280} color={ERR} style={{ transform: `scale(${pop(f, a + 8)})`, transformOrigin: 'left center' }}>No</Pill>
    </>
  );
};

// ---- question ----
/** Answer choices, up from the start of the question scene; each one pulses when its value is spoken. */
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse: (i: number) => number; items: string[] }> = ({ x, y, start, pulse: pu, items }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {items.map((c, i) => {
        const p = pulse(f, pu(i), 30);
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: p > 0.05 ? `color-mix(in srgb, ${GRN} ${Math.round(p * 28)}%, #fff)` : C.card, borderRadius: 18, padding: '12px 26px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: p > 0.05 ? `5px solid color-mix(in srgb, ${GRN} ${Math.round(p * 100)}%, transparent)` : undefined }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const p = ease(f, 0, 18);
  const Wd = (ph: string) => wt(scene, 3, ph);
  return (
    <Bg>
      <Views front={[3, 1, 2]} right={[3, 3, 1]} pf={wt(scene, 1, 'front')} pr={wt(scene, 1, 'right')} />
      <GridMap labels={false} o={1 - p} dx={p * 260} />
      <div style={{ position: 'absolute', left: 700, top: 104, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: 42, fontWeight: 600, lineHeight: 1.32, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: p, transform: `translateX(${(1 - p) * 90}px)` }}>
        <Mark on={A(0, 0.05)}>A pile of unit cubes stands on a 3 by 3 grid of squares.</Mark>{' '}
        <Mark on={A(1, 0.04)}>Each cube sits on the grid or on top of another cube. The views from the front and from the right side are shown.</Mark>{' '}
        <Mark on={A(2, 0.04)}>What is the difference between the largest and the smallest number of cubes the pile could have?</Mark>
      </div>
      <ChoiceRow x={730} y={520} start={(i) => 6 + i * 3} pulse={(i) => [Wd('six'), Wd('seven'), Wd('eight'), Wd('nine'), Wd('fifteen')][i]} items={['6', '7', '8', '9', '15']} />
    </Bg>
  );
};

// ---- asked ----
const Eye: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o < 0.01) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <ellipse cx={1650} cy={330} rx={62} ry={38} fill="#fff" stroke={C.ink} strokeWidth={7} />
      <circle cx={1632} cy={330} r={19} fill={C.ink} />
      <path d="M 1596 330 L 1550 330" stroke={GRAY} strokeWidth={6} strokeDasharray="12 10" strokeLinecap="round" />
      <path d="M 1650 395 V 560" stroke={GRN} strokeWidth={14} strokeLinecap="round" />
      <path d="M 1622 536 L 1650 574 L 1678 536" fill="none" stroke={GRN} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      <text x={1690} y={470} fontSize={46} fontWeight={800} fill={GRN}>left hand</text>
    </svg>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, ph: string, w = 0, from?: string) => wt(scene, i, ph, w, from);
  const tf = [W(0, 'three,'), W(0, 'one and'), W(0, 'two.')];
  const tr = [W(2, 'three,'), W(2, 'three and'), W(2, 'one.')];
  const p = ease(f, 0, 16);
  return (
    <Bg>
      <Views front={[3, 1, 2]} right={[3, 3, 1]} hf={tf} hr={tr} dir={W(1, 'to the front')} />
      <GridMap
        o={p}
        dx={(1 - p) * 160}
        fv={[3, 1, 2]} fa={tf.map((t) => t + 10)} ff={range(3).map((i): [number, number] => [FX + i * CUBE + 32, GY - [3, 1, 2][i] * CUBE - 30])}
        rv={[3, 3, 1]} ra={tr.map((t) => t + 10)} rf={range(3).map((i): [number, number] => [RX + i * CUBE + 32, GY - [3, 3, 1][i] * CUBE - 30])}
        hl={[{ k: 'row', i: 0, a: W(1, 'to the front'), b: A(2), col: GRN, s: true }]}
      />
      <Eye a={W(1, 'right side')} b={A(2)} />
      <GoalPills a1={W(2, 'the most')} a2={W(2, 'the fewest')} />
    </Bg>
  );
};
const GoalPills: React.FC<{ a1: number; a2: number }> = ({ a1, a2 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {f >= a1 && <Pill x={1000} y={750} color={GRN} style={{ fontSize: 48, transform: `scale(${pop(f, a1)})`, transformOrigin: 'left center' }}>most = ?</Pill>}
      {f >= a2 && <Pill x={1330} y={750} color={VIO} style={{ fontSize: 48, transform: `scale(${pop(f, a2)})`, transformOrigin: 'left center' }}>fewest = ?</Pill>}
    </>
  );
};

// ---- pause cards ----
const Try: React.FC<{ scene: Scene; front: number[]; right: number[] }> = ({ scene, front, right }) => (
  <Bg>
    <Views front={front} right={right} />
    <GridMap ox={700} fv={front} rv={right} labels={false} />
    <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
  </Bg>
);
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Try scene={scene} front={[3, 1, 2]} right={[3, 3, 1]} />
    <ChoiceRow x={330} y={750} start={() => -20} pulse={() => -1000} items={['6', '7', '8', '9', '15']} />
  </>
);
const Try2: SceneComponent = ({ scene }) => <Try scene={scene} front={[2, 2, 3]} right={[3, 1, 2]} />;

// ---- solution 1: the biggest pile ----
const FRONT = [3, 1, 2];
const RIGHT = [3, 3, 1];
const Chips1: Pick<GM, 'fv' | 'rv'> = { fv: FRONT, rv: RIGHT };

const SolMax: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, ph: string, w = 0, from?: string) => wt(scene, i, ph, w, from);
  const t3 = W(2, 'Every square');
  const tF = W(3, 'three, one');
  const tR = W(3, 'two.') - 8;
  const cells: Cell[] = [
    ...[0, 1, 2].map((r, k) => ({ r, c: 1, v: 1, a: t3 + k * 5 })),
    { r: 2, c: 0, v: 1, a: t3 + 15 },
    { r: 2, c: 2, v: 1, a: t3 + 20 },
    { r: 0, c: 0, v: 3, a: tF }, { r: 1, c: 0, v: 3, a: tF + 4 },
    { r: 0, c: 2, v: 2, a: tR }, { r: 1, c: 2, v: 2, a: tR + 4 },
  ];
  const hl: Hl[] = [
    { k: 'fchip', i: 0, a: W(1, "column's"), b: W(1, "column's") + 40, col: VIO },
    { k: 'rchip', i: 0, a: W(1, "row's"), b: W(1, "row's") + 40, col: GRN },
    { k: 'cell', i: 0, j: 0, a: W(1, 'So it gets'), b: A(2), col: ORG },
    { k: 'col', i: 1, a: W(2, 'middle column'), b: A(3), col: VIO },
    { k: 'row', i: 2, a: W(2, 'back row'), b: A(3), col: GRN },
    { k: 'row', i: 0, a: W(3, 'front and middle'), b: A(4), col: GRN },
    { k: 'row', i: 1, a: W(3, 'front and middle'), b: A(4), col: GRN },
  ];
  const t6a = W(4, 'Six,');
  const t6b = W(4, 'plus six');
  const t3b = W(4, 'plus three');
  const tT = W(4, 'fifteen');
  return (
    <Bg>
      <Views front={FRONT} right={RIGHT} dir={-1} />
      <GridMap {...Chips1} cells={cells} hl={hl} />
      <Pill x={1000} y={100} color={GRN} style={{ opacity: win(f, A(0)) }}>Biggest pile</Pill>
      <Text x={110} y={720} w={820} size={48} weight={800} color={ORG} style={{ opacity: win(f, W(1, 'the smaller'), A(2)) }}>smaller of column and row</Text>
      <RowSum r={0} v={6} a={t6a} />
      <RowSum r={1} v={6} a={t6b} />
      <RowSum r={2} v={3} a={t3b} />
      <Eq x={1000} y={742} steps={[['6', t6a], ['6 + 6', t6b], ['6 + 6 + 3', t3b], ['6 + 6 + 3 = 15', tT]]} />
      <Text x={110} y={718} w={600} size={52} weight={900} style={{ opacity: win(f, W(4, 'So yes')) }}>More than 9 cubes?</Text>
      {f >= W(4, 'So yes') + 8 && <Pill x={640} y={716} color={GRN} style={{ fontSize: 48, transform: `scale(${pop(f, W(4, 'So yes') + 8)})`, transformOrigin: 'left center' }}>Yes!</Pill>}
    </Bg>
  );
};

// ---- solution 1: the smallest pile ----
const SolMin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, ph: string, w = 0, from?: string) => wt(scene, i, ph, w, from);
  const tL = W(2, 'front');
  const tM = W(2, 'and middle');
  const cells: Cell[] = [
    { r: 0, c: 0, v: 3, a: tL }, { r: 1, c: 0, v: 3, a: tM },
    { r: 2, c: 2, a: W(3, 'The back row'), x: true },
    { r: 0, c: 2, v: 2, a: W(3, 'put it in front') },
    { r: 2, c: 1, v: 1, a: W(4, 'One cube') },
  ];
  const hl: Hl[] = [
    { k: 'rchip', i: 0, a: W(1, 'two stacks'), b: W(1, 'two stacks') + 44, col: GRN },
    { k: 'rchip', i: 1, a: W(1, 'two stacks'), b: W(1, 'two stacks') + 44, col: GRN },
    { k: 'fchip', i: 0, a: W(1, 'left column'), b: W(1, 'left column') + 44, col: VIO },
    { k: 'col', i: 1, a: W(1, 'Only the left'), b: A(2), col: GRAY },
    { k: 'col', i: 2, a: W(1, 'Only the left'), b: A(2), col: GRAY },
    { k: 'fchip', i: 2, a: W(3, 'stack of two'), b: W(3, 'stack of two') + 44, col: VIO },
    { k: 'rchip', i: 2, a: W(3, 'The back row'), b: W(3, 'The back row') + 44, col: ERR },
    { k: 'col', i: 1, a: W(4, 'middle column'), b: A(5), col: VIO },
    { k: 'row', i: 2, a: W(4, 'back row'), b: A(5), col: GRN },
    { k: 'cell', i: 0, j: 0, a: W(6, 'three squares'), b: A(7), col: VIO },
    { k: 'cell', i: 1, j: 0, a: W(6, 'three squares'), b: A(7), col: VIO },
    { k: 'cell', i: 0, j: 2, a: W(6, 'three squares'), b: A(7), col: VIO },
    { k: 'row', i: 2, a: W(6, 'none is'), b: A(7), col: ERR },
    { k: 'row', i: 2, a: W(7, 'one more'), col: ERR },
  ];
  const t6 = W(2, 'six', 0, "That's");
  const t6b = W(5, 'Six');
  const t2 = A(5, 0.25);
  const t1 = A(5, 0.5);
  const t9 = A(5, 0.78);
  return (
    <Bg>
      <Views front={FRONT} right={RIGHT} dir={-1} />
      <GridMap {...Chips1} cells={cells} hl={hl} />
      <Pill x={1000} y={100} color={VIO}>Smallest pile</Pill>
      <Text x={1140} y={735} w={420} size={46} weight={800} color={GRAY} style={{ opacity: win(f, W(1, 'Only the left'), A(2)) }}>too short for 3</Text>
      <Eq x={1000} y={742} steps={[['3', tL], ['3 + 3', tM], ['3 + 3 = 6', t6]]} b={A(5)} />
      <Eq x={1000} y={742} steps={[['6', t6b], ['6 + 2', t2], ['6 + 2 + 1', t1], ['6 + 2 + 1 = 9', t9]]} />
      <Text x={1560} y={410} w={340} size={50} weight={900} color={VIO} style={{ opacity: win(f, W(6, 'three squares'), A(7)) }}>3 squares</Text>
      <Text x={1560} y={236} w={340} size={50} weight={900} color={ERR} style={{ opacity: win(f, W(6, 'none is'), A(7)) }}>none here</Text>
      <Text x={1560} y={236} w={340} size={60} weight={900} color={ERR} style={{ opacity: win(f, W(7, 'one more')) }}>+1</Text>
      <Stamp x={1560} y={560} start={W(7, 'Nine is')} color={GRN} size={50}>fewest = 9</Stamp>
    </Bg>
  );
};

// ---- the answer ----
const SolAnswer: SceneComponent = ({ scene }) => {
  const W = (ph: string, w = 0) => wt(scene, 0, ph, w);
  const tEnd = at(scene, 0, 0.945);
  const mx = [[3, 1, 2], [3, 1, 2], [1, 1, 1]];
  const maxCells: Cell[] = range(9).map((n) => ({ r: Math.floor(n / 3), c: n % 3, v: mx[Math.floor(n / 3)][n % 3], a: -1 }));
  const minCells: Cell[] = [
    { r: 0, c: 0, v: 3, a: -1 }, { r: 1, c: 0, v: 3, a: -1 }, { r: 0, c: 2, v: 2, a: -1 }, { r: 2, c: 1, v: 1, a: -1 },
  ];
  const tNine = at(scene, 0, 0.37);
  const tFif = at(scene, 0, 0.05);
  const tSix = PAUSE_SIX(scene);
  const f = useCurrentFrame();
  return (
    <Bg>
      <Views front={FRONT} right={RIGHT} />
      <GridMap ox={720} oy={200} cs={100} cells={maxCells} labels={false} o={win(f, tFif)} />
      <GridMap ox={1100} oy={200} cs={100} cells={minCells} labels={false} o={win(f, tNine)} />
      <Text x={720} y={520} w={300} size={50} weight={900} color={GRN} align="center" style={{ opacity: win(f, tFif), left: 720 }}>most = 15</Text>
      <Text x={1100} y={520} w={300} size={50} weight={900} color={VIO} style={{ opacity: win(f, tNine) }}>fewest = 9</Text>
      <Eq x={720} y={620} size={76} steps={[['15', tFif], ['15 - 9', tNine], ['15 - 9 = 6', tSix]]} />
      <Confetti x={1670} y={330} start={tEnd} seed={7} />
      <Badge x={1670} y={330} w={420} start={tEnd} size={56} text="6 · Choice A" />
      <Chime at={tEnd} />
    </Bg>
  );
};
/** Frame where "six" starts after the short pause in the answer line (from the WAV silence gap, see PAUSE_FRAC). */
const PAUSE_FRAC = 0.59;
const PAUSE_SIX = (s: Scene) => at(s, 0, PAUSE_FRAC);

// ---- solution 2: layers and pairs ----
const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, ph: string, w = 0, from?: string) => wt(scene, i, ph, w, from);
  const all = range(9).map((n) => ({ r: Math.floor(n / 3), c: n % 3 }));
  const l1 = W(2, 'Layer one');
  const l2 = W(3, 'Layer two');
  const l3 = W(4, 'Layer three');
  const end = A(5);
  const cells: Cell[] = [
    ...all.map((q) => ({ ...q, a: l1, b: l2, bg: 'rgba(12,194,129,0.18)' })),
    ...[[0, 0], [0, 2], [1, 0], [1, 2]].map(([r, c]) => ({ r, c, a: l2, b: l3, bg: 'rgba(12,194,129,0.4)' })),
    ...[[0, 0], [1, 0]].map(([r, c]) => ({ r, c, a: l3, b: end, bg: 'rgba(12,194,129,0.65)' })),
  ];
  const need = f >= l3 ? 3 : f >= l2 ? 2 : f >= l1 ? 1 : 0;
  const fo = FRONT.map((h) => (need === 0 || h >= need ? 1 : 0.25));
  const ro = RIGHT.map((h) => (need === 0 || h >= need ? 1 : 0.25));
  const row = (n: number, label: string, a: number, steps: [string, number][]) => (
    <>
      <Text x={1300} y={398 + (n - 1) * 84} w={220} size={48} weight={800} color={GRN} style={{ opacity: win(f, a, end) }}>{label}</Text>
      <Eq x={1520} y={386 + (n - 1) * 84} size={54} steps={steps} b={end} />
    </>
  );
  const pairFa = [W(5, 'Front: three'), W(5, 'one, two', 0, 'Front'), W(5, 'two.', 0, 'Front')];
  const pairRa = [W(5, 'Right: three'), W(5, 'three,', 0, 'Right:'), W(5, 'one.', 0, 'Right:')];
  const lk1 = W(6, 'three with three');
  const lk2 = W(6, 'one with one');
  const g1 = W(7, 'a three');
  const g2 = W(7, 'a two');
  const tw: { h: number; a: number; col: string; slot: number }[] = [
    { h: 3, a: lk1 + 12, col: GRN, slot: 0 },
    { h: 1, a: lk2 + 12, col: GRN, slot: 1 },
    { h: 3, a: g1, col: ORG, slot: 2 },
    { h: 2, a: g2, col: ORG, slot: 3 },
  ];
  const p5 = A(5);
  return (
    <Bg>
      <Views front={FRONT} right={RIGHT} />
      <Fade a={-1} b={p5}>
        <GridMap ox={700} fv={FRONT} rv={RIGHT} cells={cells} labels={false} fo={fo} ro={ro} />
      </Fade>
      <Fade a={-1} b={p5}>
        <Pill x={1300} y={100} color={GRN} style={{ opacity: win(f, A(0)) }}>Most: layer by layer</Pill>
        <Text x={1300} y={200} w={580} size={44} weight={700} style={{ opacity: win(f, W(1, 'A square')) }}>a cube if its column AND its row reach the layer</Text>
        {row(1, 'Layer 1', l1, [['9', W(2, 'all nine')]])}
        {row(2, 'Layer 2', l2, [['2 \\times 2', W(3, 'Two times')], ['2 \\times 2 = 4', W(3, 'four squares')]])}
        {row(3, 'Layer 3', l3, [['1 \\times 2', W(4, 'One times')], ['1 \\times 2 = 2', W(4, 'is two')]])}
      </Fade>
      <Eq x={1300} y={655} steps={[['9', W(4, 'Nine plus')], ['9 + 4', W(4, 'plus four')], ['9 + 4 + 2', W(4, 'plus two')], ['9 + 4 + 2 = 15', W(4, 'fifteen')]]} b={p5} />
      <Fade a={p5}>
        <Pill x={1240} y={100} color={VIO} style={{ opacity: win(f, p5) }}>Fewest: pair the heights</Pill>
        <Pairing front={FRONT} right={RIGHT} fa={pairFa} ra={pairRa} labelA={p5}
          links={[{ fi: 0, ri: 0, a: lk1 }, { fi: 1, ri: 2, a: lk2 }]}
          glowF={[{ i: 2, a: g2 }]} glowR={[{ i: 1, a: g1 }]} towers={tw} />
      </Fade>
      <Eq x={1000} y={650} steps={[['3 + 1 + 3 + 2', W(8, 'Three,')], ['3 + 1 + 3 + 2 = 9', W(8, 'is nine')]]} b={A(9)} />
      <Eq x={1000} y={745} steps={[['15', W(8, 'Fifteen')], ['15 - 9', W(8, 'minus nine')], ['15 - 9 = 6 \\;\\checkmark', W(8, 'six again')]]} b={A(9)} />
      <Pill x={780} y={700} color={VIO} style={{ fontSize: 50, opacity: win(f, A(9)) }}>When the grid is too big to draw</Pill>
    </Bg>
  );
};

// ---- common traps ----
const TCard: React.FC<{ x: number; y: number; w: number; h: number; a: number; b?: number; children: React.ReactNode }> = ({ x, y, w, h, a, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 32, background: C.card, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: o, transform: `translateY(${(1 - ease(f, a, 14)) * 24}px)` }}>
      <div style={{ position: 'absolute', inset: 0 }}>{children}</div>
    </div>
  );
};
const ChoiceTag: React.FC<{ x: number; y: number; letter: string; v: string }> = ({ x, y, letter, v }) => (
  <Pill x={x} y={y} color={ERR} style={{ fontSize: 54 }}>
    {letter} <span style={{ opacity: 0.9 }}>{v}</span>
  </Pill>
);
const MAXC: Cell[] = range(9).map((n) => ({ r: Math.floor(n / 3), c: n % 3, v: [[3, 1, 2], [3, 1, 2], [1, 1, 1]][Math.floor(n / 3)][n % 3], a: -1 }));
const MINC: Cell[] = [{ r: 0, c: 0, v: 3, a: -1 }, { r: 1, c: 0, v: 3, a: -1 }, { r: 0, c: 2, v: 2, a: -1 }, { r: 2, c: 1, v: 1, a: -1 }];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, ph: string, w = 0, from?: string) => wt(scene, i, ph, w, from);
  const cellsC: Cell[] = [
    { r: 0, c: 0, v: 3, a: W(1, 'three plus three') }, { r: 1, c: 0, v: 3, a: W(1, 'three plus three') + 8 }, { r: 2, c: 1, v: 1, a: W(1, 'plus one') },
  ];
  const cellsB: Cell[] = [
    { r: 0, c: 0, v: 3, a: W(3, 'three plus three') }, { r: 1, c: 0, v: 3, a: W(3, 'three plus three') + 8 }, { r: 0, c: 2, v: 2, a: W(3, 'plus two') },
    { r: 2, c: 1, v: 1, a: W(3, 'shared cube'), ghost: true, col: ERR },
  ];
  const tf = W(2, 'stack of two');
  const front = [3, 1, 0];
  return (
    <Bg>
      {/* E and D */}
      <TCard x={360} y={130} w={560} h={640} a={A(0)} b={A(1)}>
        <ChoiceTag x={30} y={22} letter="E" v="15" />
        <GridMap ox={136} oy={150} cs={96} cells={MAXC} labels={false} />
        <Text x={280} y={445} w={560} size={52} weight={800} color={GRN} align="center">the most</Text>
      </TCard>
      <TCard x={1000} y={130} w={560} h={640} a={W(0, 'Choice D')} b={A(1)}>
        <ChoiceTag x={30} y={22} letter="D" v="9" />
        <GridMap ox={136} oy={150} cs={96} cells={MINC} labels={false} />
        <Text x={280} y={445} w={560} size={52} weight={800} color={VIO} align="center">the fewest</Text>
      </TCard>
      <Fade a={-1} b={A(1)}>
        <Stamp x={440} y={650} start={W(0, 'Neither')} color={ERR} size={46}>not the difference</Stamp>
        <Stamp x={1080} y={650} start={W(0, 'Neither') + 8} color={ERR} size={46} rot={5}>not the difference</Stamp>
      </Fade>
      {/* C */}
      <TCard x={360} y={120} w={1200} h={720} a={A(1)} b={A(3)}>
        <ChoiceTag x={36} y={24} letter="C" v="8" />
        <GridMap ox={60} oy={190} cs={120} cells={cellsC} labels={false} />
        <Eq x={500} y={60} steps={[['15 - 7 = 8', W(1, 'fifteen minus')]]} size={64} />
        <Eq x={500} y={170} steps={[['3 + 3', W(1, 'three plus three')], ['3 + 3 + 1', W(1, 'plus one')], ['3 + 3 + 1 = 7', A(1, 0.96)]]} size={64} />
        <MiniFront front={front} a={tf} x0={520} />
      </TCard>
      {/* B */}
      <TCard x={360} y={120} w={1200} h={720} a={A(3)}>
        <ChoiceTag x={36} y={24} letter="B" v="7" />
        <GridMap ox={60} oy={190} cs={120} cells={cellsB} labels={false} hl={[{ k: 'cell', i: 2, j: 1, a: W(3, 'forgets'), col: ERR }]} />
        <Eq x={500} y={60} steps={[['15 - 8 = 7', W(3, 'fifteen minus')]]} size={64} />
        <Eq x={500} y={170} steps={[['3 + 3', W(3, 'three plus three')], ['3 + 3 + 2', W(3, 'plus two')], ['3 + 3 + 2 = 8', A(3, 0.8)]]} size={64} />
        <Text x={500} y={300} w={640} size={50} weight={800} color={ERR} style={{ opacity: win(f, W(3, 'shared cube')) }}>one shared cube is missing</Text>
      </TCard>
    </Bg>
  );
};
/** The front view of the trap pile: columns 3, 1, 0, with the missing stack of two drawn in red. */
const MiniFront: React.FC<{ front: number[]; a: number; x0: number }> = ({ front, a, x0 }) => {
  const f = useCurrentFrame();
  const o = win(f, a);
  if (o < 0.01) return null;
  const u = 56;
  const gy = 600;
  const sx = 120;
  return (
    <svg width={1200} height={720} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      {front.map((n, i) => range(n).map((k) => <rect key={`${i}-${k}`} x={x0 + sx + i * u} y={gy - (k + 1) * u} width={u} height={u} fill="#e6e6e6" stroke="#444" strokeWidth={3} />))}
      <rect x={x0 + sx + 2 * u} y={gy - 2 * u} width={u} height={2 * u} fill="none" stroke={ERR} strokeWidth={6} strokeDasharray="14 10" />
      <line x1={x0 + sx - 12} y1={gy} x2={x0 + sx + 3 * u + 12} y2={gy} stroke="#444" strokeWidth={4} strokeLinecap="round" />
      <text x={x0 + sx + 1.5 * u} y={gy + 62} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.ink}>Front view</text>
      <text x={x0 + sx + 3 * u + 36} y={gy - 40} fontSize={52} fontWeight={900} fill={ERR}>needs 2!</text>
    </svg>
  );
};

// ---- variant ----
const VF = [2, 2, 3];
const VR = [3, 1, 2];
const Variant: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, ph: string, w = 0, from?: string) => wt(scene, i, ph, w, from);
  const fa = [W(0, 'two,'), W(0, 'two and'), W(0, 'three.')];
  const ra = [W(1, 'three,'), W(1, 'one and'), W(1, 'two.')];
  return (
    <Bg>
      <Views front={VF} right={VR} fa={A(0)} ra={A(1)} />
      <GridMap fv={VF} fa={fa} rv={VR} ra={ra} />
      <GoalOne a={W(1, 'Find')} />
    </Bg>
  );
};
const GoalOne: React.FC<{ a: number }> = ({ a }) => {
  const f = useCurrentFrame();
  return f >= a ? <Pill x={1000} y={750} color={GRN} style={{ fontSize: 48, transform: `scale(${pop(f, a)})`, transformOrigin: 'left center' }}>most − fewest = ?</Pill> : null;
};

// ---- variant answer ----
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, ph: string, w = 0, from?: string) => wt(scene, i, ph, w, from);
  const tF = [W(0, 'two, two'), W(0, 'two and'), W(0, 'three. That')];
  const t1 = W(1, 'three ones');
  const t2 = W(1, 'three twos');
  const vals = [[2, 2, 3], [1, 1, 1], [2, 2, 2]];
  const cells: Cell[] = [
    ...[0, 1, 2].map((c) => ({ r: 0, c, v: vals[0][c], a: tF[c] })),
    ...[0, 1, 2].map((c) => ({ r: 1, c, v: 1, a: t1 + c * 5 })),
    ...[0, 1, 2].map((c) => ({ r: 2, c, v: 2, a: t2 + c * 5 })),
  ];
  const hl: Hl[] = [
    { k: 'row', i: 0, a: W(0, 'front row'), b: A(1), col: GRN },
    { k: 'row', i: 1, a: W(1, 'middle row'), b: A(2), col: GRN },
    { k: 'row', i: 2, a: W(1, 'back row'), b: A(2), col: GRN },
  ];
  const p3 = A(3);
  const e1 = W(3, 'pair three');
  const lk1 = W(3, 'three with three');
  const lk2 = W(3, 'two with two');
  const g1 = W(3, 'a two', 0, 'Left over');
  const g2 = W(3, 'a one');
  const tEnd = endOf(scene, 4, 6);
  return (
    <Bg>
      <Views front={VF} right={VR} />
      <Fade a={-1} b={p3}>
        <GridMap fv={VF} rv={VR} cells={cells} hl={hl} />
        <RowSum r={0} v={7} a={W(0, 'seven')} />
        <RowSum r={1} v={3} a={W(1, 'make three')} />
        <RowSum r={2} v={6} a={W(1, 'make six')} />
        <Eq x={1000} y={742} steps={[['7', W(2, 'Seven')], ['7 + 3', W(2, 'plus three')], ['7 + 3 + 6', W(2, 'plus six')], ['7 + 3 + 6 = 16', W(2, 'sixteen')]]} b={p3} />
      </Fade>
      <Fade a={p3}>
        <Pill x={1240} y={100} color={VIO} style={{ opacity: win(f, p3) }}>Fewest: pair the heights</Pill>
        <Pairing front={VF} right={VR} fa={[e1, e1, e1]} ra={[e1, e1, e1]} labelA={e1}
          links={[{ fi: 2, ri: 0, a: lk1 }, { fi: 0, ri: 2, a: lk2 }]}
          glowF={[{ i: 1, a: g1 }]} glowR={[{ i: 1, a: g2 }]}
          towers={[{ h: 3, a: lk1 + 12, col: GRN, slot: 0 }, { h: 2, a: lk2 + 12, col: GRN, slot: 1 }, { h: 2, a: g1, col: ORG, slot: 2 }, { h: 1, a: g2, col: ORG, slot: 3 }]} />
      </Fade>
      <Eq x={1000} y={650} steps={[['3 + 2 + 2 + 1', W(4, 'Three,')], ['3 + 2 + 2 + 1 = 8', W(4, 'is eight')]]} />
      <Eq x={1000} y={745} steps={[['16', A(4, 0.62)], ['16 - 8', A(4, 0.69)], ['16 - 8 = 8', A(4, 0.83)]]} />
      <Confetti x={1740} y={745} start={tEnd} seed={11} />
      <Badge x={1740} y={745} w={220} start={tEnd} size={96} text="8" />
      <Chime at={tEnd} />
    </Bg>
  );
};

// ---- recap ----
const RCard: React.FC<{ x: number; a: number; title: React.ReactNode; children: React.ReactNode }> = ({ x, a, title, children }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: 170, width: 570, height: 650, boxSizing: 'border-box', borderRadius: 32, background: C.card, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', padding: '28px 32px', ...fadeUp(f, a) }}>
      <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>{title}</div>
      {children}
    </div>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const o = 1 - ease(f, A(3), 10);
  return (
    <Bg>
      <div style={{ position: 'absolute', inset: 0, opacity: o }}>
        <RCard x={60} a={A(0, 0.05)} title={<><span style={{ color: GRN }}>Most:</span> every square as tall as both views allow</>}>
          <GridMap ox={140} oy={270} cs={96} cells={MAXC} labels={false} />
        </RCard>
        <RCard x={675} a={A(1, 0.05)} title={<><span style={{ color: VIO }}>Fewest:</span> one stack per equal pair + one per leftover</>}>
          <Tower x={50} base={540} h={3} col={GRN} a={A(1, 0.3)} u={50} />
          <Tower x={120} base={540} h={3} col={GRN} a={A(1, 0.3)} u={50} />
          <Text x={200} y={400} w={100} size={64} weight={900} color={GRAY}>→</Text>
          <Tower x={310} base={540} h={3} col={GRN} a={A(1, 0.45)} u={50} />
          <Tower x={430} base={540} h={2} col={ORG} a={A(1, 0.7)} u={50} />
        </RCard>
        <RCard x={1290} a={A(2, 0.05)} title={<>Then:</>}>
          <div style={{ position: 'absolute', left: 32, top: 230, fontSize: 64, fontWeight: 900, lineHeight: 1.5 }}>
            <span style={{ color: GRN }}>most</span> −<br />
            <span style={{ color: VIO }}>fewest</span>
          </div>
        </RCard>
      </div>
      <SignOff start={at(scene, 3, 0.1)} text="Keep stacking!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-max': SolMax,
  'sol1-min': SolMin,
  'sol1-answer': SolAnswer,
  sol2: SolTwo,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: "More Than 9 Cubes?" over the two views and the empty 3x3 grid ----------
export const Thumb: React.FC = () => {
  const u = 62;
  const gy = 215;
  const view = (x0: number, h: number[]) =>
    h.map((n, i) => range(n).map((k) => <rect key={`${x0}-${i}-${k}`} x={x0 + i * u} y={gy - (k + 1) * u} width={u} height={u} fill="#e6e6e6" stroke="#444" strokeWidth={3.5} />));
  const gs = 88;
  const gx = 146;
  const gtop = 292;
  const chip = (x: number, y: number, v: number, col: string) => (
    <g key={`${x}-${y}`}>
      <rect x={x - 30} y={y - 30} width={60} height={60} rx={15} fill={col} />
      <text x={x} y={y + 20} textAnchor="middle" fontSize={44} fontWeight={900} fill="#fff">{v}</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">More Than</span>, <span key="b"><span style={{ color: ERR }}>9</span> Cubes?</span>]}>
      <svg viewBox="0 0 680 660" style={{ width: '100%', height: '100%' }}>
        {view(50, [3, 1, 2])}
        <line x1={36} y1={gy} x2={50 + 3 * u + 14} y2={gy} stroke="#444" strokeWidth={4} strokeLinecap="round" />
        {view(380, [3, 3, 1])}
        <line x1={366} y1={gy} x2={380 + 3 * u + 14} y2={gy} stroke="#444" strokeWidth={4} strokeLinecap="round" />
        <text x={50 + 1.5 * u} y={gy + 50} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.ink}>Front view</text>
        <text x={380 + 1.5 * u} y={gy + 50} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.ink}>Right view</text>
        {range(9).map((n) => (
          <rect key={n} x={gx + (n % 3) * gs + 4} y={gtop + Math.floor(n / 3) * gs + 4} width={gs - 8} height={gs - 8} rx={10} fill="#fff" stroke="#c4cad6" strokeWidth={4} />
        ))}
        {[3, 1, 2].map((v, i) => chip(gx + i * gs + gs / 2, gtop + 3 * gs + 40, v, VIO))}
        {[3, 3, 1].map((v, i) => chip(gx + 3 * gs + 48, gtop + (2 - i) * gs + gs / 2, v, GRN))}
      </svg>
    </ThumbFrame>
  );
};
