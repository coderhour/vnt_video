import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-marked-teeth-hundred-turns';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // small gear
const VIO = C.violet; // big gear
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const GREY = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase (tokens; hyphens split) in line i; throws when it is not there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0, skip = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const rp = (f: number, xs: number[], ys: number[], ez = false) =>
  interpolate(f, xs, ys, { ...clamp, ...(ez ? { easing: Easing.inOut(Easing.quad) } : {}) });
/** Skips: from `start` to `end` the tooth count rolls evenly from a to b (at most 1/5 tooth a frame); at a start only the marks jump (whole teeth, so the rims look the same). */
type Skip = [number, number, number, number]; // start, end, a, b
const roll = (f: number, xs: Skip[]) => xs.reduce((n, [s, e, a, b]) => (f >= s ? interpolate(f, [s, e], [a, b], clamp) : n), 0);
/** The marks fade out and in around the start of each skip. */
const skipFade = (f: number, starts: number[]) => Math.min(1, ...starts.map((s) => Math.abs(f - s) / 7));
const spread = (n: number, a: number, b: number) => Array.from({ length: n }, (_, k) => Math.round(a + ((b - a) * k) / Math.max(1, n - 1)));

// ---------- the gears: real meshing teeth, 8 px (variant 9 px) of radius per tooth ----------
type GDef = { n: number; x: number; col: string };
type GSet = { gs: [GDef, GDef]; u: number };
const GY = 450;
const MAINS: GSet = { u: 8, gs: [{ n: 18, x: 624, col: GRN }, { n: 42, x: 1104, col: VIO }] };
const VARS: GSet = { u: 9, gs: [{ n: 24, x: 690, col: GRN }, { n: 30, x: 1176, col: VIO }] };
const anchorOf = (S: GSet) => (S.gs[0].x - S.u * S.gs[0].n + S.gs[1].x + S.u * S.gs[1].n) / 2;
/** Tooth 0 of the small gear sits on the contact point; the big gear's tooth 0 is half a tooth off it, so the two marks touch side by side. */
const phaseOf = (S: GSet, i: number) => (i === 0 ? 0 : Math.PI + Math.PI / S.gs[1].n);
const toothPts = (n: number, r: number, ph: number, k: number): [number, number][] => {
  const h = Math.PI / n;
  const th = ph + (2 * Math.PI * k) / n;
  return [[th - 0.62 * h, r - 16], [th - 0.28 * h, r + 12], [th + 0.28 * h, r + 12], [th + 0.62 * h, r - 16]];
};
/** The marked tooth, painted a little way into the gear so it still reads when the figure is small. */
const markPts = (n: number, r: number, ph: number, depth: number): [number, number][] => {
  const t = toothPts(n, r, ph, 0);
  return [[t[0][0], r - depth], ...t, [t[3][0], r - depth]];
};
const xy = ([a, r]: [number, number]) => `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;
const bodyPath = (n: number, r: number, ph: number) => {
  let d = '';
  for (let k = 0; k < n; k++) toothPts(n, r, ph, k).forEach((p) => (d += `${d === '' ? 'M' : 'L'}${xy(p)} `));
  return `${d}Z`;
};

/** a = turns of the small gear; the big gear turns the other way, n0/n1 as fast. */
const GearBodies: React.FC<{ S: GSet; a: number; f: number; pulse?: [number, number][]; halo?: [number, number, number][]; depth?: number; markO?: number }> = ({ S, a, f, pulse = [], halo = [], depth = 34, markO = 1 }) => (
  <>
    {S.gs.map((g, i) => {
      const r = S.u * g.n;
      const rot = (i === 0 ? 1 : -1) * a * 360 * (S.gs[0].n / g.n);
      const ph = phaseOf(S, i);
      const pl = pulse.find(([s, e]) => f >= s && f < e);
      const pv = pl ? Math.sin((Math.PI * (f - pl[0])) / (pl[1] - pl[0])) : 0;
      return (
        <g key={i} transform={`translate(${g.x} ${GY})`}>
          <g transform={`rotate(${rot})`}>
            <path d={bodyPath(g.n, r, ph)} fill={`${g.col}33`} stroke={g.col} strokeWidth={5} strokeLinejoin="round" />
            <polygon points={markPts(g.n, r, ph, depth).map(xy).join(' ')} fill={RED} stroke={RED} strokeWidth={5} strokeLinejoin="round" opacity={markO} />
            {pv > 0.02 && <circle cx={r * Math.cos(ph)} cy={r * Math.sin(ph)} r={30 + 26 * pv} fill="none" stroke={RED} strokeWidth={9} opacity={pv} />}
          </g>
          <circle r={Math.max(24, r * 0.3)} fill="#fff" stroke={g.col} strokeWidth={5} />
          {halo.filter((h) => h[0] === i && f >= h[1] - 2 && f < h[2]).map((h, j) => {
            const o = ease(f, h[1], 8) * (1 - ease(f, h[2] - 10, 10)) * (0.55 + 0.35 * Math.sin((f - h[1]) / 5));
            return <circle key={j} r={r + 22} fill="none" stroke={g.col} strokeWidth={14} opacity={o} />;
          })}
        </g>
      );
    })}
  </>
);

type GearsProps = { S?: GSet; px: number; py: number; s: number; a: number; tag?: boolean; tagAt?: [number, number]; pulse?: [number, number][]; ring?: [number, number][]; halo?: [number, number, number][]; opacity?: number; markO?: number };
/** The shared figure. (px, py) = where the middle of the row lands on screen; the tooth counts are drawn at screen size (>= 48 px). */
const Gears: React.FC<GearsProps> = ({ S = MAINS, px, py, s, a, tag = false, tagAt = [0, 0], pulse, ring = [], halo, opacity = 1, markO }) => {
  const f = useCurrentFrame();
  if (opacity <= 0.001) return null;
  const anch = anchorOf(S);
  const cx = S.gs[0].x + S.u * S.gs[0].n;
  const rg = ring.find(([st, en]) => f >= st && f < en);
  const rv = rg ? ease(f, rg[0], 8) * (1 - ease(f, rg[1] - 10, 10)) : 0;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity }}>
      <g transform={`translate(${px} ${py}) scale(${s}) translate(${-anch} ${-GY})`}>
        <GearBodies S={S} a={a} f={f} pulse={pulse} halo={halo} markO={markO} />
        {rv > 0.02 && <circle cx={cx} cy={GY - 12} r={60} fill="none" stroke={RED} strokeWidth={9 / Math.max(0.4, s)} opacity={rv} />}
      </g>
      {tag && S.gs.map((g, i) => {
        const tg = f >= tagAt[i] ? ease(f, tagAt[i], 8) : 0;
        return tg > 0 ? (
          <text key={i} x={px + s * (g.x - anch)} y={py + s * S.u * g.n + 56} fontSize={52} fontWeight={900} textAnchor="middle" fill={g.col} opacity={tg}>{g.n}</text>
        ) : null;
      })}
    </svg>
  );
};

// ---------- building blocks ----------
type PartDef = { t: string | React.ReactNode; s: number; c?: string };
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const Parts: React.FC<{ x: number; y: number; parts: PartDef[]; size?: number; center?: boolean; color?: string; end?: number }> = ({ x, y, parts, size = 60, center = false, color = INK, end = INF }) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p.s));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map((p, i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, p.s, 8), transform: `translateY(${(1 - ease(f, p.s, 10)) * 14}px)`, fontSize: Math.max(56, size), fontWeight: 800, color: p.c ?? color }}>
          {typeof p.t === 'string' ? <Tex tex={p.t} size={Math.max(56, size)} color={p.c ?? color} /> : p.t}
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
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = INK, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <span style={{ fontSize: size * 0.46, lineHeight: 1 }}>{value}</span>
      <span style={{ fontSize: 48, lineHeight: 1.1 }}>times</span>
    </div>
  );
};

const Strike: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  const on = f >= a;
  return <span style={{ color: on ? RED : INK, textDecoration: on ? 'line-through' : 'none', textDecorationThickness: 6, marginRight: 16 }}>{children}</span>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const OKM: React.FC<{ s?: number }> = ({ s = 60 }) => <span style={{ color: OK, fontSize: s, fontWeight: 900 }}>✓</span>;
const XM: React.FC<{ s?: number }> = ({ s = 60 }) => <span style={{ color: RED, fontSize: s, fontWeight: 900 }}>✗</span>;

/** A bar of equal groups: each block shows at its own frame, an optional left-over stub and a dashed outline for the whole length. */
const Blocks: React.FC<{ x0: number; y: number; u: number; sz: number; starts: number[]; h?: number; total?: [number, number]; stub?: [number, number, string]; flash?: [number, number]; end?: number }> = ({
  x0, y, u, sz, starts, h = 90, total, stub, flash, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const fl = flash && f >= flash[0] && f < flash[1] ? Math.sin((Math.PI * (f - flash[0])) / (flash[1] - flash[0])) : 0;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {total && f >= total[1] && (
        <div style={{ position: 'absolute', left: x0, top: y - 6, width: total[0] * u, height: h + 12, boxSizing: 'border-box', border: `4px dashed ${GREY}`, borderRadius: 18, opacity: ease(f, total[1], 10) }} />
      )}
      {starts.map((st, k) => f >= st && (
        <div key={k} style={{ position: 'absolute', left: x0 + k * sz * u + 3, top: y, width: sz * u - 6, height: h, boxSizing: 'border-box', borderRadius: 14, background: k % 2 ? '#9a86ff' : VIO, border: '4px solid #fff', transform: `scale(${Math.min(1.04, pop(f, st))})`, boxShadow: fl > 0.02 ? `0 0 ${34 * fl}px ${OK}` : 'none' }} />
      ))}
      {stub && f >= stub[1] && (
        <div style={{ position: 'absolute', left: x0 + starts.length * sz * u + 3, top: y, width: stub[0] * u - 6, height: h, boxSizing: 'border-box', borderRadius: 12, background: stub[2], border: '4px solid #fff', transform: `scale(${Math.min(1.04, pop(f, stub[1]))})` }} />
      )}
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const lt = (c: string, s: string) => <span style={{ color: c, fontWeight: 900 }}>{s}</span>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{children}</span></Mark>);
const CardBox: React.FC<{ x: number; y: number; w: number; sz: number; children: React.ReactNode }> = ({ x, y, w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => (
  <CardBox x={x} y={y} w={w} sz={sz}>
    {mk(m1, <>A gear with {lt(GRN, '18')} teeth touches a gear with {lt(VIO, '42')} teeth.</>)}{' '}
    {mk(m2, <>A marked tooth on each gear is touching the other marked tooth now.</>)} How many times do the marked teeth {mk(m3, 'touch again')} while the small gear makes its next {mk(m4, '100 turns')}?
  </CardBox>
);
const VCard: React.FC<{ x: number; y: number; w: number; sz?: number }> = ({ x, y, w, sz = 48 }) => (
  <CardBox x={x} y={y} w={w} sz={sz}>
    Your turn! A gear with {lt(GRN, '24')} teeth touches a gear with {lt(VIO, '30')} teeth. Their marked teeth are touching now. How many times do they touch again while the small gear makes its next 48 turns?
  </CardBox>
);
const CHOICES = ['7', '14', '15', '18', '42'];
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
type ChoiceProps = { x: number; y: number; size: number; lit?: number[]; dim?: boolean; glow?: [number, number, number, number][]; tickAt?: number; end?: number };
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
        const ticked = i === 1 && f >= tickAt;
        const tp = ticked ? pop(f, tickAt) : 1;
        const bg = ticked ? OK : g ? '#fdecec' : C.card;
        const fg = ticked ? '#fff' : g ? RED : INK;
        const bd = ticked ? OK : g ? RED : p > 0.05 ? VIO : 'transparent';
        return (
          <div key={i} style={{ background: bg, color: fg, border: `4px solid ${bd}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: on ? 1 : 0.5, transform: `scale(${(1 + 0.12 * p) * (ticked ? tp : 1)})`, whiteSpace: 'nowrap' }}>
            {LETTERS[i]} {c}{ticked ? ' ✓' : ''}{g ? ' ✗' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const touch = wf(scene, 0, 'touching');
  const go = wf(scene, 0, 'often');
  const a = rp(f, [go, scene.frames - 6], [0, 0.14], true);
  return (
    <>
      <Gears px={960} py={540} s={0.85} a={a} ring={[[touch - 10, go + 14]]} />
      <Label x={960} y={105} start={wf(scene, 0, 'two')} size={80} weight={900}>Touching now. Again when?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const n18 = wf(scene, 1, 'eighteen');
  const n42 = wf(scene, 1, 'forty');
  const mt = wf(scene, 2, 'touching');
  const lit = [wf(scene, 4, 'seven'), wf(scene, 4, 'fourteen'), wf(scene, 4, 'fifteen'), wf(scene, 4, 'eighteen'), wf(scene, 4, 'forty')];
  return (
    <>
      <Gears px={960 + (250 - 960) * k} py={540 + (470 - 540) * k} s={0.85 - 0.43 * k} a={0.14 * (1 - ease(f, 0, 40))} tag tagAt={[n18, n42]} halo={[[0, n18, n18 + 50], [1, n42, n42 + 50]]}
        ring={[[wf(scene, 2, 'marked'), mt - 8], [mt - 6, mt + 50]]} />
      <QCard x={500} y={120} w={1360} m1={wf(scene, 1, 'gear')} m2={wf(scene, 2, 'each')} m3={wf(scene, 3, 'touch')} m4={wf(scene, 3, 'hundred')} />
      <ChoiceRow x={500} y={640} size={54} dim lit={lit} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const both = wf(scene, 0, 'both');
  const now = wf(scene, 1, 'touch');
  return (
    <>
      <QCard x={60} y={120} w={1290} />
      <ChoiceRow x={60} y={545} size={52} />
      <Gears px={1620} py={290} s={0.4} a={0} tag tagAt={[0, 0]} ring={[[now, now + 120]]} />
      <Chip x={60} y={690} start={both} color={GRN} soft size={48}>small gear: whole turn</Chip>
      <Chip x={690} y={690} start={wf(scene, 0, 'finish')} color={VIO} soft size={48}>big gear: whole turn</Chip>
      <Chip x={1270} y={694} start={wf(scene, 0, 'same')} color={OK} size={48}>same moment</Chip>
      <Chip x={1590} y={510} center start={now} color={GREY} size={52}>now: not counted</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1290} />
    <ChoiceRow x={60} y={560} size={52} />
    <Gears px={1150} py={700} s={0.3} a={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- sol1-repeat ----------
const Repeat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const e18 = w(1, 'eighteen'), e42 = w(1, 'forty');
  const t126 = w(4, 'hundred');
  const a = roll(f, [[w(0, 'tooth'), L2, 0, 9], [L2, e18, 9, 18], [e18, lineEnd(scene, 1), 18, 42], [t126, w(4, 'meet'), 108, 126]]) / 18;
  const cnt = Math.round(18 * Math.min(a, 0.5));
  return (
    <>
      <Gears px={1560} py={430} s={0.5} a={a} tag tagAt={[0, 0]} markO={skipFade(f, [t126])} />
      <Label x={1560} y={700} start={t126} size={56}>skip to 126 teeth</Label>
      <Win from={0} to={L2}>
        <Label x={100} y={300} start={w(0, 'both')} center={false} size={64} color={GRN}>small gear: {cnt} teeth</Label>
        <Label x={100} y={400} start={w(0, 'both')} center={false} size={64} color={VIO}>big gear: {cnt} teeth</Label>
        <Label x={100} y={180} start={w(0, 'same')} center={false} size={64} weight={900}>same number of teeth pass by</Label>
      </Win>
      <Win from={L2} to={L4}>
        <Parts x={100} y={160} size={64} color={GRN} parts={[{ t: T`\text{small: mark every } 18 \text{ teeth}`, s: e18 - 6 }]} />
        <Parts x={100} y={260} size={64} color={VIO} parts={[{ t: T`\text{big: mark every } 42 \text{ teeth}`, s: e42 - 6 }]} />
        <Parts x={100} y={400} size={60} parts={[{ t: T`\text{common multiple of } 18 \text{ and } 42`, s: w(2, 'common') }]} />
        <Parts x={100} y={500} size={60} parts={[{ t: T`\text{the smallest one?}`, s: w(2, "let's"), c: VIO }]} />
      </Win>
      <Win from={L4} to={INF}>
        <Parts x={100} y={190} size={64} parts={[{ t: T`\text{multiples of } 42:`, s: w(3, 'count') }, { t: <Strike at={w(3, 'aren\'t')}>42</Strike>, s: w(3, 'forty', 0) }, { t: <Strike at={w(3, 'aren\'t')}>84</Strike>, s: w(3, 'eighty') }, { t: '126', s: w(4, 'hundred'), c: OK }]} />
        <Parts x={100} y={330} size={80} parts={[{ t: '126 =', s: w(4, 'hundred') }, { t: T`7 \times 18`, s: w(4, 'seven') }, { t: <OKM s={72} />, s: w(4, 'eighteen') }]} />
        <Chip x={100} y={500} start={w(4, 'every')} color={VIO} size={60}>meet every 126 teeth</Chip>
        <div style={{ position: 'absolute', left: 100, top: 640, width: 1000, height: 100, boxSizing: 'border-box', borderRadius: 18, background: VIO, border: '4px solid #fff', opacity: ease(f, w(4, 'every'), 10), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: '#fff' }}>126 teeth</div>
      </Win>
    </>
  );
};

// ---------- sol1-total ----------
const Total: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const U = 0.94, X0 = 100;
  const s10 = spread(10, w(1, 'ten'), w(1, 'thousand')); // blocks 1-10
  const s4 = spread(4, w(2, 'four'), w(2, 'five', 1)); // blocks 11-14
  const answer = w(4, 'fourteen');
  return (
    <>
      <Parts x={100} y={125} size={60} parts={[{ t: '100', s: w(0, 'hundred') }, { t: T`\times\,18`, s: w(0, 'eighteen') }, { t: '= 1800', s: w(0, 'thousand') }]} />
      <Parts x={100} y={205} size={60} parts={[{ t: T`10 \times 126`, s: w(1, 'ten') }, { t: '= 1260', s: w(1, 'thousand') }]} />
      <Parts x={100} y={285} size={60} parts={[{ t: T`1800 - 1260`, s: w(2, 'leaves') }, { t: '= 540', s: w(2, 'five') }]} />
      <Parts x={100} y={365} size={60} parts={[{ t: T`4 \times 126`, s: w(2, 'four') }, { t: '= 504', s: w(2, 'four', 1) }]} />
      <Parts x={100} y={445} size={60} parts={[{ t: T`540 - 504`, s: w(3, 'thirty') }, { t: '= 36', s: w(3, 'six') }]} />
      <Blocks x0={X0} y={609} u={U} sz={126} starts={[...s10, ...s4]} total={[1800, w(0, 'thousand')]} stub={[36, w(3, 'six'), GREY]} flash={[answer, answer + 30]} />
      <Label x={X0 + 700} y={533} start={w(1, 'ten')} size={48} color={VIO}>groups of 126</Label>
      <Badge x={1550} y={330} value="14" start={answer} size={260} />
      <ChoiceRow x={100} y={722} size={50} tickAt={answer} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L7 = at(scene, 6);
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const six = (n: number, x0: number, y: number, col: string, st: number) => Array.from({ length: n }, (_, k) => (
    <div key={k} style={{ position: 'absolute', left: x0 + k * 106, top: y, width: 98, height: 72, boxSizing: 'border-box', borderRadius: 14, background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, st + k * 4, 6), transform: `scale(${Math.min(1.05, pop(f, st + k * 4))})` }}>6</div>
  ));
  const cell = (n: number, per: number, x0: number, y: number, col: string, st: number) => (
    <div style={{ position: 'absolute', left: x0, top: y, width: 21 * 56 * Math.min(1, ease(f, st, 40)), height: 60, overflow: 'hidden', whiteSpace: 'nowrap' }}>
      {Array.from({ length: n }, (_, k) => <div key={k} style={{ position: 'absolute', left: k * 56, top: 0, width: 52, height: 60, borderRadius: 10, background: col, opacity: Math.floor(k / per) % 2 ? 0.6 : 1 }} />)}
    </div>
  );
  const U7 = 17;
  const s14 = spread(14, w(4, 'hundred'), w(4, 'fourteen'));
  return (
    <>
      <Win from={0} to={L5}>
        <Label x={100} y={130} start={w(0, 'count')} center={false} size={64} weight={900} color={GRN}>count turns of the small gear</Label>
      </Win>
      <Gears px={1590} py={430} s={0.5} a={f / 100} tag tagAt={[0, 0]} opacity={1 - ease(f, L3 - 10, 10)} />
      <Win from={L2} to={L5}>
        <Parts x={100} y={218} size={64} parts={[{ t: '18 =', s: w(1, 'eighteen', 1) }, { t: T`3 \times 6`, s: w(1, 'three') }]} />
        {six(3, 520, 226, GRN, w(1, 'three'))}
        <Parts x={100} y={308} size={64} parts={[{ t: '42 =', s: w(1, 'forty', 1) }, { t: T`7 \times 6`, s: w(1, 'seven') }]} />
        {six(7, 520, 316, VIO, w(1, 'seven'))}
      </Win>
      <Win from={L3} to={L5}>
        <Label x={100} y={414} start={w(2, 'seven')} center={false} size={52} color={GRN}>7 small turns</Label>
        {cell(21, 3, 100, 482, GRN, w(2, 'seven'))}
        <Label x={100} y={564} start={w(2, 'three')} center={false} size={52} color={VIO}>3 big turns</Label>
        {cell(21, 7, 100, 632, VIO, w(2, 'three'))}
        <Label x={1330} y={550} start={w(2, 'twenty')} center={false} size={60} weight={900}>21 sixes each</Label>
      </Win>
      <Win from={L4} to={L5}>
        <Parts x={100} y={730} size={56} parts={[{ t: T`3 \text{ and } 7: \text{ no shared factor above } 1`, s: w(3, 'factor') }, { t: <OKM s={64} />, s: w(3, 'works') }]} end={L5} />
      </Win>
      <Win from={L5} to={L7}>
        <Label x={960} y={140} start={w(4, 'every')} size={64} weight={900} color={GRN}>meet every 7 small turns</Label>
        <Blocks x0={100} y={260} u={U7} sz={7} starts={s14} total={[100, w(4, 'hundred')]} stub={[2, w(5, 'two'), GREY]} flash={[w(5, 'fourteen'), w(5, 'fourteen') + 30]} />
        <Label x={960} y={370} start={w(4, 'hundred')} size={56} color={C.muted}>100 small turns</Label>
        <Parts x={100} y={470} size={72} parts={[{ t: '100 =', s: w(4, 'hundred') }, { t: T`14 \times 7`, s: w(4, 'fourteen') }, { t: T`+\,2`, s: w(4, 'two') }]} />
        <Label x={980} y={700} start={w(5, 'two')} center={false} size={56} color={GREY}>2 extra turns: no meeting</Label>
        <Badge x={1500} y={530} value="14" start={w(5, 'fourteen')} size={240} />
      </Win>
      <Win from={L7} to={INF}>
        <Card x={100} y={230} w={1500} h={340} start={L7} color={GRN} />
        <Label x={160} y={270} start={w(6, 'pick')} center={false} w={1400} size={64} weight={900} color={GRN}>The question counts turns?</Label>
        <Label x={160} y={410} start={w(6, 'counts', 0)} center={false} w={1400} size={64} weight={800}>Count turns, not teeth.</Label>
      </Win>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const s14 = spread(14, 6, 40);
  return (
    <>
      <ChoiceRow x={60} y={150} size={52} glow={[[2, 0, w(0, 'fifteen'), L3], [0, 0, L3, L4], [4, 0, L4, L6], [3, 0, L6, INF]]} />
      {/* C 15, rounded up */}
      <Card x={60} y={270} w={1800} h={400} start={0} end={L2} />
      <Label x={110} y={300} start={w(0, 'rounded')} end={L2} center={false} size={64} weight={900} color={RED}>15: rounded up</Label>
      <Blocks x0={110} y={420} u={16} sz={7} starts={s14} stub={[2, w(0, 'two'), RED]} end={L2} />
      <Label x={1390} y={530} start={w(0, 'two')} end={L2} center={false} size={52} color={RED}>2 extra turns</Label>
      {/* C 15, counted the start */}
      <Card x={60} y={270} w={1800} h={380} start={L2} end={L3} />
      <Parts x={110} y={310} size={80} end={L3} parts={[{ t: T`\textcolor{#ef4343}{1} + 14 = 15`, s: w(1, 'fifteen') }]} />
      <Label x={110} y={450} start={w(1, 'touch')} end={L3} center={false} size={56} color={RED}>the red 1 is the start touch</Label>
      <Label x={110} y={540} start={w(1, 'start')} end={L3} center={false} size={56} color={RED}>it is not "again"</Label>
      {/* A 7 */}
      <Card x={60} y={270} w={1800} h={460} start={L3} end={L4} />
      <Parts x={110} y={310} size={72} end={L4} parts={[{ t: T`7 \text{ small turns}`, s: w(2, 'seven') }]} />
      <Parts x={110} y={430} size={64} end={L4} parts={[{ t: T`\text{from one meeting to the next}`, s: w(2, 'from') }]} />
      <Parts x={110} y={560} size={64} end={L4} parts={[{ t: T`\text{not the number of meetings}`, s: w(2, 'not'), c: RED }]} />
      {/* E 42 */}
      <Card x={60} y={270} w={1200} h={470} start={L4} end={L6} />
      <Parts x={110} y={310} size={64} end={L6} parts={[{ t: T`1800 \div 42 \to 42 \text{ full big turns}`, s: w(3, 'forty') }]} />
      <Parts x={110} y={430} size={64} end={L6} parts={[{ t: T`\text{its mark: back } 42 \text{ times}`, s: w(3, 'forty', 1) }]} />
      <Parts x={110} y={570} size={64} end={L6} parts={[{ t: T`\text{small mark: somewhere else}`, s: w(4, 'somewhere'), c: RED }]} />
      <Gears px={1560} py={500} s={0.5} a={7 / 3} opacity={ease(f, L5, 12) * (1 - ease(f, L6, 6))} pulse={[[L5 + 6, L5 + 50]]} />
      {/* D 18 */}
      <Card x={60} y={270} w={1800} h={470} start={L6} />
      <Parts x={110} y={310} size={64} parts={[{ t: T`18 = \text{teeth on the small gear}`, s: w(5, 'eighteen') }]} />
      <Parts x={110} y={430} size={72} parts={[{ t: T`18 \text{ meetings:}`, s: w(5, 'eighteen', 1) }, { t: T`18 \times 7 = 126 \text{ turns}`, s: w(5, 'hundred') }]} />
      <Parts x={110} y={570} size={72} parts={[{ t: T`\text{more than } 100 \text{ turns}`, s: w(5, 'not'), c: RED }]} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard x={110} y={130} w={1700} />
    <Gears S={VARS} px={960} py={600} s={0.55} a={0} tag tagAt={[wf(scene, 0, 'twenty'), wf(scene, 0, 'thirty')]} ring={[[wf(scene, 0, 'touching'), wf(scene, 0, 'touching') + 70]]} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={130} w={1290} />
    <Gears S={VARS} px={820} py={640} s={0.45} a={0} tag tagAt={[0, 0]} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const a = roll(f, [[L2, w(1, 'teeth'), 96, 120]]) / 24;
  const U = 30;
  const s9 = spread(9, w(3, 'count', 0, 6), lineEnd(scene, 3) - 6);
  const ans = w(4, 'nine');
  return (
    <>
      <Gears S={VARS} px={1600} py={430} s={0.45} a={a} tag tagAt={[0, 0]} opacity={1 - ease(f, L4, 10)} markO={skipFade(f, [L2])} />
      <Label x={1600} y={650} start={w(1, 'five')} end={L4} size={48}>skip to small turn 5</Label>
      <Win from={0} to={L4}>
        <Parts x={100} y={160} size={64} parts={[{ t: '24 =', s: w(0, 'twenty') }, { t: T`4 \times 6`, s: w(0, 'four', 1) }]} />
        <Parts x={100} y={255} size={64} parts={[{ t: '30 =', s: w(0, 'thirty') }, { t: T`5 \times 6`, s: w(0, 'five') }]} />
      </Win>
      <Win from={L2} to={L4}>
        <Parts x={100} y={380} size={60} parts={[{ t: T`5 \text{ small turns: } 5 \times 24 = 120`, s: w(1, 'five') }]} />
        <Parts x={100} y={475} size={60} parts={[{ t: T`4 \text{ big turns: } 4 \times 30 = 120`, s: w(1, 'four') }]} />
      </Win>
      <Win from={L3} to={L4}>
        <Parts x={100} y={592} size={56} parts={[{ t: T`4 \text{ and } 5: \text{ no shared factor above } 1`, s: w(2, 'factor') }]} />
        <Chip x={100} y={700} start={w(2, 'every')} color={GRN} soft size={56}>every 5 small turns</Chip>
      </Win>
      <Win from={L4} to={INF}>
        <Label x={960} y={150} start={w(3, 'count')} size={64} weight={900} color={GRN}>full fives in 48 turns</Label>
        <Blocks x0={120} y={300} u={U} sz={5} starts={s9} total={[48, w(3, 'forty')]} stub={[3, w(5, 'three'), GREY]} flash={[ans, ans + 30]} />
        <Parts x={120} y={470} size={72} parts={[{ t: T`9 \times 5`, s: w(5, 'nine') }, { t: '= 45', s: w(5, 'forty') }]} />
        <Label x={120} y={590} start={w(5, 'three')} center={false} size={56} color={GREY}>3 turns left: no meeting</Label>
        <Badge x={1520} y={600} value="9" start={ans} size={240} />
      </Win>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  return (
    <>
      <Gears px={1520} py={450} s={0.55} a={0.3 + (0.2 * f) / 30} tag tagAt={[0, 0]} />
      <Card x={80} y={170} w={1100} h={220} start={w(0, 'marks')} color={GRN} />
      <Label x={130} y={205} start={w(0, 'marks')} center={false} w={1000} size={58} weight={900} color={GRN}>The marks meet at every common multiple of the tooth counts</Label>
      <Card x={80} y={440} w={1100} h={250} start={w(1, 'full')} color={VIO} />
      <Label x={130} y={475} start={w(1, 'full')} center={false} w={1000} size={58} weight={800} color={VIO}>Count full repeats only</Label>
      <Label x={130} y={570} start={w(1, 'don\'t')} center={false} w={1000} size={58} weight={800} color={VIO}>The start doesn't count</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep on turning!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-repeat': Repeat,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the two gears, red teeth a little apart after the start. No answer, no numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Touch', 'Again', <span key="u" style={{ color: RED }}>When?</span>]}>
    <svg width={660} height={470} viewBox="455 95 1010 710">
      <GearBodies S={MAINS} a={0.14} f={0} depth={16} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
