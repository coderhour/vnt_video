import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-bare-core-box';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const VT = 'rgba(123, 97, 255, 0.16)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase (exact word tokens, e.g. "eighty-eight") in line i; `skip` = which word of the phrase. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const X_ = gc('x');
const Y_ = gc('y');
const W = (t: string) => <span>{t}</span>;
const bump = (f: number, s: number, d = 40) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

// ---------- building blocks ----------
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

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; tight?: boolean }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, tight = true,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: tight ? 0 : 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 56, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Italic violet dimension letter (a, b). */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

/** A result kept in the side column. */
const Res: React.FC<{ y: number; start: number; tex: string }> = ({ y, start, tex }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 1180, top: y, whiteSpace: 'nowrap', background: C.card, border: `4px solid ${C.line}`, borderRadius: 20, padding: '4px 26px', transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex} size={56} />
    </div>
  );
};

// ---------- the isometric box ----------
const proj = (n: number, h: number, s: number, cx: number, cy: number) => {
  const c = s * 0.866;
  const d = s * 0.5;
  const oy = cy - (2 * n * d - h * s) / 2;
  return (i: number, j: number, k: number): [number, number] => [cx + (i - j) * c, oy + (i + j) * d - k * s];
};
const pts = (a: [number, number][]) => a.map((p) => p.join(',')).join(' ');
type G = { t?: number; r?: number; l?: number };

/** Cuboid n x n x h of unit cubes. shell = paint opacity, core = purple inner block, peel = shell slid outward, g = green inner / grey ring per face. */
const Box: React.FC<{ n?: number; h?: number; s: number; cx: number; cy: number; shell?: number; core?: number; peel?: number; g?: G; w?: number; hh?: number }> = ({
  n = 5, h = 3, s, cx, cy, shell = 1, core = 0, peel = 0, g = {}, w = 1920, hh = 1080,
}) => {
  const P = proj(n, h, s, cx, cy);
  const sw = Math.max(1, s / 36);
  const faces: { id: 't' | 'r' | 'l'; fill: string; du: number; dv: number; q: (u: number, v: number) => [number, number][]; shift: [number, number] }[] = [
    { id: 'l', fill: '#f0a04b', du: n, dv: h, q: (u, v) => [P(u, n, v), P(u + 1, n, v), P(u + 1, n, v + 1), P(u, n, v + 1)], shift: [-0.866 * peel * 56, 0.5 * peel * 56] },
    { id: 'r', fill: '#ffb86b', du: n, dv: h, q: (u, v) => [P(n, u, v), P(n, u + 1, v), P(n, u + 1, v + 1), P(n, u, v + 1)], shift: [0.866 * peel * 56, 0.5 * peel * 56] },
    { id: 't', fill: '#ffd29a', du: n, dv: n, q: (u, v) => [P(u, v, h), P(u + 1, v, h), P(u + 1, v + 1, h), P(u, v + 1, h)], shift: [0, -peel * 56] },
  ];
  const coreFaces: { fill: string; cells: [number, number][][] }[] = [];
  if (core > 0) {
    const a = 1, b = n - 1, k0 = 1, k1 = h - 1;
    const L: [number, number][][] = [], R: [number, number][][] = [], Tt: [number, number][][] = [];
    for (let u = a; u < b; u++) {
      for (let v = k0; v < k1; v++) {
        L.push([P(u, b, v), P(u + 1, b, v), P(u + 1, b, v + 1), P(u, b, v + 1)]);
        R.push([P(b, u, v), P(b, u + 1, v), P(b, u + 1, v + 1), P(b, u, v + 1)]);
      }
      for (let v = a; v < b; v++) Tt.push([P(u, v, k1), P(u + 1, v, k1), P(u + 1, v + 1, k1), P(u, v + 1, k1)]);
    }
    coreFaces.push({ fill: '#6a50ee', cells: L }, { fill: '#7b61ff', cells: R }, { fill: '#9b86ff', cells: Tt });
  }
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={w} height={hh}>
      {coreFaces.map((cf, i) => (
        <g key={i}>
          {cf.cells.map((q, j) => <polygon key={j} points={pts(q)} fill={cf.fill} fillOpacity={0.85 * core} stroke="#fff" strokeOpacity={0.7 * core} strokeWidth={sw} />)}
        </g>
      ))}
      {faces.map((fc) => {
        const gv = g[fc.id] ?? 0;
        const o = shell * (peel > 0 ? 1 - 0.3 * peel : 1);
        const cells = [];
        for (let u = 0; u < fc.du; u++) {
          for (let v = 0; v < fc.dv; v++) {
            const inner = u >= 1 && u <= fc.du - 2 && v >= 1 && v <= fc.dv - 2;
            const q = pts(fc.q(u, v));
            cells.push(
              <g key={`${u}-${v}`}>
                <polygon points={q} fill={fc.fill} fillOpacity={o} stroke="#7a4410" strokeOpacity={0.5 * o} strokeWidth={sw} />
                {gv > 0 && <polygon points={q} fill={inner ? GRN : '#c9cdd9'} fillOpacity={gv * (inner ? 0.9 : 0.85)} stroke="#fff" strokeOpacity={gv * 0.6} strokeWidth={sw} />}
              </g>,
            );
          }
        }
        return <g key={fc.id} transform={`translate(${fc.shift[0]} ${fc.shift[1]})`}>{cells}</g>;
      })}
    </svg>
  );
};

