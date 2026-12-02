import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-hollow-cube-paint';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GREY = '#d9d9d9';
const COS = 0.866;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of a spoken word (or the start of a phrase of tokens) in line i; nth = which occurrence. */
const wd = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`"${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- text building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.05, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: w ? 'normal' : 'nowrap', textAlign: w ? 'center' : undefined, lineHeight: 1.15,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '3px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.15, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; op?: (f: number) => number }> = ({ x, y, w, h, start, end = INF, color = RED, op }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (op ? op(f) : 1) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; op?: (f: number) => number; children: React.ReactNode }> = ({ from = 0, to = INF, op, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (op ? op(f) : 1);
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 90 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

// ---------- icons ----------
const Finger: React.FC<{ x: number; y: number; start: number; end?: number; from?: number }> = ({ x, y, start, end = INF, from = 130 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 26);
  return (
    <svg width={60} height={190} viewBox="0 0 60 190" style={{ position: 'absolute', left: x - 30, top: y - 170 - (1 - p) * from, transform: 'rotate(180deg)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <path d="M8 190 V42 a22 22 0 0 1 44 0 V190 Z" fill="#f2c6a0" stroke="#c98f62" strokeWidth={4} />
      <ellipse cx={30} cy={38} rx={11} ry={15} fill="#fbe3d0" />
    </svg>
  );
};

const Brush: React.FC<{ x: number; y: number; size?: number; bob?: boolean }> = ({ x, y, size = 200, bob = false }) => {
  const f = useCurrentFrame();
  const dy = bob ? Math.sin(f / 14) * 12 : 0;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ position: 'absolute', left: x, top: y + dy }}>
      <g transform="rotate(35 100 100)">
        <rect x={88} y={4} width={24} height={92} rx={12} fill="#c08457" />
        <rect x={83} y={92} width={34} height={36} rx={4} fill="#9aa3b5" />
        <path d="M83 128 h34 c0 26 -7 42 -17 56 c-10 -14 -17 -30 -17 -56z" fill={GRN} />
      </g>
    </svg>
  );
};

// ---------- isometric cube figure ----------
type V3 = [number, number, number];
const kindOf = (c: V3, n: number) => c.filter((v) => v === 0 || v === n - 1).length; // 3 corner, 2 edge, 1 face centre, 0 inside
const mkCells = (n: number, minKind = 2): V3[] => {
  const r: V3[] = [];
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) if (kindOf([x, y, z], n) >= minKind) r.push([x, y, z]);
  return r;
};
const CELLS3 = mkCells(3);
const FULL3 = mkCells(3, 0);
const CELLS4 = mkCells(4);
const CORNERS3 = CELLS3.filter((c) => kindOf(c, 3) === 3);
const EDGES3 = CELLS3.filter((c) => kindOf(c, 3) === 2);
const GHOST3: V3[] = [[1, 1, 1], [0, 1, 1], [2, 1, 1], [1, 0, 1], [1, 2, 1], [1, 1, 0], [1, 1, 2]];
const VISGHOST: V3[] = [[1, 1, 2], [2, 1, 1], [1, 2, 1]]; // the three visible face-centre holes
const same = (a: V3, b: V3) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];

const proj = (x: number, y: number, z: number, s: number, cx: number, cy: number): [number, number] => [cx + (x - y) * s * COS, cy + (x + y) * s * 0.5 - z * s];
const NEUF: [string, string, string] = ['#f2f2f2', GREY, '#bfbfbf'];
const TINT_G: [string, string, string] = ['#c9f3e1', '#a9e8cf', '#8fddc0'];
const TINT_V: [string, string, string] = ['#e3dcff', '#cfc4ff', '#bcaeff'];
const PAINT_G: [string, string, string] = [GRN, GRN, GRN];
const PAINT_V: [string, string, string] = [VIO, VIO, VIO];
const GHOSTF: [string, string, string] = ['rgba(123,97,255,0.08)', 'rgba(123,97,255,0.08)', 'rgba(123,97,255,0.08)'];

type St = { stroke?: string; sw?: number; fills?: [string, string, string]; op?: number; dash?: boolean; at?: [number, number, number] };
const FACES: V3[][] = [
  [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]],
  [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]],
  [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]],
];
const CubeG: React.FC<{ X: number; Y: number; s: number; st: St }> = ({ X, Y, s, st }) => {
  const P = (v: V3) => `${X + (v[0] - v[1]) * s * COS},${Y + (v[0] + v[1]) * s * 0.5 - v[2] * s}`;
  return (
    <g opacity={st.op ?? 1}>
      {FACES.map((fc, i) => (
        <polygon key={i} points={fc.map(P).join(' ')} fill={(st.fills ?? NEUF)[i]} stroke={st.stroke ?? '#333'} strokeWidth={st.sw ?? 2} strokeLinejoin="round" strokeDasharray={st.dash ? '10 8' : undefined} />
      ))}
    </g>
  );
};

const exploded = (c: V3, n: number, k: number): V3 => {
  const m = (n - 1) / 2;
  return [c[0] + k * (c[0] - m), c[1] + k * (c[1] - m), c[2] + k * (c[2] - m)];
};
/** Screen centre of cell c at explode k. */
const cen = (c: V3, n: number, k: number, s: number, cx: number, cy: number): [number, number] => {
  const p = exploded(c, n, k);
  return proj(p[0], p[1], p[2], s, cx, cy);
};

const Fig: React.FC<{ cx: number; cy: number; s: number; n?: number; k?: number; cells?: V3[]; style?: (c: V3) => St; ghosts?: V3[]; gstyle?: (c: V3) => St }> = ({
  cx, cy, s, n = 3, k = 0, cells, style, ghosts = [], gstyle,
}) => {
  const cs = (cells ?? (n === 3 ? CELLS3 : CELLS4)).slice().sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]) || a[2] - b[2]);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      {cs.map((c) => {
        const st = style ? style(c) : {};
        const [X, Y] = st.at ? [st.at[0], st.at[1]] : cen(c, n, k, s, cx, cy);
        return <CubeG key={c.join()} X={X} Y={Y} s={st.at ? st.at[2] : s} st={st} />;
      })}
      {ghosts.map((c) => {
        const st = { fills: GHOSTF, dash: true, stroke: VIO, sw: 4, ...(gstyle ? gstyle(c) : {}) };
        const [X, Y] = cen(c, n, k, s, cx, cy);
        return <CubeG key={'g' + c.join()} X={X} Y={Y} s={s} st={st} />;
      })}
    </svg>
  );
};

/** Silhouette hexagon of the whole n-cube (assembled). */
const Hex: React.FC<{ cx: number; cy: number; s: number; n?: number; color: string; sw?: number; dash?: boolean; op?: number; glow?: boolean }> = ({ cx, cy, s, n = 3, color, sw = 6, dash, op = 1, glow }) => {
  const pts = [[0, 0, n], [n, 0, n], [n, 0, 0], [n, n, 0], [0, n, 0], [0, n, n]].map(([x, y, z]) => proj(x, y, z, s, cx, cy).join(',')).join(' ');
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: op }}>
      <polygon points={pts} fill="none" stroke={color} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash ? '16 12' : undefined} style={glow ? { filter: `drop-shadow(0 0 10px ${color})` } : undefined} />
    </svg>
  );
};

// ---------- face net (cross: row of 4 + one above and below the 2nd) ----------
type Sq = 'neu' | 'grn' | 'grey' | 'vio' | 'q' | 'vx' | 'rd';
// index: 0 centre, 1 up, 2 left, 3 right, 4 far right, 5 down
const NETPOS: [number, number][] = [[1, 1], [1, 0], [0, 1], [2, 1], [3, 1], [1, 2]];
const SQ_STYLE: Record<Sq, { bg: string; bd: string; mark?: string; mc?: string }> = {
  neu: { bg: '#eef0f6', bd: '#cfd4e2' },
  grn: { bg: GRN, bd: '#09a56e' },
  grey: { bg: GREY, bd: '#a9afbd', mark: '×', mc: '#666' },
  vio: { bg: VIO, bd: '#5f45e0' },
  q: { bg: '#eef0f6', bd: VIO, mark: '?', mc: VIO },
  vx: { bg: VIO, bd: '#5f45e0' },
  rd: { bg: '#fde8e8', bd: RED, mark: '?', mc: RED },
};
const Net: React.FC<{ x: number; y: number; sq: number; start: number; end?: number; st: Record<number, [number, Sq][]> }> = ({ x, y, sq, start, end = INF, st }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `scale(${0.92 + 0.08 * ease(f, start, 12)})`, transformOrigin: '0 0' }}>
      {NETPOS.map(([cx, cy], i) => {
        let cur: Sq = 'neu';
        let since = -INF;
        for (const [t, v] of st[i] ?? []) if (f >= t) { cur = v; since = t; }
        const d = SQ_STYLE[cur];
        const p = since > -INF ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - since) / 14)) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: cx * sq, top: cy * sq, width: sq, height: sq, boxSizing: 'border-box', background: d.bg, border: `5px solid ${d.bd}`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: sq * 0.62, fontWeight: 900, color: d.mc, transform: `scale(${p})`, zIndex: p > 1 ? 2 : 1 }}>
            {d.mark}
            {cur === 'vx' && <div style={{ position: 'absolute', left: -6, top: sq / 2 - 5, width: sq + 12, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-35deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      A {mk(m1, <Tex tex={T`3 \times 3 \times 3`} size={sz} />)} cube of unit cubes has its center cube and the 6 cubes at the centers of its faces removed. This leaves the {mk(m2, '20')} cubes shown.{' '}
      Every face of the solid {mk(m3, 'that can be touched is painted')}. Then the cubes are {mk(m4, 'pulled apart')}. How many faces of the small cubes are painted in all?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; sz?: number }> = ({ x, y, w, sz = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      Take a <Tex tex={T`4 \times 4 \times 4`} size={sz} /> cube and keep only the cubes along its 12 edges. Paint every face you can touch, then pull it apart. How many faces are painted?
    </div>
  );
};
const CHOICES = ['48', '54', '60', '72', '80'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = wd(scene, 0, 'how');
  return (
    <>
      <Fig cx={960} cy={520} s={90} />
      <Label x={960} y={118} start={t} size={80} weight={900}>How many painted?</Label>
      <div style={{ opacity: ease(f, t, 12) }}><Brush x={1330} y={380} bob /></div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const cx = 960 - 540 * k, cy = 520 - 110 * k, s = 90 - 10 * k;
  const pulses = ['forty-eight', 'fifty-four', 'sixty', 'seventy-two', 'eighty'].map((w) => wd(scene, 4, w));
  const g3 = wd(scene, 1, 'three', 0, 0);
  const ghostOp = ease(f, g3, 10) * (1 - ease(f, wd(scene, 1, 'cube') + 40, 12));
  const blink = ease(f, wd(scene, 2, 'six'), 8) * (1 - ease(f, wd(scene, 2, 'twenty') - 6, 10));
  return (
    <>
      <Hex cx={cx} cy={cy} s={s} color="#8a91a0" sw={5} dash op={ghostOp * 0.9} />
      <Fig cx={cx} cy={cy} s={s} ghosts={VISGHOST} gstyle={() => ({ op: blink * (0.55 + 0.45 * Math.sin(f / 4)) })} />
      <QCard x={690} y={150} w={1190} m1={g3} m2={wd(scene, 2, 'twenty')} m3={wd(scene, 3, 'touched', 0, -20)} m4={wd(scene, 3, 'pulled')} />
      <ChoiceRow x={690} y={690} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 90, cx = 430, cy = 420;
  const pulse = (t: number) => ease(f, t, 6) * (1 - ease(f, t + 60, 20));
  const tHole = wd(scene, 0, 'hole');
  const p0 = pulse(tHole);
    const poke = wd(scene, 1, 'poking');
  const top = proj(1.5, 1.5, 3, s, cx, cy);
  return (
    <>
      <Fig cx={cx} cy={cy} s={s} ghosts={VISGHOST} gstyle={() => ({ stroke: '#333', fills: ['rgba(51,51,51,0.10)', 'rgba(51,51,51,0.10)', 'rgba(51,51,51,0.10)'], sw: 5, op: p0 * (0.6 + 0.4 * Math.sin(f / 5)) })} />
      <Chip x={900} y={190} start={tHole} color={VIO} soft>a hole in every face</Chip>
      <Chip x={900} y={285} start={wd(scene, 0, 'empty')} color={VIO} soft>empty inside too</Chip>
      <Finger x={top[0]} y={top[1] + 8} start={poke} />
      <Chip x={900} y={410} start={wd(scene, 1, 'touched')} color={GRN} soft>touched = a fingertip can reach</Chip>
      <Win from={wd(scene, 2, 'we')}>
        <div style={{ position: 'absolute', left: 900, top: 530, width: 960, boxSizing: 'border-box', background: GRN, color: '#fff', borderRadius: 40, padding: '10px 36px', fontSize: 52, fontWeight: 900, lineHeight: 1.2, boxShadow: '0 6px 24px rgba(30,40,80,0.12)' }}>
          Count painted squares on all 20 little cubes
        </div>
      </Win>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig cx={200} cy={400} s={52} />
    <QCard x={360} y={130} w={1040} />
    <ChoiceRow x={60} y={760} />
    <Countdown scene={scene} seconds={5} x={1650} y={560} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig cx={300} cy={430} s={56} n={4} />
    <VCard x={600} y={190} w={800} />
    <Countdown scene={scene} seconds={5} x={1650} y={560} tick={TICK} />
  </>
);

// ---------- sol1: sort ----------
const SortS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const kk = 0.6 * ease(f, wd(scene, 0, 'sort'), 30);
  const tC = wd(scene, 1, 'eight'), tCs = wd(scene, 1, 'corners', 0, 2);
  const tE = wd(scene, 1, 'other'), tEs = wd(scene, 1, 'twelve', 0, -4);
  const cS = ease(f, tCs, 30), eS = ease(f, tEs, 30);
  const ci = (c: V3) => CORNERS3.findIndex((d) => same(c, d));
  const ei = (c: V3) => EDGES3.findIndex((d) => same(c, d));
  const style = (c: V3): St => {
    const e = cen(c, 3, kk, 70, 960, 470);
    const a = ci(c);
    if (a >= 0) {
      const tx = 250 + (a % 4) * 150, ty = 430 + Math.floor(a / 4) * 150;
      return { at: [e[0] + (tx - e[0]) * cS, e[1] + (ty - e[1]) * cS, 70 - 22 * cS], fills: f >= tC ? TINT_G : NEUF, stroke: f >= tC ? GRN : '#333', sw: f >= tC ? 5 : 2 };
    }
    const b = ei(c);
    const tx = 1010 + (b % 6) * 150, ty = 430 + Math.floor(b / 6) * 150;
    return { at: [e[0] + (tx - e[0]) * eS, e[1] + (ty - e[1]) * eS, 70 - 22 * eS], fills: f >= tE ? TINT_V : NEUF, stroke: f >= tE ? VIO : '#333', sw: f >= tE ? 5 : 2 };
  };
  const L2 = at(scene, 1);
  return (
    <>
      <Fig cx={960} cy={470} s={70} k={kk} style={style} />
      <Chip x={1330} y={380} start={wd(scene, 0, 'twenty')} end={L2 + 20} color={GRN} soft>20 cubes</Chip>
      <Label x={475} y={270} start={tCs + 14} size={56} weight={900} color={GRN}>corners ×8</Label>
      <Label x={1385} y={270} start={tEs + 14} size={56} weight={900} color={VIO}>edge cubes ×12</Label>
      <EqSplit x={960} y={700} center parts={[[T`8 +`, tC], [T`12 =`, wd(scene, 1, 'twelve')], [T`20`, wd(scene, 1, 'twelve', 0, 24)]]} />
    </>
  );
};

// ---------- sol1: corner ----------
const Corner: SceneComponent = ({ scene }) => {
  const tOut = wd(scene, 0, 'outside');
  const tIn = wd(scene, 1, 'press');
  const tN = wd(scene, 2, 'three');
  const f = useCurrentFrame();
  const fills = f >= tOut ? PAINT_G : NEUF;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <CubeG X={420} Y={330} s={110} st={{ fills, sw: 3 }} />
      </svg>
      <Net x={940} y={170} sq={120} start={wd(scene, 0, 'three')}
        st={{ 0: [[tOut, 'grn'], [tIn, 'grn']], 1: [[tOut, 'grn']], 2: [[tOut, 'grn']], 3: [[tIn, 'grey']], 4: [[tIn, 'grey']], 5: [[tIn, 'grey']] }} />
      <Chip x={940} y={590} start={tOut} color={GRN}>outside</Chip>
      <Chip x={940} y={675} start={tIn} color="#8a91a0">touches an edge cube</Chip>
      <Chip x={160} y={500} start={tN} color={GRN}>3 painted</Chip>
      <EqSplit x={160} y={595} parts={[[T`8 \times 3 =`, wd(scene, 2, 'eight')], [T`24`, wd(scene, 2, 'twenty-four')]]} lastColor={GRN} />
    </>
  );
};

// ---------- sol1: edge ----------
const EDGE: V3 = [1, 2, 2];
const Edge: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 62, cx = 400, cy = 390, k = 0.6;
  const tOut = wd(scene, 0, 'outside'), tIn = wd(scene, 0, 'press');
  const tQ = wd(scene, 1, 'last');
  const tG = wd(scene, 1, 'holes');
  const tV = wd(scene, 2, 'touches');
  const poke = wd(scene, 2, 'poking');
  const ghosts: V3[] = [[1, 1, 2], [1, 2, 1]];
  const style = (c: V3): St => (same(c, EDGE) ? { fills: f >= tOut ? [GRN, GREY, GRN] : NEUF, sw: 5, stroke: GRN } : { op: 0.28 });
  const gt = cen([1, 1, 2], 3, k, s, cx, cy);
  const pulse = 0.65 + 0.35 * Math.sin(f / 5);
  return (
    <>
      <Fig cx={cx} cy={cy} s={s} k={k} style={style} ghosts={f >= tG ? ghosts : []} gstyle={() => ({ op: ease(f, tG, 10) * pulse, sw: 5 })} />
      <Net x={1000} y={160} sq={110} start={wd(scene, 0, 'edge')}
        st={{ 0: [[tOut, 'grn']], 1: [[tOut, 'grn']], 2: [[tIn, 'grey']], 3: [[tIn, 'grey']], 4: [[tQ, 'q'], [tV, 'vio']], 5: [[tQ, 'q'], [tV, 'vio']] }} />
      <Chip x={1000} y={540} start={tOut} color={GRN}>outside</Chip>
      <Chip x={1000} y={616} start={tIn} color="#8a91a0">touches a corner cube</Chip>
      <Chip x={1000} y={692} start={tV} color={VIO}>faces a hole</Chip>
      <Finger x={gt[0] + 10} y={gt[1] - 40} start={poke} end={at(scene, 3)} />
      <EqSplit x={140} y={755} size={64} end={at(scene, 4)} parts={[[T`${gc(2)} +`, wd(scene, 3, 'two')], [T`${vc(2)} =`, wd(scene, 3, 'two', 1)], [T`4`, wd(scene, 3, 'four')]]} />
      <Chip x={140} y={680} start={wd(scene, 4, 'four')} color={OK}>4 painted</Chip>
      <EqSplit x={140} y={755} size={64} parts={[[T`12 \times`, wd(scene, 4, 'twelve')], [T`4 =`, wd(scene, 4, 'four')], [T`48`, wd(scene, 4, 'forty-eight')]]} lastColor={GRN} />
    </>
  );
};

// ---------- sol1: total ----------
const Arrow: React.FC<{ a: [number, number]; b: [number, number]; start: number; color: string }> = ({ a, b, start, color }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0) return null;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L;
  const sx = a[0] + ux * 36, sy = a[1] + uy * 36;
  const ex = sx + (b[0] - ux * 40 - sx) * p, ey = sy + (b[1] - uy * 40 - sy) * p;
  const hx = -uy * 12, hy = ux * 12;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <polygon points={`${ex + ux * 20},${ey + uy * 20} ${ex + hx},${ey + hy} ${ex - hx},${ey - hy}`} fill={color} opacity={p} />
    </svg>
  );
};
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 70, cx = 620, cy = 470, k = 0.6;
  const tC = wd(scene, 0, 'empty');
  const t72 = at(scene, 2) + 4;
  const c0 = cen([1, 1, 1], 3, k, s, cx, cy);
  const pulse = 0.7 + 0.3 * Math.sin(f / 6);
  return (
    <>
      <Fig cx={cx} cy={cy} s={s} k={k} ghosts={GHOST3} style={() => ({ op: 0.5 - 0.25 * ease(f, 2, 10) * (1 - ease(f, at(scene, 1), 10)) })}
        gstyle={(c) => (same(c, [1, 1, 1]) ? { op: ease(f, tC, 10) * pulse, sw: 7, stroke: '#f59f0a', fills: ['rgba(245,159,10,0.22)', 'rgba(245,159,10,0.22)', 'rgba(245,159,10,0.22)'] } : { op: ease(f, tC, 10) * 0.9 })} />
      {GHOST3.slice(1).map((g, i) => (
        <Arrow key={i} a={c0} b={cen(g, 3, k, s, cx, cy)} start={wd(scene, 0, 'no') + i * 4} color={VIO} />
      ))}
      <Chip x={1180} y={230} start={wd(scene, 0, 'no')} color={VIO} soft>no cube face here</Chip>
      <Chip x={1180} y={320} start={wd(scene, 0, 'six')} color={VIO} soft>6 sides, all holes</Chip>
      <EqSplit x={1180} y={440} parts={[[T`24 +`, wd(scene, 1, 'twenty-four')], [T`48 =`, wd(scene, 1, 'forty-eight')], [T`72`, t72]]} size={72} lastColor={OK} />
      <ChoiceRow x={900} y={620} greenAt={t72 + 2} />
      <Confetti x={1500} y={430} start={t72} seed={4} />
      <Chime start={endOf(scene, 2)} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = ease(f, 0, 34);
  const k = 0.6 * (1 - a);
  const cx = 620 - 200 * a, cy = 470 - 40 * a, s = 70 + 10 * a;
  const L2 = at(scene, 1), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const tSkin = wd(scene, 0, 'skin');
  const skin = ease(f, tSkin, 14) * (1 - ease(f, L2, 14));
  const sqS = 104, gx = 780, gy = 170;
  const tNine = wd(scene, 1, 'nine'), tHole = wd(scene, 1, 'hole'), tLv = wd(scene, 1, 'leaves', 0, -14);
  const grid = Array.from({ length: 9 }, (_, i) => i);
  const order = [0, 1, 2, 3, 5, 6, 7, 8];
  const tW = wd(scene, 3, 'peek');
  const wallT = [wd(scene, 3, 'one', 1), wd(scene, 3, 'from'), wd(scene, 3, 'each'), wd(scene, 3, 'edge')];
  const tP = wd(scene, 5, 'when');
  return (
    <>
      <Fig cx={cx} cy={cy} s={s} k={k} />
      <Hex cx={cx} cy={cy} s={s} color={GRN} sw={10} glow op={skin} />
      {/* L2 flattened face */}
      <Win from={tNine} to={L4}>
        {grid.map((i) => {
          const hole = i === 4;
          const gi = order.indexOf(i);
          const isG = !hole && f >= tLv + gi * 3;
          const isHole = hole && f >= tHole;
          return (
            <div key={i} style={{ position: 'absolute', left: gx + (i % 3) * sqS, top: gy + Math.floor(i / 3) * sqS, width: sqS, height: sqS, boxSizing: 'border-box', border: '4px solid #cfd4e2', borderRadius: 10, background: isHole ? '#2b2f3a' : isG ? GRN : '#eef0f6' }} />
          );
        })}
      </Win>
      <EqSplit x={1280} y={180} parts={[[T`9 -`, tNine], [T`1 =`, tHole], [T`8`, wd(scene, 1, 'eight')]]} lastColor={GRN} />
      <EqSplit x={1280} y={285} parts={[[T`6 \times`, wd(scene, 2, 'six')], [T`8 =`, wd(scene, 2, 'eight')], [T`48`, wd(scene, 2, 'forty-eight')]]} lastColor={GRN} />
      <Label x={1280} y={375} center={false} start={wd(scene, 2, 'forty-eight')} size={48} color={GRN}>outside squares</Label>
      {/* L4 tunnel */}
      <Win from={tW} to={L6}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {(() => {
            const o = 312, i0 = 118, x0 = gx, y0 = gy + 6;
            const ox = x0, oy = y0, ix = x0 + (o - i0) / 2, iy = y0 + (o - i0) / 2;
            const walls = [
              `${ox},${oy} ${ox + o},${oy} ${ix + i0},${iy} ${ix},${iy}`,
              `${ox + o},${oy} ${ox + o},${oy + o} ${ix + i0},${iy + i0} ${ix + i0},${iy}`,
              `${ox + o},${oy + o} ${ox},${oy + o} ${ix},${iy + i0} ${ix + i0},${iy + i0}`,
              `${ox},${oy + o} ${ox},${oy} ${ix},${iy} ${ix},${iy + i0}`,
            ];
            return (
              <>
                {walls.map((p, j) => {
                  const hot = f >= wallT[j] ? 1 : 0;
                  return <polygon key={j} points={p} fill={hot ? VIO : '#cfc4ff'} stroke="#fff" strokeWidth={4} />;
                })}
                <rect x={ix} y={iy} width={i0} height={i0} fill="#2b2f3a" />
              </>
            );
          })()}
        </svg>
      </Win>
      <Label x={936} y={500} start={wd(scene, 3, 'four')} end={L6} size={56} weight={900} color={VIO}>4 walls</Label>
      <EqSplit x={1280} y={470} parts={[[T`6 \times 4 =`, wd(scene, 4, 'six')], [T`24`, wd(scene, 4, 'twenty-four')]]} lastColor={VIO} />
      <EqSplit x={1280} y={565} parts={[[T`48 +`, wd(scene, 4, 'forty-eight')], [T`24 =`, wd(scene, 4, 'twenty-four', 1)], [T`72`, wd(scene, 4, 'seventy-two')]]} lastColor={OK} />
      <Win from={tP}>
        <div style={{ position: 'absolute', left: 130, top: 715, width: 1660, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 40, padding: '8px 30px', fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: 1.2, boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
          Shape with tunnels? <span style={{ color: GRN }}>Count the outside</span>, then <span style={{ color: VIO }}>the walls inside</span>.
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const CW = 430, CY = 120, CH = 730;
const cx0 = (j: number) => 55 + j * 460;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [at(scene, 0), at(scene, 2), at(scene, 3), at(scene, 5)];
  const ends = [at(scene, 2), at(scene, 3), at(scene, 5), scene.frames];
  const lastLine = [1, 2, 4, 6];
  const heads = ['A: 48', 'B: 54', 'C: 60', 'E: 80'];
  const dim = (j: number) => (f >= starts[j] && f < ends[j] ? 1 : 0.55);
  const X = (j: number) => cx0(j) + CW / 2;
  const sq = 80;
  const netX = (j: number) => cx0(j) + (CW - 4 * sq) / 2;
  const tA = wd(scene, 0, 'twelve');
  return (
    <>
      {[0, 1, 2, 3].map((j) => (
        <Card key={j} x={cx0(j)} y={CY} w={CW} h={CH} start={starts[j]} op={() => dim(j)} />
      ))}
      {[0, 1, 2, 3].map((j) => (
        <Win key={j} from={starts[j]} op={() => dim(j)}>
          <Label x={X(j)} y={CY + 14} start={starts[j]} size={64} weight={900} color={RED}>{heads[j]}</Label>
          <Strike x={cx0(j) + 120} y={CY + 52} w={190} start={endOf(scene, lastLine[j]) - 10} />
        </Win>
      ))}
      {/* A */}
      <Win from={starts[0]} op={() => dim(0)}>
        <Fig cx={X(0)} cy={330} s={28} style={(c) => (kindOf(c, 3) === 3 ? { op: 0.22 } : { fills: TINT_G, stroke: GRN, sw: 3 })} />
        <EqSplit x={X(0)} y={425} size={56} center parts={[[T`12 \times 4 =`, tA], [T`48`, wd(scene, 0, 'four')]]} lastColor={RED} />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
          const hole = i === 4;
          return <div key={i} style={{ position: 'absolute', left: X(0) - 84 + (i % 3) * 56, top: 520 + Math.floor(i / 3) * 56, width: 56, height: 56, boxSizing: 'border-box', border: '3px solid #fff', background: hole ? '#2b2f3a' : GRN, opacity: ease(f, wd(scene, 1, 'outside'), 10) }} />;
        })}
        <Label x={X(0)} y={695} start={wd(scene, 1, 'outside')} size={48} color={GRN}>outside only</Label>
        <Label x={X(0)} y={755} start={wd(scene, 1, 'skipped')} size={48} color="#8a91a0">no hole walls</Label>
      </Win>
      {/* B */}
      <Win from={starts[1]} op={() => dim(1)}>
        <Fig cx={X(1)} cy={330} s={28} cells={FULL3} />
        <EqSplit x={X(1)} y={425} size={56} center parts={[[T`6 \times 9 =`, wd(scene, 2, 'six')], [T`54`, wd(scene, 2, 'six', 0, 20)]]} lastColor={RED} />
        <Label x={X(1)} y={540} w={380} start={wd(scene, 2, 'nothing')} size={48} color={RED}>nothing removed?</Label>
        <Strike x={cx0(1) + 30} y={500} w={370} start={wd(scene, 2, 'six') - 6} />
      </Win>
      {/* C */}
      <Win from={starts[2]} op={() => dim(2)}>
        <Net x={netX(2)} y={205} sq={sq} start={starts[2]}
          st={{ 0: [[wd(scene, 3, 'three'), 'grn']], 1: [[wd(scene, 3, 'three'), 'grn']], 2: [[wd(scene, 3, 'three'), 'grey']], 3: [[wd(scene, 3, 'three'), 'grey']], 4: [[wd(scene, 3, 'three'), 'vio']], 5: [[wd(scene, 3, 'three'), 'vx'], [wd(scene, 4, 'borders'), 'vio']] }} />
        <Label x={X(2)} y={455} w={390} start={wd(scene, 3, 'three')} size={48} color={RED}>3 per edge cube?</Label>
        <Strike x={cx0(2) + 30} y={480} w={370} start={wd(scene, 4, 'borders')} />
        <EqSplit x={X(2)} y={585} size={56} center parts={[[T`12 \times 3 =`, wd(scene, 4, 'twenty-four')], [T`36`, wd(scene, 4, 'thirty-six')]]} />
        <EqSplit x={X(2)} y={652} size={56} center parts={[[T`24 + 36 =`, wd(scene, 4, 'plus')], [T`60`, wd(scene, 4, 'sixty')]]} lastColor={RED} />
        <Label x={X(2)} y={735} start={wd(scene, 4, 'two', 0)} size={48} color={VIO}>2 holes, not 1</Label>
      </Win>
      {/* E */}
      <Win from={starts[3]} op={() => dim(3)}>
        <Net x={netX(3)} y={205} sq={sq} start={starts[3]}
          st={{ 0: [[wd(scene, 5, 'four'), 'grn']], 1: [[wd(scene, 5, 'four'), 'grn']], 2: [[wd(scene, 5, 'four'), 'grn']], 3: [[wd(scene, 5, 'four'), 'grey']], 4: [[wd(scene, 5, 'four'), 'grey']], 5: [[wd(scene, 5, 'four'), 'rd']] }} />
        <Label x={X(3)} y={455} w={390} start={wd(scene, 5, 'four')} size={48} color={RED}>4 per corner cube?</Label>
        <Label x={X(3)} y={575} start={wd(scene, 5, 'three')} size={48} color={GRN}>only 3 outside</Label>
        <EqSplit x={X(3)} y={640} size={56} center parts={[[T`8 \times 4 =`, wd(scene, 6, 'eight')], [T`32`, wd(scene, 6, 'thirty-two')]]} />
        <EqSplit x={X(3)} y={705} size={56} center parts={[[T`32 + 48 =`, wd(scene, 6, 'thirty-two', 1)], [T`80`, wd(scene, 6, 'eighty')]]} lastColor={RED} />
        <Label x={X(3)} y={775} start={wd(scene, 6, 'too')} size={52} weight={900} color={RED}>too many!</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig cx={460} cy={480} s={70} n={4} />
    <Win from={wd(scene, 0, 'take')}>
      <div style={{ position: 'absolute', left: 900, top: 200, width: 920, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 32, padding: '10px 32px', fontSize: 52, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
        <Tex tex={T`4 \times 4 \times 4`} size={60} />, keep only the cubes on the 12 edges
      </div>
    </Win>
    <Label x={900} y={520} center={false} start={wd(scene, 1, 'how')} size={64} weight={900} color={GRN}>How many painted faces?</Label>
    <div style={{ opacity: ease(useCurrentFrame(), wd(scene, 1, 'paint'), 12) }}><Brush x={1560} y={590} size={220} bob /></div>
  </>
);

// ---------- variant answer ----------
const EDGES4: V3[][] = (() => {
  const r: V3[][] = [];
  for (let a = 0; a < 3; a++) for (const p of [0, 3]) for (const q of [0, 3]) {
    const mk2 = (t: number): V3 => {
      const c: V3 = [0, 0, 0];
      const others = [0, 1, 2].filter((v) => v !== a);
      c[a] = t; c[others[0]] = p; c[others[1]] = q;
      return c;
    };
    r.push([mk2(1), mk2(2)]);
  }
  return r;
})();
const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tCor = wd(scene, 0, 'eight');
  const tEd = wd(scene, 1, 'twelve');
  const eStart = EDGES4.map((_, i) => tEd + i * 5);
  const edgeIdx = (c: V3) => EDGES4.findIndex((e) => e.some((d) => same(d, c)));
  const style = (c: V3): St => {
    if (kindOf(c, 4) === 3) return f >= tCor ? { fills: TINT_G, stroke: GRN, sw: 5 } : {};
    const i = edgeIdx(c);
    return f >= eStart[i] ? { fills: TINT_V, stroke: VIO, sw: 5 } : {};
  };
  const tNet = wd(scene, 2, 'each');
  const L4 = at(scene, 3);
  const tTouch = wd(scene, 2, 'touches'), tFour = wd(scene, 2, 'four');
  const t120 = at(scene, 4) + 4;
  return (
    <>
      <Fig cx={320} cy={480} s={60} n={4} style={style} />
      <EqSplit x={640} y={215} parts={[[T`8 \times`, wd(scene, 0, 'eight')], [T`3 =`, wd(scene, 0, 'three')], [T`24`, wd(scene, 0, 'twenty-four')]]} lastColor={GRN} />
      <Label x={640} y={305} center={false} start={wd(scene, 0, 'twenty-four')} size={48} color={GRN}>from corners</Label>
      <EqSplit x={1250} y={215} parts={[[T`12 \times`, tEd], [T`2 =`, wd(scene, 1, 'two', 1)], [T`24`, wd(scene, 1, 'twenty-four')]]} lastColor={VIO} />
      <Label x={1250} y={305} center={false} start={wd(scene, 1, 'edge', 1)} size={48} color={VIO}>edge cubes</Label>
      <Net x={920} y={420} sq={100} start={tNet} end={L4}
        st={{ 0: [[tFour, 'grn']], 1: [[tFour, 'grn']], 2: [[tTouch, 'grey']], 3: [[tTouch, 'grey']], 4: [[tFour, 'grn']], 5: [[tFour, 'grn']] }} />
      <Chip x={1350} y={450} start={tTouch} end={L4} color="#8a91a0">2 touch neighbors</Chip>
      <Chip x={1350} y={540} start={tFour} end={L4} color={GRN}>4 get paint</Chip>
      <EqSplit x={900} y={430} parts={[[T`${vc(24)} \times`, wd(scene, 3, 'twenty-four')], [T`4 =`, wd(scene, 3, 'four')], [T`${vc(96)}`, wd(scene, 3, 'ninety-six')]]} />
      <EqSplit x={900} y={540} parts={[[T`${gc(24)} +`, wd(scene, 3, 'add')], [T`${vc(96)} =`, wd(scene, 3, 'add', 0, 8)], [T`120`, t120]]} lastColor={OK} size={72} />
      <Confetti x={1500} y={560} start={t120} seed={7} />
      <Badge x={1560} y={720} value="120" start={t120} />
      <Chime start={endOf(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const f = useCurrentFrame();
  const top = proj(1.5, 1.5, 3, 56, 960, 585);
  return (
    <>
      <Chip x={960} y={170} center start={wd(scene, 0, 'sort')} end={L2} color={GRN} soft size={56}>Sort the cubes by where they sit</Chip>
      <Label x={960} y={262} start={wd(scene, 0, 'count')} end={L2} size={56} color={C.muted}>↓</Label>
      <Chip x={960} y={330} center start={wd(scene, 0, 'count')} end={L2} color={VIO} soft size={56}>Count painted faces on each kind</Chip>
      <Label x={960} y={422} start={wd(scene, 0, 'multiply')} end={L2} size={56} color={C.muted}>↓</Label>
      <Chip x={960} y={490} center start={wd(scene, 0, 'multiply')} end={L2} color={OK} size={56}>Multiply</Chip>
      <Win from={L2} to={L3 + 400}>
        <div style={{ position: 'absolute', left: 260, top: 150, width: 1400, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 40, padding: '10px 30px', fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: 1.2, boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
          A face that peeks into a hole still counts as touched
        </div>
        <Fig cx={960} cy={585} s={56} ghosts={[[1, 1, 2]]} gstyle={() => ({ op: 0.6 + 0.4 * Math.sin(f / 6) })} />
        <Finger x={top[0]} y={top[1] + 10} start={L2 + 20} from={90} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Paint on!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sort': SortS,
  'sol1-corner': Corner,
  'sol1-edge': Edge,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 20 cubes pulled slightly apart, a paint brush. Neutral shading, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Every Last', <span key="u" style={{ color: RED }}>Square?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <svg width={660} height={620} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {CELLS3.slice().sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]) || a[2] - b[2]).map((c) => {
          const [X, Y] = cen(c, 3, 0.3, 86, 330, 320);
          return <CubeG key={c.join()} X={X} Y={Y} s={86} st={{ sw: 3 }} />;
        })}
      </svg>
      <Brush x={470} y={400} size={230} />
    </div>
  </ThumbFrame>
);

export type { Scene };
