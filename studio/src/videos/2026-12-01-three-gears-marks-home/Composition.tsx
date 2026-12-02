import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-three-gears-marks-home';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // gear A
const VIO = C.violet; // gear B
const AMB = C.amber; // gear C
const OK = C.green;
const RED = C.red;
const BLU = C.blue;
const HL = '#3c83f6';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken `word` (exact token of words.json, e.g. 'twenty-one') of line i. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (let k = 0; k < ws.length; k++) {
    if (ws[k][0] === word) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const rp = (f: number, xs: number[], ys: number[], ez = false) =>
  interpolate(f, xs, ys, { ...clamp, ...(ez ? { easing: Easing.inOut(Easing.quad) } : {}) });

// ---------- the gears ----------
type GDef = { n: number; x: number; col: string; L: string };
const GY = 470;
const MAIN: GDef[] = [
  { n: 10, x: 380, col: GRN, L: 'A' },
  { n: 14, x: 668, col: VIO, L: 'B' },
  { n: 21, x: 1088, col: AMB, L: 'C' },
];
const VAR: GDef[] = [
  { n: 6, x: 560, col: GRN, L: 'A' },
  { n: 15, x: 812, col: VIO, L: 'B' },
  { n: 10, x: 1112, col: AMB, L: 'C' },
];
const SIGN = [1, -1, 1];
const anchorOf = (g: GDef[]) => (g[0].x - 12 * g[0].n + g[2].x + 12 * g[2].n) / 2;
/** Start angle of tooth 0 of each gear so that neighbours mesh (a tooth meets a gap at the contact point). */
const phasesOf = (gs: GDef[]) => {
  const ph = [0];
  for (let i = 1; i < gs.length; i++) {
    const p = gs[i - 1];
    const u = ((((0 - ph[i - 1]) * p.n) / (2 * Math.PI)) % 1 + 1) % 1;
    const tooth = Math.min(u, 1 - u) < 0.25;
    ph.push(tooth ? Math.PI + Math.PI / gs[i].n : Math.PI);
  }
  return ph;
};
const toothPts = (n: number, r: number, ph: number, k: number): [number, number][] => {
  const h = Math.PI / n;
  const th = ph + (2 * Math.PI * k) / n;
  const rr = r - 9;
  const ro = r + 7;
  return [
    [th - 0.62 * h, rr],
    [th - 0.28 * h, ro],
    [th + 0.28 * h, ro],
    [th + 0.62 * h, rr],
  ];
};
const xy = ([a, r]: [number, number]) => `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;
const bodyPath = (n: number, r: number, ph: number) => {
  let d = '';
  for (let k = 0; k < n; k++) toothPts(n, r, ph, k).forEach((p, j) => (d += `${d === '' ? 'M' : 'L'}${xy(p)} `));
  return `${d}Z`;
};
const toothPoly = (n: number, r: number, ph: number, k: number) => toothPts(n, r, ph, k).map(xy).join(' ');

type GearBodiesProps = { gs: GDef[]; a: number; f: number; show?: boolean[]; okAt?: number[]; okEnd?: number[]; halo?: [number, number, number][]; hl?: [number, number, number][]; markW?: number };
const GearBodies: React.FC<GearBodiesProps> = ({ gs, a, f, show = [true, true, true], okAt = [INF, INF, INF], okEnd = [INF, INF, INF], halo = [], hl = [], markW = 1 }) => {
  const ph = phasesOf(gs);
  return (
    <>
      {gs.map((g, i) => {
        if (!show[i]) return null;
        const r = 12 * g.n;
        const rot = ((SIGN[i] * a * gs[0].n) / g.n) * 360;
        const ok = f >= okAt[i] && f < okEnd[i];
        const t = Math.max(0, f - okAt[i]);
        const pulse = ok ? Math.sin(Math.PI * Math.min(1, t / 26)) : 0;
        return (
          <g key={i} transform={`translate(${g.x} ${GY})`}>
            <path d={bodyPath(g.n, r, ph[i])} fill={`${g.col}33`} stroke={g.col} strokeWidth={5} strokeLinejoin="round" />
            <line x1={0} y1={-(r - 52)} x2={0} y2={-(r + 2)} stroke={ok ? OK : '#c4c9d8'} strokeWidth={(ok ? 22 + 10 * pulse : 18) * markW} strokeLinecap="round" />
            <g transform={`rotate(${rot})`}>
              {hl.filter((h) => h[0] === i && f >= h[2]).map((h, j) => (
                <polygon key={j} points={toothPoly(g.n, r, ph[i], h[1])} fill={HL} stroke={HL} strokeWidth={4} strokeLinejoin="round" />
              ))}
              <line x1={0} y1={-(r - 26)} x2={0} y2={-(r + 1)} stroke={RED} strokeWidth={7 * markW} strokeLinecap="round" />
              <circle cx={0} cy={-(r - 26)} r={12 * markW} fill={RED} />
            </g>
            {halo.filter((h) => h[0] === i && f >= h[1] - 2 && f < h[2]).map((h, j) => {
              const o = ease(f, h[1], 8) * (1 - ease(f, h[2] - 10, 10)) * (0.55 + 0.35 * Math.sin((f - h[1]) / 5));
              return <circle key={j} r={r + 24} fill="none" stroke={g.col} strokeWidth={14} opacity={o} />;
            })}
          </g>
        );
      })}
    </>
  );
};

type GearsProps = {
  gs?: GDef[]; px: number; py: number; s: number; a: number; tag?: 'full' | 'num' | 'none'; tagAt?: number[]; show?: boolean[];
  okAt?: number[]; okEnd?: number[]; halo?: [number, number, number][]; hl?: [number, number, number][]; checks?: number[]; opacity?: number;
};
/** The shared figure. (px, py) = where the middle of the row lands on screen; text is drawn at screen size (>= 48 px). */
const Gears: React.FC<GearsProps> = ({ gs = MAIN, px, py, s, a, tag = 'none', tagAt = [0, 0, 0], show = [true, true, true], okAt, okEnd, halo, hl, checks = [INF, INF, INF], opacity = 1 }) => {
  const f = useCurrentFrame();
  if (opacity <= 0.001) return null;
  const anch = anchorOf(gs);
  const sx = (x: number) => px + s * (x - anch);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity }}>
      <g transform={`translate(${px} ${py}) scale(${s}) translate(${-anch} ${-GY})`}>
        <GearBodies gs={gs} a={a} f={f} show={show} okAt={okAt} okEnd={okEnd} halo={halo} hl={hl} />
      </g>
      {gs.map((g, i) => {
        if (!show[i]) return null;
        const r = 12 * g.n * s;
        const hubR = Math.min(32, (12 * g.n - 34) * s * 0.9);
        const tg = tag !== 'none' && f >= tagAt[i] ? ease(f, tagAt[i], 8) : 0;
        const ck = f >= checks[i] ? pop(f, checks[i]) : 0;
        return (
          <g key={i}>
            <circle cx={sx(g.x)} cy={py} r={hubR} fill="#fff" stroke={g.col} strokeWidth={5} />
            <text x={sx(g.x)} y={py + 17} fontSize={48} fontWeight={900} textAnchor="middle" fill={g.col}>{g.L}</text>
            {tg > 0 && (
              <text x={sx(g.x)} y={py + r + 44} fontSize={48} fontWeight={900} textAnchor="middle" fill={g.col} opacity={tg}>
                {tag === 'full' ? `${g.n} teeth` : `${g.n}`}
              </text>
            )}
            {ck > 0.01 && (
              <g transform={`translate(${sx(g.x)} ${py - r - 46}) scale(${ck})`}>
                <circle r={30} fill={OK} />
                <path d="M-14 1 L-4 11 L15 -10" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};

// ---------- building blocks ----------
type PartDef = { t: string | React.ReactNode; s: number; c?: string; glow?: number; dim?: number };
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const Parts: React.FC<{ x: number; y: number; parts: PartDef[]; size?: number; center?: boolean; color?: string; end?: number }> = ({ x, y, parts, size = 60, center = false, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p.s));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map((p, i) => {
        const g = p.glow !== undefined ? ease(f, p.glow, 10) : 0;
        const d = p.dim !== undefined ? ease(f, p.dim, 10) : 0;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, p.s, 8) * (1 - 0.65 * d), transform: `translateY(${(1 - ease(f, p.s, 10)) * 14}px)`, fontSize: size, fontWeight: 800, color: p.c ?? color, borderRadius: 16, padding: '0 10px', background: g > 0 ? `rgba(123, 97, 255, ${0.22 * g})` : 'transparent', boxShadow: g > 0 ? `0 0 ${24 * g}px rgba(123, 97, 255, ${0.6 * g})` : 'none' }}>
            {typeof p.t === 'string' ? <Tex tex={p.t} size={size} color={p.c ?? color} /> : p.t}
          </span>
        );
      })}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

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

const X: React.FC<{ s?: number }> = ({ s = 60 }) => <span style={{ color: RED, fontSize: s, fontWeight: 900 }}>✗</span>;
const OKM: React.FC<{ s?: number }> = ({ s = 60 }) => <span style={{ color: OK, fontSize: s, fontWeight: 900 }}>✓</span>;

const gl = (col: string, s: string | number) => T`\textcolor{${col}}{${s}}`;
const P2 = (v: string | number) => gl(BLU, v);
const P3 = (v: string | number) => gl(AMB, v);
const P5 = (v: string | number) => gl(GRN, v);
const P7 = (v: string | number) => gl(VIO, v);

// ---------- question card and the five value chips (no letters: A, B, C are the gears) ----------
const lt = (c: string, s: string) => <span style={{ color: c, fontWeight: 900 }}>{s}</span>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      Three gears sit in a row. {mk(m1, <>Gear {lt(GRN, 'A')} has 10 teeth and touches gear {lt(VIO, 'B')}, which has 14 teeth.</>)}{' '}
      {mk(m2, <>Gear {lt(VIO, 'B')} also touches gear {lt(AMB, 'C')}, which has 21 teeth.</>)} Each gear has a mark that starts in its place.{' '}
      {mk(m3, <>Gear {lt(GRN, 'A')} makes one full turn every 2 seconds.</>)} {mk(m4, 'After how many seconds are all three marks first back in their starting places?')}
    </div>
  );
};
const CHOICES = ['21', '30', '42', '60', '420'];
type ChoiceProps = { x: number; y: number; size: number; lit?: number[]; dim?: boolean; glow?: [number, string, number, number][]; tickAt?: number; end?: number };
const ChoiceRow: React.FC<ChoiceProps> = ({ x, y, size, lit = [], dim = false, glow = [], tickAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const l = lit[i] === undefined ? INF : lit[i];
        const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - l) / 26)));
        const on = !dim || f >= l;
        const g = glow.find((q) => q[0] === i && f >= q[2] && f < q[3]);
        const ticked = i === 2 && f >= tickAt;
        const tp = ticked ? pop(f, tickAt) : 1;
        const bg = ticked ? OK : g ? '#fdecec' : C.card;
        const fg = ticked ? '#fff' : g ? RED : C.ink;
        const bd = ticked ? OK : g ? RED : p > 0.05 ? VIO : 'transparent';
        return (
          <div key={i} style={{ background: bg, color: fg, border: `4px solid ${bd}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: on ? 1 : 0.5, transform: `scale(${(1 + 0.12 * p) * (ticked ? tp : 1)})`, whiteSpace: 'nowrap' }}>
            {c}{ticked ? ' ✓' : ''}{g ? ' ✗' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = -1.9 + (0.25 * f) / 30;
  const bm = wd(scene, 0, 'middle');
  const lc = wd(scene, 0, 'last');
  return (
    <>
      <Gears px={960} py={500} s={1} a={a} halo={[[1, bm, bm + 50], [2, lc, lc + 70]]} />
      <Label x={960} y={105} start={wd(scene, 0, 'when', 0, -6)} size={84} weight={900}>When are all marks home?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const a = -0.055 * (1 - ease(f, 0, 14));
  const lit = [wd(scene, 4, 'twenty-one'), wd(scene, 4, 'thirty'), wd(scene, 4, 'forty-two'), wd(scene, 4, 'sixty'), wd(scene, 4, 'four')];
  return (
    <>
      <Gears px={960 + (350 - 960) * k} py={500 + (480 - 500) * k} s={1 - 0.44 * k} a={a} tag="num" tagAt={[wd(scene, 1, 'ten'), wd(scene, 1, 'fourteen'), wd(scene, 2, 'twenty-one')]} />
      <QCard x={690} y={120} w={1170} sz={48} m1={wd(scene, 1, 'gear')} m2={wd(scene, 2, 'also')} m3={wd(scene, 3, 'gear')} m4={wd(scene, 3, 'when')} />
      <ChoiceRow x={690} y={680} size={54} dim lit={lit} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = rp(f, [0, 20, 97, 140, 400], [0, 0, 1, 1.5, 1.5]);
  const home = wd(scene, 0, 'whole');
  return (
    <>
      <Gears px={705} py={500} s={1.1} a={b * 1.4} show={[false, true, false]} okAt={[INF, home, INF]} okEnd={[INF, home + 34, INF]} />
      <Label x={560} y={700} start={home} end={home + 36} size={56} color={OK}>1 turn: home!</Label>
      <Label x={560} y={700} start={home + 40} size={56} color={RED}>1.5 turns: not home</Label>
      <Label x={1380} y={250} start={home} w={900} size={64} weight={900}>home = whole turns</Label>
      <Chip x={1380} y={470} center start={wd(scene, 1, 'first')} color={GRN} size={56}>FIRST</Chip>
      <Chip x={1380} y={580} center start={wd(scene, 1, 'all')} color={VIO} soft size={56}>all three</Chip>
      <Chip x={1380} y={690} center start={wd(scene, 1, 'seconds')} color={AMB} soft size={56}>seconds</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1260} sz={48} />
    <ChoiceRow x={60} y={650} size={52} />
    <Gears px={1620} py={225} s={0.32} a={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- sol1-teeth ----------
const Teeth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const t1 = rp(f, [wd(scene, 0, 'pushes'), wd(scene, 0, 'b') + 12], [0, 1], true);
  const c1 = rp(f, [wd(scene, 1, 'ten'), wd(scene, 1, 'spot') + 10], [0, 10]);
  const c2 = rp(f, [wd(scene, 1, 'ten', 1), wd(scene, 1, 'too') + 4], [0, 10]);
  const c3 = rp(f, [wd(scene, 2, 'c'), wd(scene, 2, 'every') + 6], [0, 10]);
  const a = 0.1 * t1 + 0.1 * c1 + 0.1 * c2 + 0.1 * c3;
  const z = ease(f, 0, 18);
  const pan = ease(f, L3, 22);
  const out = ease(f, L4, 24);
  let s = 0.7 + (1.0 - 0.7) * z;
  let px = 960 + (1180 - 960) * z;
  let py = 560 + (520 - 560) * z;
  px += (924 - 1180) * pan;
  s += (0.7 - 1.0) * out;
  px += (960 - 924) * out;
  py += (650 - 520) * out;
  const n = (v: number) => Math.round(v);
  const bm = wd(scene, 3, 'middle');
  return (
    <>
      <Gears px={px} py={py} s={s} a={a} hl={[[0, 9, wd(scene, 0, 'tooth')], [1, 0, wd(scene, 0, 'tooth', 1)]]} halo={[[1, bm, bm + 60]]} />
      <Label x={960} y={150} start={wd(scene, 0, 'pushes')} end={L2} size={56} color={HL}>1 tooth pushes 1 tooth</Label>
      <Chip x={620} y={130} center start={wd(scene, 1, 'ten')} end={L3} color={GRN} soft>A: {n(c1)} teeth</Chip>
      <Chip x={1280} y={130} center start={wd(scene, 1, 'ten', 1)} end={L3} color={VIO} soft>B: {n(c2)} teeth</Chip>
      <Chip x={800} y={130} center start={L3 + 4} end={L4} color={VIO} soft>B: 10 teeth</Chip>
      <Chip x={330} y={130} center start={wd(scene, 2, 'every')} end={L4} color={GRN} soft>A: 10 teeth</Chip>
      <Chip x={1270} y={130} center start={wd(scene, 2, 'c')} end={L4} color={AMB} soft>C: {n(c3)} teeth</Chip>
      <Label x={960} y={165} start={bm} size={80} weight={900} color={VIO}>The middle gear is a messenger</Label>
      <Parts x={960} y={290} center size={60} parts={[{ t: <OKM s={64} />, s: wd(scene, 3, 'change') }, { t: T`\text{the last gear's speed is the same}`, s: wd(scene, 3, 'change') + 4 }]} />
      <Label x={960} y={400} start={wd(scene, 3, 'passes')} size={56} color={C.muted}>it just passes the teeth along</Label>
    </>
  );
};

// ---------- sol1-multiple ----------
const Multiple: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  return (
    <>
      <Win from={0} to={L4}>
        <Parts x={100} y={170} color={GRN} size={64} parts={[{ t: T`\text{A home:}`, s: w(0, 'home') }, { t: '10,', s: w(0, 'ten') }, { t: '20,', s: w(0, 'twenty') }, { t: '30,', s: w(0, 'thirty') }, { t: T`\ldots`, s: w(0, 'any') }]} />
        <Parts x={100} y={290} color={VIO} size={64} parts={[{ t: T`\text{B home:}`, s: w(1, 'b') }, { t: T`\text{multiples of}`, s: w(1, 'multiple') }, { t: '14', s: w(1, 'fourteen') }]} />
        <Parts x={100} y={410} color={AMB} size={64} parts={[{ t: T`\text{C home:}`, s: w(1, 'c') }, { t: T`\text{multiples of}`, s: w(1, 'multiple', 1) }, { t: '21', s: w(1, 'twenty-one') }]} />
        <Parts x={100} y={560} size={60} parts={[{ t: T`\text{teeth: a multiple of}`, s: w(2, 'tooth') }, { t: '10, 14, 21', s: w(2, 'all') }, { t: T`\to \text{ smallest?}`, s: w(2, 'smallest'), c: HL }]} />
      </Win>
      <Win from={L4} to={INF}>
        <Parts x={100} y={190} size={72} parts={[{ t: '10 =', s: w(3, 'ten') }, { t: P2(2), s: w(3, 'two') }, { t: T`\times`, s: w(3, 'times') }, { t: P5(5), s: w(3, 'five') }]} />
        <Parts x={100} y={300} size={72} parts={[{ t: '14 =', s: w(3, 'fourteen') }, { t: P2(2), s: w(3, 'two', 1) }, { t: T`\times`, s: w(3, 'times', 1) }, { t: P7(7), s: w(3, 'seven'), glow: w(4, 'twice') }]} />
        <Parts x={100} y={410} size={72} parts={[{ t: '21 =', s: w(3, 'twenty-one') }, { t: P3(3), s: w(3, 'three') }, { t: T`\times`, s: w(3, 'times', 2) }, { t: P7(7), s: w(3, 'seven', 1), glow: w(4, 'twice', 0, 4), dim: w(4, 'enough') }]} />
        <Parts x={100} y={540} size={80} parts={[{ t: P2(2), s: w(4, 'two') }, { t: T`\times`, s: w(4, 'times') }, { t: P3(3), s: w(4, 'three') }, { t: T`\times`, s: w(4, 'times', 1) }, { t: P5(5), s: w(4, 'five') }, { t: T`\times`, s: w(4, 'times', 2) }, { t: P7(7), s: w(4, 'seven', 2) }]} />
        <Parts x={100} y={690} size={100} parts={[{ t: '= 210', s: w(5, 'ten', 0, 6) }, { t: T`\text{teeth}`, s: w(5, 'teeth') }]} />
      </Win>
    </>
  );
};

// ---------- sol1-time ----------
const Time: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const a = rp(f, [L2, L3 + 4], [16.5, 21], true);
  const home = L3 + 4;
  const chime = lineEnd(scene, 2);
  return (
    <>
      <Gears px={1480} py={420} s={0.6} a={a} tag="num" tagAt={[0, 0, 0]} okAt={[home, home, home]} okEnd={[INF, INF, INF]} checks={[w(4, 'so'), w(4, 'every'), w(4, 'mark')]} />
      <Win from={0} to={L4}>
        <Parts x={100} y={170} size={60} parts={[{ t: T`210\text{ teeth}`, s: w(0, 'two', 0, 8) }, { t: T`\div\ 10\text{ teeth per turn}`, s: w(0, 'two', 0, 12) }]} />
        <Parts x={100} y={280} size={64} color={GRN} parts={[{ t: T`= 21 \text{ turns of A}`, s: w(0, 'twenty-one') }]} />
        <Parts x={100} y={400} size={64} parts={[{ t: T`21 \text{ turns} \times 2 \text{ s}`, s: w(1, 'two') }]} />
        <Parts x={100} y={520} size={120} color={OK} parts={[{ t: T`42 \text{ seconds}`, s: w(2, 'forty-two') }]} />
        <Confetti x={620} y={600} start={chime} seed={42} />
      </Win>
      <ChoiceRow x={100} y={730} size={52} tickAt={w(2, 'forty-two', 0, 6)} end={L4} />
      <Win from={L4} to={INF}>
        <Parts x={100} y={190} size={72} parts={[{ t: T`\dfrac{210}{14}`, s: w(3, 'over') }, { t: '= 15', s: w(3, 'fifteen'), c: VIO }, { t: T`\text{turns of B}`, s: w(3, 'turns'), c: VIO }]} />
        <Parts x={100} y={400} size={72} parts={[{ t: T`\dfrac{210}{21}`, s: w(3, 'over', 1) }, { t: '= 10', s: w(3, 'ten', 2), c: AMB }, { t: T`\text{turns of C}`, s: w(3, 'ten', 2, 4), c: AMB }]} />
        <Parts x={100} y={620} size={64} color={OK} parts={[{ t: T`\text{whole numbers}`, s: w(4, 'whole') }, { t: <OKM s={72} />, s: w(4, 'home') }]} />
      </Win>
      <Chime start={chime} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const a1 = rp(f, [w(0, 'each'), w(0, 'teeth') + 10], [0, 1], true);
  const a2 = rp(f, [at(scene, 1), w(1, 'ten'), w(1, 'twenty'), w(1, 'thirty'), w(1, 'seventy')], [1, 1, 2, 3, 7]);
  const a = f < at(scene, 1) ? a1 : a2;
  const flashB = w(1, 'seventy');
  const jump = w(3, 'twenty-one', 1);
  const turns = f < w(0, 'ten') ? Math.floor(a1 + 0.01) : f < w(1, 'ten') ? 1 : f < w(1, 'twenty') ? 1 : f < w(1, 'thirty') ? 2 : f < w(1, 'seventy') ? 3 : f < jump ? 7 : 21;
  const aShown = f < jump ? a : 21;
  const swap = ease(f, jump, 10);
  const end5 = lineEnd(scene, 4);
  return (
    <>
      <Gears px={1480} py={420} s={0.6} a={a} tag="num" tagAt={[0, 0, 0]} okAt={[INF, flashB, INF]} okEnd={[INF, jump, INF]} opacity={1 - swap} />
      <Gears px={1480} py={420} s={0.6} a={21} tag="num" tagAt={[0, 0, 0]} okAt={[jump, jump, jump]} checks={[INF, w(4, 'home'), INF]} opacity={swap} />
      <Win from={0} to={L6}>
        <Parts x={100} y={170} size={64} parts={[{ t: T`\text{turns of A:}`, s: w(0, 'turns') }, { t: String(turns), s: w(0, 'turns'), c: GRN }]} />
        <Chip x={100} y={260} start={w(0, 'ten')} color={GRN} soft>1 turn = 10 teeth</Chip>
      </Win>
      <Win from={0} to={L3}>
        <Parts x={100} y={400} size={64} parts={[{ t: '10,', s: w(1, 'ten') }, { t: '20,', s: w(1, 'twenty') }, { t: '30,', s: w(1, 'thirty') }, { t: T`\ldots`, s: w(1, 'all') }, { t: '70', s: w(1, 'seventy'), c: VIO }]} />
      </Win>
      <Win from={L3} to={L4}>
        <Parts x={100} y={400} size={72} parts={[{ t: '70 =', s: w(2, 'seventy') }, { t: T`5 \times 14`, s: w(2, 'five') }]} />
        <Chip x={100} y={540} start={w(2, 'every')} color={VIO} soft>B home every 7 turns of A</Chip>
      </Win>
      <Win from={L4} to={L5}>
        <Parts x={100} y={400} size={72} parts={[{ t: '210 =', s: w(3, 'two', 0, 12) }, { t: T`21 \times 10`, s: w(3, 'ten') }]} />
        <Chip x={100} y={540} start={w(3, 'twenty-one', 1)} color={AMB} soft>C home at 21 turns of A</Chip>
      </Win>
      <Win from={L5} to={L6}>
        <Parts x={100} y={400} size={72} parts={[{ t: '21 =', s: w(4, 'twenty-one') }, { t: T`3 \times 7`, s: w(4, 'three') }, { t: <OKM s={64} />, s: w(4, 'home') }]} />
        <Parts x={100} y={540} size={72} parts={[{ t: T`21 \times 2 \text{ s}`, s: w(4, 'two') }, { t: T`= 42 \text{ s}`, s: w(4, 'forty-two'), c: OK }]} />
      </Win>
      <Win from={L6} to={INF}>
        <Card x={100} y={230} w={1000} h={330} start={L6} color={GRN} />
        <Label x={160} y={270} start={w(5, 'one')} center={false} w={880} size={64} weight={900} color={GRN}>One gear sets the clock</Label>
        <Label x={160} y={420} start={w(5, 'count')} center={false} w={880} size={60} weight={800}>count its turns, test the rest</Label>
      </Win>
      <Chime start={end5} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const f = useCurrentFrame();
  const g15 = ease(f, L5, 12) * (1 - ease(f, L6, 6));
  return (
    <>
      <ChoiceRow x={60} y={150} size={52} glow={[[0, RED, w(0, 'twenty-one'), L2], [4, RED, w(1, 'four'), L4], [1, RED, w(3, 'thirty'), L6], [3, RED, w(5, 'sixty'), INF]]} />
      {/* trap 1 */}
      <Card x={60} y={270} w={1060} h={300} start={0} end={L2} />
      <Parts x={110} y={310} size={72} end={L2} parts={[{ t: '21', s: w(0, 'twenty-one'), c: RED }, { t: T`= \text{turns of A}`, s: w(0, 'turns') }]} />
      <Parts x={110} y={430} size={72} end={L2} parts={[{ t: T`\text{not seconds!}`, s: w(0, 'seconds'), c: RED }]} />
      {/* trap 2 */}
      <Card x={60} y={270} w={1060} h={510} start={L2} end={L4} />
      <Parts x={110} y={310} size={72} end={L4} parts={[{ t: '210', s: w(1, 'two') }, { t: T`\times 2`, s: w(1, 'by') }, { t: '= 420', s: w(1, 'seconds'), c: RED }]} />
      <Label x={110} y={405} start={w(1, 'seconds', 0, 10)} end={L4} center={false} size={52} color={RED}>teeth × seconds: mixed up</Label>
      <Parts x={110} y={490} size={64} end={L4} parts={[{ t: T`2 \text{ s} = \text{one whole turn}`, s: w(2, 'two') }]} />
      <Parts x={110} y={570} size={64} end={L4} parts={[{ t: T`\text{not one tooth}`, s: w(2, 'not'), c: RED }]} />
      <Parts x={110} y={650} size={72} end={L4} parts={[{ t: T`10 \times`, s: w(2, 'ten') }, { t: T`\text{too long}`, s: w(2, 'too'), c: RED }]} />
      {/* trap 3 */}
      <Card x={60} y={270} w={1060} h={500} start={L4} end={L6} />
      <Parts x={110} y={310} size={60} end={L6} parts={[{ t: T`30 \text{ s}`, s: w(3, 'thirty') }, { t: T`\to 15 \text{ turns}`, s: w(3, 'fifteen') }, { t: T`\to 150 \text{ teeth}`, s: w(3, 'or') }]} />
      <Parts x={110} y={440} size={84} end={L6} parts={[{ t: T`\dfrac{150}{14}`, s: w(4, 'over') }, { t: <X s={80} />, s: w(4, 'whole') }]} />
      <Parts x={110} y={650} size={64} end={L6} parts={[{ t: T`\text{not whole}`, s: w(4, 'whole'), c: RED }]} />
      <Label x={1500} y={650} start={w(4, 'stuck')} end={L6} size={52} color={RED}>B's mark is stuck</Label>
      <Gears px={1500} py={420} s={0.6} a={15} opacity={g15} />
      {/* trap 4 */}
      <Card x={60} y={270} w={1060} h={540} start={L6} />
      <Parts x={110} y={310} size={60} parts={[{ t: T`60 \text{ s}`, s: w(5, 'sixty') }, { t: T`\to 30 \text{ turns}`, s: w(5, 'thirty') }, { t: T`\to 300 \text{ teeth}`, s: w(5, 'three') }]} />
      <Parts x={110} y={430} size={64} parts={[{ t: T`\text{not a multiple}`, s: w(5, 'not'), c: RED }]} />
      <Parts x={110} y={540} size={72} parts={[{ t: T`300 \div 14`, s: w(5, 'fourteen') }, { t: <X s={70} />, s: w(5, 'fourteen', 0, 8) }]} />
      <Parts x={110} y={650} size={72} parts={[{ t: T`300 \div 21`, s: w(5, 'twenty-one') }, { t: <X s={70} />, s: w(5, 'twenty-one', 0, 8) }]} />
      <Gears px={1500} py={420} s={0.6} a={30} opacity={ease(f, L6, 10)} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  return (
    <>
      <Chip x={960} y={150} center start={6} end={L2} color={GRN} size={64}>Your turn!</Chip>
      <Parts x={960} y={130} center size={64} parts={[{ t: T`\text{A turns once every}`, s: w(1, 'turns') }, { t: T`4 \text{ seconds.}`, s: w(1, 'four') }]} />
      <Parts x={960} y={230} center size={64} parts={[{ t: T`\text{When are all marks home?}`, s: w(1, 'when') }]} />
      <Gears gs={VAR} px={960} py={600} s={0.9} a={0} tag="num" tagAt={[w(0, 'six'), w(0, 'fifteen'), w(0, 'ten')]} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Parts x={60} y={260} size={60} parts={[{ t: T`\text{A turns once every } 4 \text{ seconds.}`, s: 0 }]} />
    <Parts x={60} y={350} size={60} parts={[{ t: T`\text{When are all marks home?}`, s: 0 }]} />
    <Gears gs={VAR} px={680} py={640} s={0.75} a={0} tag="num" tagAt={[0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const end = lineEnd(scene, 3);
  const a = rp(f, [L3, L4 + 4], [0.5, 5], true);
  const home = L4 + 4;
  return (
    <>
      <Gears gs={VAR} px={1500} py={400} s={0.75} a={a} tag="num" tagAt={[0, 0, 0]} okAt={[home, home, home]} />
      <Win from={0} to={L3}>
        <Parts x={100} y={180} size={64} parts={[{ t: '6 =', s: w(0, 'six') }, { t: P2(2), s: w(0, 'two') }, { t: T`\times`, s: w(0, 'times') }, { t: P3(3), s: w(0, 'three') }]} />
        <Parts x={100} y={290} size={64} parts={[{ t: '15 =', s: w(0, 'fifteen') }, { t: P3(3), s: w(0, 'three', 1) }, { t: T`\times`, s: w(0, 'times', 1) }, { t: P5(5), s: w(0, 'five') }]} />
        <Parts x={100} y={400} size={64} parts={[{ t: '10 =', s: w(0, 'ten') }, { t: P2(2), s: w(0, 'two', 1) }, { t: T`\times`, s: w(0, 'times', 2) }, { t: P5(5), s: w(0, 'five', 1) }]} />
        <Parts x={100} y={540} size={72} parts={[{ t: P2(2), s: w(1, 'two') }, { t: T`\times`, s: w(1, 'times') }, { t: P3(3), s: w(1, 'three') }, { t: T`\times`, s: w(1, 'times', 1) }, { t: P5(5), s: w(1, 'five') }]} />
        <Parts x={100} y={660} size={72} parts={[{ t: '= 30', s: w(1, 'thirty') }, { t: T`\text{teeth}`, s: w(1, 'teeth') }]} />
      </Win>
      <Win from={L3} to={INF}>
        <Parts x={100} y={200} size={64} parts={[{ t: T`30 \div 6`, s: w(2, 'thirty') }, { t: '= 5', s: w(2, 'five') }, { t: T`\text{turns of A}`, s: w(2, 'turns') }]} />
        <Parts x={100} y={320} size={64} parts={[{ t: T`5 \times 4 \text{ s}`, s: w(2, 'four') }]} />
        <Parts x={100} y={450} size={120} color={OK} parts={[{ t: T`20 \text{ seconds}`, s: L4 + 2 }]} />
        <Confetti x={600} y={540} start={end} seed={20} />
      </Win>
      <Parts x={1230} y={650} size={56} parts={[{ t: T`\text{B: } 2 \text{ turns}`, s: w(4, 'two') }, { t: <OKM s={56} />, s: w(4, 'turns') }]} />
      <Parts x={1230} y={740} size={56} parts={[{ t: T`\text{C: } 3 \text{ turns}`, s: w(4, 'three') }, { t: <OKM s={56} />, s: w(4, 'three', 0, 14) }]} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  return (
    <>
      <Gears px={1500} py={470} s={0.55} a={0.3 + (0.2 * f) / 30} tag="num" tagAt={[0, 0, 0]} />
      <Card x={80} y={170} w={1060} h={340} start={w(0, 'every')} color={GRN} />
      <Label x={130} y={205} start={w(0, 'every')} center={false} w={960} size={58} weight={900} color={GRN}>Same teeth pass every gear</Label>
      <Label x={130} y={300} start={w(0, 'find')} center={false} w={960} size={58} weight={800}>→ smallest common multiple of the tooth counts</Label>
      <Card x={80} y={550} w={1060} h={250} start={w(1, 'divide')} color={VIO} />
      <Label x={130} y={585} start={w(1, 'divide')} center={false} w={960} size={58} weight={800} color={VIO}>÷ one gear's teeth → turns</Label>
      <Label x={130} y={680} start={w(1, 'turn')} center={false} w={960} size={58} weight={800} color={VIO}>→ time</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Spin some gears, and watch the marks come home!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-teeth': Teeth,
  'sol1-multiple': Multiple,
  'sol1-time': Time,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): three gears, marks not home. No answer, no choices.
export const Thumb: React.FC = () => {
  const ph = phasesOf(MAIN);
  void ph;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['All Marks', <span key="u" style={{ color: RED }}>Home?</span>]}>
      <svg width={860} height={440} viewBox="240 180 1120 570">
        <GearBodies gs={MAIN} a={0.875} f={0} markW={1.9} />
        {MAIN.map((g) => (
          <g key={g.L}>
            <circle cx={g.x} cy={GY} r={58} fill="#fff" stroke={g.col} strokeWidth={9} />
            <text x={g.x} y={GY + 32} fontSize={92} fontWeight={900} textAnchor="middle" fill={g.col}>{g.L}</text>
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