/** Dimension letters a, a, b on the box edges (+ optional word tags). */
const Dims: React.FC<{ s: number; cx: number; cy: number; start: number; hot?: number[]; side?: number; height?: number; size?: number; n?: number; h?: number }> = ({
  s, cx, cy, start, hot = [], side = INF, height = INF, size = 56, n = 5, h = 3,
}) => {
  const f = useCurrentFrame();
  const P = proj(n, h, s, cx, cy);
  const [ax, ay] = P(n, n / 2, 0);
  const [bx, by] = P(n / 2, n, 0);
  const [vx, vy] = P(n, 0, h / 2);
  const pulse = hot.reduce((m, t) => Math.max(m, bump(f, t, 26)), 0);
  const L = (x: number, y: number, t: string) => (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${1 + 0.35 * pulse})`, fontSize: size, fontStyle: 'italic', fontWeight: 900, color: VIO, opacity: ease(f, start, 10) }}>{t}</div>
  );
  const tag = (x: number, y: number, st: number, t: string) => f >= st && (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, st)})`, whiteSpace: 'nowrap', background: '#fff', border: `4px solid ${VIO}`, borderRadius: 999, padding: '2px 24px', fontSize: 48, fontWeight: 900, color: VIO }}>{t}</div>
  );
  return (
    <>
      {L(ax + 44, ay + 30, 'a')}
      {L(bx - 44, by + 30, 'a')}
      {L(vx + 40, vy, 'b')}
      {tag(ax + 110, ay + 105, side, 'side')}
      {tag(bx - 110, by + 105, side, 'side')}
      {tag(vx + 170, vy, height, 'height')}
    </>
  );
};

/** Plain text label placed at a box coordinate. */
const At: React.FC<{ p: [number, number]; start: number; end?: number; size?: number; color?: string; dx?: number; dy?: number; italic?: boolean; children: React.ReactNode }> = ({ p, start, end = INF, size = 56, color = GRN, dx = 0, dy = 0, italic = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: p[0] + dx, top: p[1] + dy, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, fontStyle: italic ? 'italic' : 'normal', color, textShadow: '0 0 6px #fff, 0 0 6px #fff, 0 0 10px #fff' }}>{children}</div>
  );
};

// ---------- question card and the five choice chips ----------
const INFN = INF;
const Mk: React.FC<{ on: number; col?: string; children: React.ReactNode }> = ({ on, col = C.primarySoft, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${col},${col})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>
  );
};
type QM = { dims?: number; whole?: number; painted?: number; unit?: number; atleast?: number; nopaint?: number; onef?: number; largest?: number };
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: QM }> = ({ x = 700, y = 120, w, sz = 48, m = {} }) => {
  const f = useCurrentFrame();
  const o = (k: keyof QM) => m[k] ?? INFN;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      An <Mk on={o('dims')}><V>a</V> by <V>a</V> by <V>b</V></Mk> box, where <V>a</V> and <V>b</V> are <Mk on={o('whole')}>whole numbers</Mk>, is <Mk on={o('painted')}>painted on the outside</Mk> and cut into <Mk on={o('unit')}>unit cubes</Mk>. <Mk on={o('atleast')}>At least one cube has no paint</Mk>, and the number of cubes with <Mk on={o('nopaint')} col={VT}>no paint</Mk> equals the number of cubes with paint on <Mk on={o('onef')}>exactly one face</Mk>. What is the <Mk on={o('largest')}>largest possible volume</Mk> of the box?
    </div>
  );
};
const CHOICES = ['512', '588', '600', '980', '1176'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : bump(f, pulses[i], 26);
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b1 = bump(f, wf(scene, 0, 'bare'), 45);
  const b2 = bump(f, wf(scene, 0, 'one-face'), 45);
  return (
    <>
      <Box s={78} cx={780} cy={480} shell={1 - 0.78 * b1} core={b1} g={{ t: b2 }} />
      <Chip x={1500} y={440} center start={wf(scene, 0, 'lock')} color={GRN} size={56}>Lock in a number!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const s = 78 - 38 * k;
  const cx = 780 - 420 * k;
  const cy = 480 - 10 * k;
  const pulses = [wf(scene, 4, 'five hundred twelve'), wf(scene, 4, 'five hundred eighty-eight'), wf(scene, 4, 'six hundred'), wf(scene, 4, 'nine hundred eighty'), wf(scene, 4, 'one thousand one hundred seventy-six')];
  const hot = [wf(scene, 1, 'a by a by b'), wf(scene, 1, 'a by a by b', 2), wf(scene, 1, 'a by a by b', 4), wf(scene, 1, 'whole numbers')];
  return (
    <>
      <Box s={s} cx={cx} cy={cy} />
      <Dims s={s} cx={cx} cy={cy} start={26} hot={hot} size={56} />
      <QCard w={1160} m={{ dims: wf(scene, 1, 'a by a by b'), whole: wf(scene, 1, 'whole numbers'), painted: wf(scene, 2, 'painted on'), unit: wf(scene, 2, 'unit cubes'), atleast: wf(scene, 2, 'at least'), nopaint: wf(scene, 3, 'no paint'), onef: wf(scene, 3, 'exactly one face'), largest: wf(scene, 4, 'largest possible volume') }} />
      <ChoiceRow x={700} y={585} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tileP = (st: number) => ({ opacity: ease(f, st, 8), transform: `scale(${0.9 + 0.1 * ease(f, st, 12)})` });
  const t1 = wf(scene, 1, 'unpainted cubes');
  const t2 = wf(scene, 1, 'one-face cubes');
  return (
    <>
      <Box s={70} cx={640} cy={490} />
      <Dims s={70} cx={640} cy={490} start={0} side={wf(scene, 0, 'the side')} height={wf(scene, 0, 'the height')} size={64} />
      {f >= t1 && <div style={{ position: 'absolute', left: 1230, top: 220, whiteSpace: 'nowrap', background: VIO, color: '#fff', borderRadius: 24, padding: '8px 40px', fontSize: 56, fontWeight: 900, ...tileP(t1) }}>bare cubes</div>}
      {f >= wf(scene, 1, 'equal') && <div style={{ position: 'absolute', left: 1500, top: 330, transform: 'translateX(-50%)', fontSize: 100, fontWeight: 900, lineHeight: 1, color: C.ink, opacity: ease(f, wf(scene, 1, 'equal'), 8) }}>=</div>}
      {f >= t2 && <div style={{ position: 'absolute', left: 1230, top: 470, whiteSpace: 'nowrap', background: GRN, color: '#fff', borderRadius: 24, padding: '8px 40px', fontSize: 56, fontWeight: 900, ...tileP(t2) }}>one-face cubes</div>}
      <Chip x={1500} y={650} center start={wf(scene, 1, 'biggest')} color={C.muted} soft size={52}>biggest volume?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={125} w={1240} />
    <ChoiceRow x={60} y={585} />
    <Box s={22} cx={1600} cy={215} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: count the core ----------
const BX = 520, BY = 500, BS = 60;
const Core: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const coreK = ease(f, wf(scene, 0, 'hide inside'), 24);
  const peel = bump(f, wf(scene, 1, 'strip'), 90);
  const P = proj(5, 3, BS, BX, BY);
  const two = wf(scene, 1, 'loses two');
  const L4 = at(scene, 3);
  const [lx, ly] = P(5, 2.5, 0);
  const [rx, ry] = P(2.5, 5, 0);
  const [vx, vy] = P(5, 0, 1.5);
  const cxs = sq(scene, 3, 'x x y', 'core is');
  const c1 = P(4, 2.5, 1);
  const c2 = P(2.5, 4, 1);
  const c3 = P(4, 1, 1.5);
  return (
    <>
      <Box s={BS} cx={BX} cy={BY} shell={1 - 0.78 * coreK} core={coreK} peel={peel} />
      {[[lx + 90, ly + 50], [rx - 90, ry + 50], [vx + 90, vy]].map((p, i) => (
        <At key={i} p={[p[0], p[1]]} start={two + i * 4} end={L4} color={GRN}>−2</At>
      ))}
      <Eq x={1000} y={250} start={wf(scene, 2, 'x is')} tex={T`${X_} = \text{side} - 2`} size={64} />
      <Eq x={1000} y={370} start={wf(scene, 2, 'y is')} tex={T`${Y_} = \text{height} - 2`} size={64} />
      <At p={c1} start={cxs[0]} dx={50} dy={40}>x</At>
      <At p={c2} start={cxs[1]} dx={-50} dy={40}>x</At>
      <At p={c3} start={cxs[2]} dx={50}>y</At>
      <Eq x={1000} y={540} start={wf(scene, 3, 'x squared')} tex={T`\text{bare} = ${X_}^2 ${Y_}`} size={72} />
      <Res y={140} start={wf(scene, 3, 'x squared', 0, 40)} tex={T`\text{bare} = x^2 y`} />
    </>
  );
};

const Faces: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = proj(5, 3, BS, BX, BY + 20);
  const gt = ease(f, wf(scene, 0, 'skip'), 20);
  const gs = ease(f, at(scene, 2), 20);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const topC = P(2.5, 2.5, 3);
  const rC = P(5, 2.5, 1.5);
  const lC = P(2.5, 5, 1.5);
  return (
    <>
      <Box s={BS} cx={BX} cy={BY + 20} g={{ t: gt, r: gs, l: gs }} />
      <Res y={140} start={0} tex={T`\text{bare} = x^2 y`} />
      <Chip x={1000} y={340} start={wf(scene, 0, 'touch')} end={L2} color={C.muted} soft size={52}>touches 2 faces</Chip>
      <At p={topC} start={wf(scene, 1, 'x by x')} color={C.ink} size={48} italic={false}>x by x</At>
      <Label x={1000} y={330} center={false} start={wf(scene, 1, 'top and bottom')} color={C.muted}>top + bottom</Label>
      <Eq x={1000} y={385} start={wf(scene, 1, 'two x squared')} tex={T`2${X_}^2`} size={72} />
      <At p={rC} start={wf(scene, 2, 'x by y')} color={C.ink} size={48} italic={false}>x by y</At>
      <At p={lC} start={wf(scene, 2, 'x by y')} color={C.ink} size={48} italic={false}>x by y</At>
      <Label x={1000} y={490} center={false} start={wf(scene, 2, 'four sides')} color={C.muted}>4 sides</Label>
      <Eq x={1000} y={545} start={wf(scene, 2, 'four x y')} tex={T`4${X_}${Y_}`} size={72} />
      <Res y={240} start={wf(scene, 2, 'four x y', 0, 14)} tex={T`\text{one-face} = 2x^2 + 4xy`} />
    </>
  );
};

const Equation: SceneComponent = ({ scene }) => {
  const e = wf(scene, 1, 'divide by');
  return (
    <>
      <Box s={22} cx={190} cy={290} shell={0.25} core={0.9} />
      <EqSplit x={960} y={200} center size={76} parts={[[T`${X_}^2 ${Y_}`, wf(scene, 0, 'x squared')], [T`{}= 2${X_}^2`, wf(scene, 0, 'equals')], [T`{}+ 4${X_}${Y_}`, wf(scene, 0, 'plus')]]} />
      <Chip x={960} y={330} center start={wf(scene, 1, 'at least')} color={VIO} soft size={52}>at least 1 bare cube</Chip>
      <Chip x={960} y={450} center start={wf(scene, 1, "isn't")} color={VIO} size={56}><Tex tex={T`x \neq 0`} size={56} color="#fff" /></Chip>
      <Chip x={960} y={570} center start={e} color={GRN} soft size={56}><Tex tex={T`\div x`} size={56} color={GRN} /></Chip>
      <Eq x={960} y={690} center start={wf(scene, 1, 'x y equals')} tex={T`${X_}${Y_} = 2${X_} + 4${Y_}`} size={80} />
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const rowVals = [[1, 2, 4, 8], [5, 6, 8, 12]];
  const dv = wf(scene, 2, 'divide eight');
  const xs = sq(scene, 3, 'five six eight twelve', 'so x is');
  const starts = [[dv, dv + 6, dv + 12, dv + 18], xs];
  return (
    <>
      <Eq x={100} y={190} start={wf(scene, 0, 'move four')} tex={T`${X_}${Y_} - 4${Y_} = 2${X_}`} size={64} />
      <Eq x={100} y={310} start={wf(scene, 0, 'y times')} tex={T`${Y_}(${X_} - 4) = 2${X_}`} size={64} />
      <Eq x={1000} y={170} start={wf(scene, 1, 'y equals')} tex={T`${Y_} = \dfrac{2${X_}}{${X_} - 4}`} size={64} />
      <Eq x={1000} y={330} start={wf(scene, 1, "that's")} tex={T`${Y_} = 2 + \dfrac{8}{${X_} - 4}`} size={64} />
      <Chip x={960} y={515} center start={wf(scene, 2, 'y is positive')} color={C.muted} soft size={52}>y &gt; 0 → (x − 4) &gt; 0, divides 8</Chip>
      <Eq x={160} y={625} start={dv} tex={T`${X_} - 4 =`} size={64} />
      <Eq x={160} y={740} start={xs[0] - 8} tex={T`${X_} =`} size={64} />
      {rowVals.map((vals, r) => vals.map((v, i) => (
        <Chip key={`${r}-${i}`} x={560 + i * 210} y={620 + r * 115} start={starts[r][i]} color={r === 0 ? VIO : GRN} soft size={60}>{v}</Chip>
      )))}
    </>
  );
};

// ---------- the table ----------
const ROWS: [number, number, string, number][] = [[5, 10, '7 × 7 × 12', 588], [6, 6, '8 × 8 × 8', 512], [8, 4, '10 × 10 × 6', 600], [12, 3, '14 × 14 × 5', 980]];
const COLX = [170, 390, 620, 1130];
const rowY = (r: number) => 240 + r * 95;
const Cell: React.FC<{ x: number; y: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, start, color = C.ink, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: 60, fontWeight: 900, color, opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * 12}px)` }}>{children}</div>;
};
const Boxes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ans = wf(scene, 5, 'nine hundred eighty');
  const end = lineEnd(scene, 5);
  const k = ['seven by seven by twelve', 'eight by eight by eight', 'ten by ten by six', 'fourteen by fourteen by five'];
  const xk = ['x is five', 'x is six', 'x is eight', 'x is twelve'];
  const yk = ['y is ten', 'y is six', 'y is four', 'y is three'];
  const vk = ['five hundred eighty-eight', 'five hundred twelve', 'six hundred', ''];
  const sqt = sq(scene, 4, 'times five', '');
  return (
    <>
      {['x', 'y', 'box', 'volume'].map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: COLX[i], top: 155, fontSize: 48, fontWeight: 800, color: C.muted, fontStyle: i < 2 ? 'italic' : 'normal' }}>{t}</div>
      ))}
      {f >= ans && <div style={{ position: 'absolute', left: 130, top: rowY(3) - 10, width: 1330, height: 92, borderRadius: 24, background: 'rgba(33,196,93,0.16)', border: `4px solid ${OK}`, opacity: ease(f, ans, 10) }} />}
      {ROWS.map(([x, y, b, v], r) => {
        const bs = r === 3 ? wf(scene, r, k[r]) : wf(scene, r, k[r]);
        const vs = r === 3 ? INF : wf(scene, r, vk[r]);
        return (
          <div key={r}>
            <Cell x={COLX[0]} y={rowY(r)} start={wf(scene, r, xk[r], 2)} color={GRN}>{x}</Cell>
            <Cell x={COLX[1]} y={rowY(r)} start={wf(scene, r, yk[r], 2)} color={GRN}>{y}</Cell>
            <Cell x={COLX[2]} y={rowY(r)} start={bs}>{b}</Cell>
            {r < 3 && <Cell x={COLX[3]} y={rowY(r)} start={vs}>{v}</Cell>}
            {r === 3 && f < ans && <Cell x={COLX[3]} y={rowY(r)} start={wf(scene, 3, 'box')} color={C.muted}>?</Cell>}
            {r === 3 && f >= ans && <div style={{ position: 'absolute', left: COLX[3], top: rowY(r), fontSize: 60, fontWeight: 900, color: OK, transform: `scale(${Math.min(1.25, pop(f, ans))})`, transformOrigin: '0 50%' }}>980</div>}
          </div>
        );
      })}
      <EqSplit x={170} y={650} parts={[[T`14^2 = {}`, wf(scene, 4, 'fourteen squared')], [T`196`, wf(scene, 4, 'one hundred ninety-six')]]} />
      <EqSplit x={760} y={650} parts={[[T`196 \times 5 = {}`, wf(scene, 4, 'times')], [f < ans ? T`?` : T`\textcolor{#21c45d}{980}`, sqt[1]]]} />
      <ChoiceRow x={170} y={765} start={ans} greenAt={wf(scene, 5, 'choice')} />
      <Confetti x={1620} y={420} start={ans} seed={5} />
      <Chime start={end} />
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const coreK = ease(f, wf(scene, 0, 'core'), 20);
  const p1 = sq(scene, 0, 'twelve twelve three');
  const t = sq(scene, 1, 'two one plus four times thirty-six');
  return (
    <>
      <Box n={14} h={5} s={24} cx={400} cy={480} shell={1 - 0.78 * coreK} core={coreK} />
      <EqSplit x={860} y={200} color={VIO} parts={[[T`12`, p1[0]], [T`{}\times 12`, p1[1]], [T`{}\times 3 = {}`, p1[2]], [T`432`, wf(scene, 0, 'four hundred thirty-two')]]} />
      <EqSplit x={860} y={370} parts={[[T`2 \times {}`, t[0]], [T`144`, t[1]], [T`{}+ 4 \times {}`, t[2]], [T`36`, wf(scene, 1, 'thirty-six')]]} />
      <Label x={860} y={450} center={false} start={t[1]} size={48} color={C.muted}>top &amp; bottom: 12 × 12</Label>
      <Label x={860} y={505} center={false} start={t[2]} size={48} color={C.muted}>4 sides: 12 × 3</Label>
      <EqSplit x={860} y={575} parts={[[T`= {}`, wf(scene, 1, 'four hundred thirty-two')], [T`432`, wf(scene, 1, 'four hundred thirty-two')]]} color={OK} />
      <Chip x={860} y={710} start={wf(scene, 1, 'also')} color={VIO} soft size={52}>= the bare count</Chip>
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 5);
  const pairs = ['1 \\times 8', '2 \\times 4', '4 \\times 2', '8 \\times 1'];
  const boxes = ['7 \\times 7 \\times 12', '8 \\times 8 \\times 8', '10 \\times 10 \\times 6', '14 \\times 14 \\times 5'];
  const g0 = wf(scene, 5, 'list');
  return (
    <>
      <Win from={0} to={L4}>
        <Eq x={100} y={180} start={wf(scene, 0, 'x y equals')} tex={T`${X_}${Y_} = 2${X_} + 4${Y_}`} size={64} />
        <Eq x={100} y={300} start={wf(scene, 0, 'move it')} tex={T`${X_}${Y_} - 2${X_} - 4${Y_} = 0`} size={64} />
        <EqSplit x={100} y={440} size={60} parts={[[T`(${gc('x - 4')})(${vc('y - 2')})`, wf(scene, 1, 'x minus four')], [T`{}= xy - 2x - 4y + 8`, wf(scene, 1, 'expands')]]} />
        <Chip x={100} y={560} start={wf(scene, 2, 'first three')} color={GRN} soft size={52}>first 3 terms = 0</Chip>
        <EqSplit x={100} y={670} size={80} lastColor={OK} parts={[[T`(x - 4)(y - 2) = {}`, wf(scene, 2, 'brackets multiply')], [T`8`, wf(scene, 2, 'eight')]]} />
      </Win>
      <Win from={L4} to={L5}>
        <Label x={960} y={190} start={wf(scene, 3, 'both brackets')} size={72} weight={900}>both negative?</Label>
        <Eq x={960} y={280} center start={wf(scene, 3, 'at least one')} tex={T`${Y_} \ge 1`} size={64} />
        <Eq x={960} y={400} center start={wf(scene, 3, 'negative one')} tex={T`${Y_} - 2 = -1`} size={80} />
        <Eq x={880} y={550} center start={wf(scene, 4, 'negative four')} tex={T`${X_} = -4`} size={80} />
        <Label x={1130} y={540} start={wf(scene, 4, 'negative four', 0, 12)} size={110} color={RED} weight={900}>✗</Label>
      </Win>
      <Win from={L5} to={INF}>
        <Chip x={960} y={170} center start={wf(scene, 5, 'two letters')} color={VIO} soft size={52}>2 letters multiply → brackets</Chip>
        {pairs.map((p, i) => (
          <div key={i}>
            <Eq x={460} y={300 + i * 115} start={g0 + i * 14} tex={vc(p)} size={64} />
            <Eq x={780} y={300 + i * 115} start={g0 + i * 14 + 6} tex={T`\to`} size={64} color={C.muted} />
            <Eq x={960} y={300 + i * 115} start={g0 + i * 14 + 10} tex={boxes[i]} size={64} color={C.muted} />
          </div>
        ))}
      </Win>
    </>
  );
};

// ---------- traps ----------
const TX = (i: number) => 120 + i * 340;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const eRed = wf(scene, 1, 'choice e');
  const ab = [wf(scene, 0, 'a'), wf(scene, 0, 'b'), wf(scene, 0, 'c')];
  const f14 = sq(scene, 1, 'fourteen fourteen six');
  const mix = [wf(scene, 2, 'the fourteen'), wf(scene, 2, 'the six')];
  return (
    <>
      {CHOICES.map((c, i) => {
        const red = i === 4 && f >= eRed;
        return (
          <div key={i} style={{ position: 'absolute', left: TX(i), top: 170, width: 310, textAlign: 'center', whiteSpace: 'nowrap', background: red ? RED : C.card, color: red ? '#fff' : C.ink, borderRadius: 22, padding: '8px 0', fontSize: 64, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', ...fadeUp(f, 0, 10) }}>
            <span style={{ color: red ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
      <Win from={0} to={L2}>
        {ab.map((s, i) => <Label key={i} x={TX(i) + 155} y={275} start={s} size={52} color={AMB} weight={900}>works</Label>)}
        <Chip x={TX(1) + 155} y={380} center start={wf(scene, 0, 'stop at')} color={RED} soft size={56}>stopped too early</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={300} y={430} size={72} parts={[[T`1176`, wf(scene, 1, 'one thousand')], [T`{}= 14`, f14[0]], [T`{}\times 14`, f14[1]], [T`{}\times 6`, f14[2]]]} />
      </Win>
      <Win from={L3} to={L4}>
        <Box n={14} h={5} s={13} cx={330} cy={410} />
        <Box n={10} h={6} s={15} cx={830} cy={415} />
        <div style={{ position: 'absolute', left: 330, top: 560, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900 }}>
          <span style={{ border: f >= mix[0] ? `4px solid ${RED}` : '4px solid transparent', borderRadius: 14, padding: '0 8px' }}>14</span> × 14 × 5
        </div>
        <div style={{ position: 'absolute', left: 830, top: 560, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900 }}>
          10 × 10 × <span style={{ border: f >= mix[1] ? `4px solid ${RED}` : '4px solid transparent', borderRadius: 14, padding: '0 8px' }}>6</span>
        </div>
        <Eq x={1110} y={455} start={mix[1] + 6} tex={T`\to`} size={72} color={C.muted} />
        <Eq x={1250} y={455} start={mix[1] + 8} tex={T`\textcolor{#ef4343}{14 \times 14 \times 6}`} size={64} />
        <Label x={1450} y={570} start={mix[1] + 12} size={52} color={RED}>mixed two boxes</Label>
      </Win>
      <Win from={L4} to={INF}>
        <EqSplit x={220} y={400} size={64} color={VIO} parts={[[T`\text{bare: } 12 \times 12 \times 4 = {}`, wf(scene, 3, 'five hundred seventy-six', 0, -12)], [T`576`, wf(scene, 3, 'five hundred seventy-six')]]} />
        <EqSplit x={220} y={540} size={64} color={GRN} parts={[[T`\text{one-face: } {}`, wf(scene, 3, 'four hundred eighty', 0, -12)], [T`480`, wf(scene, 3, 'four hundred eighty')]]} />
        <Label x={1250} y={430} start={wf(scene, 3, 'not equal')} size={150} color={RED} weight={900}>≠</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tw = wf(scene, 1, 'twice');
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 190, fontSize: 60, fontWeight: 700, whiteSpace: 'nowrap', ...fadeUp(f, 0) }}>Same <V>a</V> × <V>a</V> × <V>b</V> box, at least one cube with no paint.</div>
      <div style={{ position: 'absolute', left: 60, top: 330, fontSize: 60, fontWeight: 700, whiteSpace: 'nowrap', ...fadeUp(f, wf(scene, 1, 'but now')) }}>Now: one-face cubes = <Mk on={tw}>2 ×</Mk> bare cubes.</div>
      <div style={{ position: 'absolute', left: 60, top: 470, fontSize: 60, fontWeight: 900, color: GRN, whiteSpace: 'nowrap', ...fadeUp(f, wf(scene, 1, 'largest')) }}>Largest volume?</div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 190, fontSize: 56, fontWeight: 700, whiteSpace: 'nowrap' }}>Same <V>a</V> × <V>a</V> × <V>b</V> box, at least one cube with no paint.</div>
    <div style={{ position: 'absolute', left: 60, top: 320, fontSize: 56, fontWeight: 700, whiteSpace: 'nowrap' }}>Now: one-face cubes = <span style={{ fontWeight: 900, color: GRN }}>2 ×</span> bare cubes.</div>
    <div style={{ position: 'absolute', left: 60, top: 450, fontSize: 56, fontWeight: 900, color: GRN, whiteSpace: 'nowrap' }}>Largest volume?</div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const ans = wf(scene, 4, 'one hundred forty-four');
  return (
    <>
      <EqSplit x={100} y={170} parts={[[T`2${X_}^2 ${Y_}`, wf(scene, 0, 'two x squared y')], [T`{}= 2${X_}^2`, wf(scene, 0, 'equals')], [T`{}+ 4${X_}${Y_}`, wf(scene, 0, 'plus')]]} />
      <Chip x={900} y={172} start={wf(scene, 0, 'divide by')} color={GRN} soft size={56}><Tex tex={T`\div 2x`} size={56} color={GRN} /></Chip>
      <Eq x={100} y={300} start={wf(scene, 1, 'that gives')} tex={T`${X_}${Y_} = ${X_} + 2${Y_}`} />
      <EqSplit x={100} y={420} parts={[[T`(${X_} - 2)(${Y_} - 1)`, wf(scene, 1, 'x minus two')], [T`{}= 2`, wf(scene, 1, 'is two')]]} />
      <EqSplit x={100} y={560} size={56} parts={[[T`1 \times 2`, wf(scene, 2, 'one times two')], [T`{}\to x = 3, y = 3 \to {}`, wf(scene, 2, 'one times two', 0, 30)], [T`5 \times 5 \times 5`, wf(scene, 2, 'five by five by five')]]} />
      <EqSplit x={100} y={670} size={56} parts={[[T`2 \times 1`, wf(scene, 2, 'two times one')], [T`{}\to x = 4, y = 2 \to {}`, wf(scene, 2, 'two times one', 0, 30)], [T`6 \times 6 \times 4`, wf(scene, 2, 'six by six by four')]]} />
      <Win from={L4} to={INF}>
        <EqSplit x={1220} y={170} parts={[[T`5^3 = {}`, wf(scene, 3, 'five cubed')], [T`125`, wf(scene, 3, 'one hundred twenty-five')]]} />
        <EqSplit x={1220} y={290} parts={[[T`6 \times 6 \times 4`, wf(scene, 3, 'six by six by four')], [f < ans ? T`{}= {?}` : T`{}\textcolor{#21c45d}{= 144}`, wf(scene, 3, 'with a volume')]]} />
        <Chip x={1220} y={410} start={wf(scene, 3, 'bigger')} color={GRN} soft size={56}>bigger</Chip>
        <Confetti x={1560} y={640} start={end} seed={9} />
        <Badge x={1560} y={640} value="144" start={ans} />
      </Win>
      <Chime start={end} />
      <span style={{ display: 'none' }}>{L5}</span>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const b = bump(f, wf(scene, 1, 'unpainted'), 50);
  return (
    <>
      <Label x={960} y={240} start={wf(scene, 0, 'shrink')} end={L2} size={74} weight={900}>Shrink each length by 2</Label>
      <Label x={960} y={360} start={wf(scene, 0, 'count the inside')} end={L2} size={64} color={C.muted}>count the inside</Label>
      <Chip x={960} y={520} center start={wf(scene, 0, 'then factor')} end={L2} color={VIO} soft size={62}>then factor into two brackets</Chip>
      <Win from={L2} to={wf(scene, 1, 'have a great one')}><Box s={64} cx={960} cy={480} shell={1 - 0.78 * b} core={b} /></Win>
      <SignOff start={wf(scene, 1, 'have a great one')} text="Have a great one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-core': Core,
  'sol1-faces': Faces,
  'sol1-equation': Equation,
  'sol1-solve': Solve,
  'sol1-boxes': Boxes,
  'sol1-check': Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 5 x 5 x 3 sample box, core visible, one face's inner rectangle green. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Inside', 'Ties', <span key="o" style={{ color: RED }}>Outside?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <Box s={68} cx={330} cy={300} shell={0.3} core={1} g={{ r: 1 }} w={660} hh={600} />
    </div>
  </ThumbFrame>
);

export type { Scene };
