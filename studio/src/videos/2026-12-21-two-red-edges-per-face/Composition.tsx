import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-two-red-edges-per-face';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const RED = '#e5484d'; // paint
const BLUE = '#3b82f6'; // paint
const TRAP = '#ef4343'; // trap cards only
const GREY = '#c7c7c7';
const MUT = '#8d9ab3';
const OK = C.green;
const NAVY = '#4a5a7a';
// direction tags (chips only, never the paint)
const DC: Record<string, string> = { lr: '#7b61ff', fb: '#f59e0b', up: '#0cc281' };
const DNAME: Record<string, string> = { lr: 'left-right', fb: 'front-back', up: 'upright' };

// ---------- cube model ----------
// vertex "xyz": x 0 left / 1 right, y 0 front / 1 back, z 0 bottom / 1 top
type G = { x: number; y: number; k: number };
const G0: G = { x: 110, y: 800, k: 0.95 };
const P = (v: string, g: G): [number, number] => {
  const x = +v[0], y = +v[1], z = +v[2];
  return [g.x + g.k * (400 * x + 220 * y), g.y - g.k * (400 * z + 160 * y)];
};
// edge id -> [vertex, vertex, direction]
const EDGES: Record<string, [string, string, string]> = {
  Tf: ['001', '101', 'lr'], Tb: ['011', '111', 'lr'], Bf: ['000', '100', 'lr'], Bb: ['010', '110', 'lr'],
  Tl: ['001', '011', 'fb'], Tr: ['101', '111', 'fb'], Bl: ['000', '010', 'fb'], Br: ['100', '110', 'fb'],
  UFL: ['000', '001', 'up'], UFR: ['100', '101', 'up'], UBL: ['010', '011', 'up'], UBR: ['110', '111', 'up'],
};
const ALL = Object.keys(EDGES);
const HIDDEN = ['Bb', 'Bl', 'UBL']; // the three edges at the hidden corner 010
const FACE_E: Record<string, string[]> = {
  top: ['Tf', 'Tb', 'Tl', 'Tr'], bottom: ['Bf', 'Bb', 'Bl', 'Br'], front: ['Tf', 'Bf', 'UFL', 'UFR'],
  back: ['Tb', 'Bb', 'UBL', 'UBR'], left: ['Tl', 'Bl', 'UFL', 'UBL'], right: ['Tr', 'Br', 'UFR', 'UBR'],
};
const FACE_V: Record<string, string[]> = {
  top: ['001', '101', '111', '011'], bottom: ['000', '100', '110', '010'], front: ['000', '100', '101', '001'],
  back: ['010', '110', '111', '011'], left: ['000', '010', '011', '001'], right: ['100', '110', '111', '101'],
};
const FACES = ['top', 'bottom', 'front', 'back', 'left', 'right'];
const FNAME: Record<string, string> = { top: 'Top', bottom: 'Bottom', front: 'Front', back: 'Back', left: 'Left', right: 'Right' };
const dirOf = (e: string) => EDGES[e][2];

// paintings (verify.py asserts the same sets)
const E1 = ['Bf', 'Tb', 'Tl', 'Br', 'UFL', 'UBR']; // all diagonal (thumb example)
const E2 = ['Tf', 'Tb', 'Tl', 'Br', 'UFL', 'UBR']; // one side pair: Top gets 3
const E3 = ['Tf', 'Tb', 'Bl', 'Br', 'UFL', 'UBR']; // two side pairs
const EV = ['Tf', 'Br', 'UBL']; // variant example

type Paint = { e: string; s: number; end?: number; c?: string };
const vis = (f: number, s: number, e?: number) => ease(f, s, 8) * (e === undefined ? 1 : 1 - ease(f, e - 8, 8));
const edgeByVerts = (a: string, b: string) => ALL.find((k) => (EDGES[k][0] === a && EDGES[k][1] === b) || (EDGES[k][0] === b && EDGES[k][1] === a))!;
// turn the cube a quarter turn about the vertical axis (x,y,z) -> (1-y,x,z)
const rotV = (v: string) => `${1 - +v[1]}${v[0]}${v[2]}`;
const rotEdge = (e: string) => edgeByVerts(rotV(EDGES[e][0]), rotV(EDGES[e][1]));

/** red staggered (gap), everything else blue, all at once at `s`. */
const paintSet = (red: string[], s: number, gap = 5, end?: number, blue = true): Paint[] => [
  ...(blue ? ALL.filter((e) => !red.includes(e)).map((e) => ({ e, s, end, c: BLUE })) : []),
  ...red.map((e, i) => ({ e, s: s + i * gap, end, c: RED })),
];

const faceCenter = (fc: string, g: G): [number, number] => {
  const ps = FACE_V[fc].map((v) => P(v, g));
  return [ps.reduce((a, p) => a + p[0], 0) / 4, ps.reduce((a, p) => a + p[1], 0) / 4];
};

const Cube: React.FC<{
  g?: G; paint?: Paint[]; glow?: Paint[]; faces?: [string, number, number?, string?][];
  badges?: [string, string, number, number?, string?][]; tags?: [string, string, number, string?, number?, number?][];
  sw?: number; w?: number; h?: number; show?: number; plain?: boolean;
}> = ({ g = G0, paint = [], glow = [], faces = [], badges = [], tags = [], sw = 1, w = 1920, h = 1080, show = -100, plain = false }) => {
  const f = useCurrentFrame();
  const dash = (e: string) => (HIDDEN.includes(e) ? { strokeDasharray: `${14 * sw} ${11 * sw}` } : {});
  const seg = (p: Paint, i: number, width: number, color: string) => {
    if (f < p.s) return null;
    const [a, b] = EDGES[p.e];
    const A = P(a, g), B = P(b, g);
    const t = ease(f, p.s, 10);
    return <line key={`${p.e}${i}`} x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * t} y2={A[1] + (B[1] - A[1]) * t} stroke={p.c ?? color} strokeWidth={width} strokeLinecap="round" opacity={vis(f, p.s, p.end)} {...dash(p.e)} />;
  };
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, show, 8) }} width={w} height={h}>
      {faces.map(([fc, s, e, c], i) => f >= s && (
        <polygon key={i} points={FACE_V[fc].map((v) => P(v, g).join(',')).join(' ')} fill={c ?? 'rgba(123,97,255,0.14)'} opacity={vis(f, s, e)} />
      ))}
      {ALL.map((e) => {
        const [a, b] = EDGES[e];
        const A = P(a, g), B = P(b, g);
        return <line key={e} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={GREY} strokeWidth={9 * sw} strokeLinecap="round" {...dash(e)} />;
      })}
      {glow.map((p, i) => seg(p, i, 30 * sw, 'rgba(245,159,10,0.35)'))}
      {paint.map((p, i) => seg(p, i, 14 * sw, RED))}
      {!plain && Object.keys(FACE_V).length > 0 && ['000', '100', '110', '010', '001', '101', '111', '011'].map((v) => {
        const p = P(v, g);
        return <circle key={v} cx={p[0]} cy={p[1]} r={9 * sw} fill="#9aa3b5" />;
      })}
      {tags.map(([e, label, s, col, end, tt = 0.5], i) => {
        if (f < s) return null;
        const [a, b] = EDGES[e];
        const A = P(a, g), B = P(b, g);
        const m: [number, number] = [A[0] + (B[0] - A[0]) * tt, A[1] + (B[1] - A[1]) * tt];
        return (
          <g key={i} transform={`translate(${m[0]} ${m[1]}) scale(${pop(f, s)})`} opacity={vis(f, s, end)}>
            <circle r={26 * sw} fill={col ?? NAVY} stroke="#fff" strokeWidth={4} />
            <text textAnchor="middle" y={13 * sw} fontSize={34 * sw} fontWeight={900} fill="#fff">{label}</text>
          </g>
        );
      })}
      {badges.map(([fc, t, s, end, col], i) => {
        if (f < s) return null;
        const [x, y] = faceCenter(fc, g);
        const bad = t.includes('✗');
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${Math.min(1.1, pop(f, s))})`} opacity={vis(f, s, end)}>
            <circle r={(bad ? 40 : 36) * sw} fill={col ?? (bad ? TRAP : OK)} stroke="#fff" strokeWidth={4} />
            <text textAnchor="middle" y={15 * sw} fontSize={46 * sw} fontWeight={900} fill="#fff">{t}</text>
          </g>
        );
      })}
    </svg>
  );
};

// ---------- text pieces ----------
const T: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(${center ? '-50%' : '0'}, ${(1 - p) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: p * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Stamp: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 54, top: y - 54, width: 108, height: 108, borderRadius: '50%', border: `10px solid ${TRAP}`, color: TRAP, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900, background: '#fff', transform: `rotate(-10deg) scale(${Math.min(1.12, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>✗</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
/** Renders children only while a <= frame < b (scene-relative). */
const Ph: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b = INF, children }) => {
  const f = useCurrentFrame();
  return f >= a && f < b ? <>{children}</> : null;
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; s?: number; size?: number }> = ({ x, y, w, s = 4, size = 50 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.35, opacity: ease(f, s, 10) }}>
      Each of the 12 edges of a cube is painted red or blue so that every face has exactly 2 red edges. How many paintings are there?
    </div>
  );
};
const CHOICES = ['8', '12', '20', '24', '36'];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; pulses?: number[]; start?: number; greenAt?: number }> = ({ x, y, w = 1000, pulses = [], start = 0, greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14, opacity: ease(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? C.violet : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 54, fontWeight: 800, lineHeight: 1.2, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : MUT, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- face scoreboard ----------
const TW = 300, TH = 190;
const Board: React.FC<{ x: number; y: number; red: string[]; start: number; gap?: number; hint?: boolean; faces?: string[]; cols?: number }> = ({ x, y, red, start, gap = 10, hint = false, faces = FACES, cols = 3 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {faces.map((fc, i) => {
        const tx = x + (i % cols) * (TW + 20), ty = y + Math.floor(i / cols) * (TH + 20);
        const es = FACE_E[fc];
        const mine = red.filter((e) => es.includes(e));
        const times = mine.map((e) => start + red.indexOf(e) * gap);
        const n = times.filter((t) => f >= t + 8).length;
        const last = Math.max(0, ...times);
        const bad = mine.length >= 3, good = mine.length === 2;
        const flash = bad && f >= last + 8 ? 0.5 + 0.5 * Math.sin((f - last) / 3) : 0;
        const dirs = [...new Set(es.map(dirOf))];
        return (
          <div key={fc} style={{ position: 'absolute', left: tx, top: ty, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 24, background: bad && n >= 3 ? `rgba(239,67,67,${0.12 + 0.2 * flash})` : '#fff', border: `5px solid ${bad && n >= 3 ? TRAP : good && n >= 2 ? OK : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <div style={{ position: 'absolute', left: 20, top: 10, fontSize: 46, fontWeight: 900 }}>{FNAME[fc]}</div>
            <div style={{ position: 'absolute', left: 16, top: 84, display: 'flex', alignItems: 'center', gap: mine.length >= 3 ? 6 : 10, whiteSpace: 'nowrap' }}>
              {[0, 1, 2].map((s) => {
                if (s === 2 && mine.length < 3) return null;
                const here = mine[s];
                const shown = here !== undefined && f >= times[s];
                const hc = hint && s < 2 ? DC[dirs[s]] : undefined;
                return (
                  <div key={s} style={{ width: mine.length >= 3 ? 50 : 62, height: mine.length >= 3 ? 50 : 62, borderRadius: '50%', boxSizing: 'border-box', background: shown ? DC[dirOf(here)] : '#f1f3f8', border: shown ? '4px solid #fff' : hc ? `5px dashed ${hc}` : `4px solid ${C.line}`, boxShadow: shown ? `0 0 0 4px ${RED}` : 'none', transform: `scale(${shown ? Math.min(1.15, pop(f, times[s])) : 1})` }} />
                );
              })}
              <div style={{ fontSize: mine.length >= 3 ? 44 : 52, fontWeight: 900, color: MUT, marginLeft: 2 }}>/ 2</div>
            </div>
            {good && n >= 2 && <div style={{ position: 'absolute', right: 14, top: 8, fontSize: 56, fontWeight: 900, color: OK, transform: `scale(${Math.min(1.1, pop(f, last + 8))})` }}>✓</div>}
            {bad && n >= 3 && <div style={{ position: 'absolute', right: 14, top: 8, fontSize: 56, fontWeight: 900, color: TRAP }}>✗</div>}
          </div>
        );
      })}
    </>
  );
};

// ---------- end-on square and mini squares ----------
const SQ: [number, number][] = [[0, 1], [1, 1], [1, 0], [0, 0]]; // FL, FR, BR, BL as (x, y-from-top)
const DOTN = ['FL', 'FR', 'BR', 'BL'];
const Square: React.FC<{ x: number; y: number; s: number; red?: [number, number][]; side?: [number, string, number, string?][]; start?: number; names?: number }> = ({ x, y, s, red = [], side = [], start = 0, names }) => {
  const f = useCurrentFrame();
  const pos = (i: number): [number, number] => [x + SQ[i][0] * s, y + SQ[i][1] * s];
  const lab: [string, number, number][] = [['Front', x + s / 2, y + s + 14], ['Back', x + s / 2, y - 66], ['Left', x - 22, y + s / 2 - 28], ['Right', x + s + 22, y + s / 2 - 28]];
  const sideLab = ['Front', 'Right', 'Back', 'Left'];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <rect x={x} y={y} width={s} height={s} fill="rgba(12,194,129,0.07)" stroke={DC.up} strokeWidth={8} />
        {[0, 1, 2, 3].map((i) => {
          const r = red.find((q) => q[0] === i);
          const [px, py] = pos(i);
          const on = r !== undefined && f >= r[1];
          return <circle key={i} cx={px} cy={py} r={on ? 26 : 20} fill={on ? RED : '#fff'} stroke={on ? '#fff' : MUT} strokeWidth={on ? 5 : 6} />;
        })}
      </svg>
      {names !== undefined && DOTN.map((n, i) => {
        const [px, py] = pos(i);
        const dx = SQ[i][0] ? 40 : -40 - 84, dy = SQ[i][1] ? 22 : -78;
        return <div key={n} style={{ position: 'absolute', left: px + dx, top: py + dy, fontSize: 40, fontWeight: 900, color: DC.up, opacity: ease(f, names, 8) }}>{n}</div>;
      })}
      {lab.map(([t, lx, ly]) => {
        const i = sideLab.indexOf(t);
        const sv = side.find((q) => q[0] === i);
        const base = t === 'Left' ? lx - 150 : t === 'Right' ? lx : lx - 75;
        return (
          <div key={t} style={{ position: 'absolute', left: base, top: ly, width: t === 'Left' || t === 'Right' ? 150 : 150, textAlign: t === 'Left' ? 'right' : t === 'Right' ? 'left' : 'center', fontSize: 44, fontWeight: 800, color: MUT, whiteSpace: 'nowrap' }}>
            {t}{sv && f >= sv[2] && <span style={{ color: sv[3] ?? C.ink, fontSize: 56, fontWeight: 900, marginLeft: 8 }}>{sv[1]}</span>}
          </div>
        );
      })}
    </div>
  );
};
/** small square: dots at corners (mode 'dots', ids 0-3) or highlighted sides (mode 'sides'). */
const Mini: React.FC<{ x: number; y: number; s: number; pair: [number, number]; mode: 'dots' | 'sides'; start: number; label?: string; labelColor?: string; labelSize?: number }> = ({ x, y, s, pair, mode, start, label, labelColor, labelSize = 40 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 8);
  const corners: [number, number][] = [[x, y + s], [x + s, y + s], [x + s, y], [x, y]];
  const sides: [number, number, number, number][] = [[x, y + s, x + s, y + s], [x + s, y + s, x + s, y], [x + s, y, x, y], [x, y, x, y + s]];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `scale(${0.9 + 0.1 * o})`, transformOrigin: `${x + s / 2}px ${y + s / 2}px` }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <rect x={x} y={y} width={s} height={s} fill="#fff" stroke={mode === 'dots' ? '#b8e8d6' : '#d6cfff'} strokeWidth={6} />
        {mode === 'sides' && sides.map((q, i) => pair.includes(i) && <line key={i} x1={q[0]} y1={q[1]} x2={q[2]} y2={q[3]} stroke={RED} strokeWidth={14} strokeLinecap="round" />)}
        {mode === 'dots' && corners.map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={pair.includes(i) ? 17 : 11} fill={pair.includes(i) ? RED : '#e9ecf3'} stroke="#fff" strokeWidth={3} />)}
      </svg>
      {label && <div style={{ position: 'absolute', left: x - 30, width: s + 60, top: y + s + 14, textAlign: 'center', fontSize: labelSize, fontWeight: 900, color: labelColor ?? C.ink, whiteSpace: 'nowrap' }}>{label}</div>}
    </div>
  );
};
const TOPPAIRS: [number, number][] = [[0, 2], [1, 3], [0, 1], [1, 2], [2, 3], [3, 0]]; // 2 parallel, 4 corner
const PAIRS: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]]; // 4 side pairs, 2 diagonals

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 0, 0.5), b = at(scene, 0, 0.8);
  const bar = ease(f, b, 8);
  return (
    <>
      <Cube plain />
      {f >= a && (
        <div style={{ position: 'absolute', left: 900, top: 250, fontSize: 240, fontWeight: 900, color: C.ink, lineHeight: 1, transform: `scale(${Math.min(1.1, pop(f, a))})`, transformOrigin: '30% 60%' }}>8?</div>
      )}
      {f >= b && <div style={{ position: 'absolute', left: 880, top: 385, width: 380 * bar, height: 20, borderRadius: 10, background: TRAP, transform: 'rotate(-10deg)', transformOrigin: '0 50%' }} />}
      <Stamp x={1450} y={400} start={b + 6} />
      <T x={900} y={560} start={at(scene, 1, 0.45)} size={130} weight={900} color={MUT}>+ ?</T>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L4 = at(scene, 3);
  const pulses = CHOICES.map((_, i) => L4 + 8 + i * 28);
  return (
    <>
      <Cube paint={paintSet(E1, L2 + 6, 5)} badges={[['top', '2', L2 + 50], ['front', '2', L2 + 62], ['right', '2', L2 + 74]]} />
      <QCard x={880} y={130} w={1000} s={6} />
      <ChoiceRow x={880} y={470} pulses={pulses} start={10} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const rot = E1.map(rotEdge);
  return (
    <>
      <Cube
        paint={paintSet(E1, 0, 0)}
        faces={[['top', at(scene, 0, 0.15), at(scene, 0, 0.45), 'rgba(123,97,255,0.16)'], ['front', at(scene, 0, 0.4), at(scene, 0, 0.7), 'rgba(123,97,255,0.16)'], ['right', at(scene, 0, 0.65), at(scene, 0, 0.95), 'rgba(123,97,255,0.16)']]}
        tags={ALL.map((e, i) => [e, String(i + 1), L1 + 4 + i * 4, undefined, undefined, e === 'Bb' ? 0.8 : e === 'UBL' ? 0.3 : 0.5] as [string, string, number, undefined, undefined, number])}
      />
      <Chip x={880} y={180} start={at(scene, 0, 0.1)} end={L1} color={RED} size={56}>2 red</Chip>
      <Chip x={1120} y={180} start={at(scene, 0, 0.2)} end={L1} color={BLUE} size={56}>2 blue</Chip>
      <T x={1380} y={186} start={at(scene, 0, 0.3)} end={L1} size={52} color={MUT}>on every face</T>
      <T x={880} y={180} start={L1 + 4} size={60} weight={900} color={C.violet}>fixed cube: 12 labelled edges</T>
      <Cube g={{ x: 900, y: 640, k: 0.42 }} sw={0.55} paint={paintSet(E1, L1 + 40, 0)} plain />
      <T x={1200} y={470} start={L1 + 60} size={110} weight={900} color={TRAP}>≠</T>
      <Cube g={{ x: 1340, y: 640, k: 0.42 }} sw={0.55} paint={[...ALL.filter((e) => !rot.includes(e)).map((e) => ({ e, s: L1 + 70, c: BLUE })), ...rot.map((e) => ({ e, s: L1 + 70, c: RED }))]} plain />
      <T x={880} y={700} start={L1 + 90} size={56} weight={900}>a turned copy counts as different</T>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Cube g={{ x: 60, y: 640, k: 0.55 }} sw={0.65} plain />
    <QCard x={460} y={100} w={940} s={0} />
    <ChoiceRow x={460} y={520} w={940} start={0} />
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: counting ----------
const SolCount: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Cube badges={[['top', '2', at(scene, 0, 0.3)], ['front', '2', at(scene, 0, 0.4)], ['right', '2', at(scene, 0, 0.5)]]}
        faces={[['top', L1 + 24, L1 + 120, 'rgba(229,72,77,0.18)'], ['front', L1 + 24, L1 + 120, 'rgba(229,72,77,0.18)']]}
        paint={[{ e: 'Tf', s: L1 + 10, c: RED }]} glow={[{ e: 'Tf', s: L1 + 10 }]} />
      <T x={880} y={200} start={at(scene, 0, 0.3)} size={72} weight={900}>6 faces × 2 = 12</T>
      <T x={880} y={330} start={L1 + 30} size={56} color={MUT}>one red edge lights up 2 faces</T>
      <T x={880} y={460} start={at(scene, 1, 0.55)} size={72} weight={900} color={RED}>12 ÷ 2 = 6 red edges</T>
    </>
  );
};

// ---------- solution 1: directions ----------
const SolDirs: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const dirPaint: Paint[] = ALL.map((e) => ({ e, s: at(scene, 0, dirOf(e) === 'lr' ? 0.35 : dirOf(e) === 'fb' ? 0.55 : 0.75), c: DC[dirOf(e)] }));
  const greyUp: Paint[] = ALL.filter((e) => dirOf(e) === 'up').map((e) => ({ e, s: L[1] + 6, end: L[3], c: '#e4e6ec' }));
  const leg = (d: string, i: number, s: number) => (
    <>
      <Chip x={880} y={150 + i * 90} start={s} end={at(scene, 3, 0.55)} color={DC[d]} size={48}>{DNAME[d]} · 4 edges</Chip>
      <Chip x={880} y={150 + i * 90} start={at(scene, 3, 0.55)} color={DC[d]} size={48}>{DNAME[d]} · 2 red</Chip>
    </>
  );
  return (
    <>
      <Cube paint={[...dirPaint, ...greyUp]} faces={[['top', L[1] + 4, L[2], 'rgba(30,40,80,0.10)'], ['bottom', L[1] + 4, L[2], 'rgba(30,40,80,0.10)']]} />
      {leg('lr', 0, at(scene, 0, 0.35))}
      {leg('fb', 1, at(scene, 0, 0.55))}
      {leg('up', 2, at(scene, 0, 0.75))}
      <T x={880} y={440} start={L[1] + 20} end={L[3]} size={52} color={MUT}>top + bottom hold each of these once</T>
      <T x={880} y={520} start={L[2] + 10} end={L[3]} size={58} weight={900}>top + bottom: 2 + 2 = 4 red</T>
      <T x={880} y={610} start={at(scene, 2, 0.5)} end={L[3]} size={58} weight={900} color={DC.up}>uprights: 6 − 4 = 2</T>
      <T x={880} y={440} start={L[3] + 6} size={52} weight={900}>front + back: 2 + 2 = 4</T>
      <T x={880} y={520} start={L[3] + 30} size={52} weight={900} color={DC.fb}>front-back: 6 − 4 = 2</T>
      <T x={880} y={610} start={at(scene, 3, 0.5)} size={52} weight={900}>left + right: 2 + 2 = 4</T>
      <T x={880} y={690} start={at(scene, 3, 0.6)} size={52} weight={900} color={DC.lr}>left-right: 6 − 4 = 2</T>
    </>
  );
};

// ---------- solution 1: types ----------
const SolTypes: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const upGlow: Paint[] = ALL.filter((e) => dirOf(e) === 'up').map((e) => ({ e, s: 6, c: 'rgba(12,194,129,0.9)' }));
  const SX = 1130, SY = 235, SS = 220;
  return (
    <>
      <Cube paint={upGlow.map((p) => ({ ...p, c: DC.up }))} glow={upGlow.map((p) => ({ ...p, c: 'rgba(12,194,129,0.3)' }))} />
      <Ph a={0} b={L[1]}>
        <Square x={SX} y={SY} s={SS} start={L[0] + 10} names={L[0] + 40} red={[]} />
      </Ph>
      <Ph a={L[1]} b={at(scene, 1, 0.5)}>
        <Square x={SX} y={SY} s={SS} names={0} red={[[0, L[1] + 6], [1, L[1] + 18]]} />
      </Ph>
      <Ph a={at(scene, 1, 0.5)} b={L[3]}>
        <Square x={SX} y={SY} s={SS} names={0} red={[[0, 0], [2, 0]]} />
      </Ph>
      <Ph a={L[3]} b={L[4]}>
        <Square x={SX} y={SY} s={SS} names={0} red={[[0, 0], [2, 0]]} side={[[0, '1', L[3] + 20, RED], [1, '1', L[3] + 34, RED], [2, '1', L[3] + 48, RED], [3, '1', L[3] + 62, RED]]} />
      </Ph>
      <Ph a={L[4]}>
        <Square x={SX} y={SY} s={SS} names={0} red={[[0, 0], [1, 0]]} side={[[0, '2', L[4] + 20, RED], [2, '0', L[4] + 34, MUT], [3, '1', L[4] + 48, RED], [1, '1', L[4] + 62, RED]]} />
      </Ph>
      {PAIRS.map((pr, i) => (
        <Mini key={i} x={885 + i * 160} y={580} s={100} pair={pr} mode="dots" start={L[2] + 8 + i * 12}
          label={i < 4 ? 'side' : 'diag'} labelColor={i < 4 ? DC.up : MUT} labelSize={48} />
      ))}
      <T x={885} y={772} start={L[2] + 90} size={46} weight={900} color={DC.up}>4 side pairs share a face</T>
      <T x={1520} y={772} start={L[2] + 110} size={46} weight={900} color={MUT}>2 diagonals</T>
    </>
  );
};

// ---------- solution 1: cases ----------
const SolCases: SceneComponent = ({ scene }) => {
  const L = Array.from({ length: 12 }, (_, i) => at(scene, i));
    const BX = 880, BY = 140;
  return (
    <>
      {/* 22: rule */}
      <Ph a={0} b={L[1]}>
        <Cube />
        <Board x={BX} y={BY} red={[]} start={0} hint />
        <T x={880} y={600} start={L[0] + 20} size={56} weight={900}>each face: 2 directions</T>
        <T x={880} y={690} start={L[0] + 60} size={56} weight={900} color={C.violet}>their reds must add up to 2</T>
      </Ph>
      {/* 23-24: all diagonal */}
      <Ph a={L[1]} b={L[3]}>
        <Cube paint={paintSet(E1, L[1] + 4, 6)} />
        <Board x={BX} y={BY} red={E1} start={L[1] + 8} gap={9} />
        <T x={880} y={600} start={L[1] + 70} size={56} weight={900} color={OK}>all diagonal: 1 + 1 = 2 each</T>
        <T x={880} y={700} start={L[2] + 24} size={72} weight={900}>2 × 2 × 2 = 8</T>
      </Ph>
      {/* 25: one side pair */}
      <Ph a={L[3]} b={L[4]}>
        <Cube paint={paintSet(E2, L[3] + 4, 6)} faces={[['top', L[3] + 70, undefined, 'rgba(239,67,67,0.18)']]} />
        <Board x={BX} y={BY} red={E2} start={L[3] + 8} gap={9} />
        <T x={880} y={600} start={L[3] + 50} size={54} weight={900} color={TRAP}>Top: 2 + 1 = 3 ✗</T>
        <T x={880} y={690} start={L[3] + 90} size={50} color={MUT}>one side pair fails</T>
      </Ph>
      {/* 26: top full */}
      <Ph a={L[4]} b={L[5]}>
        <Cube paint={paintSet(['Tf', 'Tb'], L[4] + 4, 8, undefined, false)} />
        <Board x={BX} y={BY} red={['Tf', 'Tb']} start={L[4] + 8} gap={14} />
        <T x={880} y={600} start={L[4] + 30} size={54} weight={900} color={DC.lr}>Top is full: 2 left-right</T>
        <T x={880} y={690} start={L[4] + 70} size={54} weight={900} color={DC.fb}>front-back: 0 on Top</T>
      </Ph>
      {/* 27: front-back pair goes to the bottom */}
      <Ph a={L[5]} b={L[6]}>
        <Cube paint={[...paintSet(['Tf', 'Tb'], 0, 0, undefined, false), ...paintSet(['Bl', 'Br'], L[5] + 10, 10, undefined, false)]} />
        <Board x={BX} y={BY} red={['Tf', 'Tb', 'Bl', 'Br']} start={0} gap={0} />
        <T x={880} y={600} start={L[5] + 20} size={54} weight={900} color={DC.fb}>front-back pair: full on Bottom</T>
      </Ph>
      {/* 28: example */}
      <Ph a={L[6]} b={L[7]}>
        <Cube paint={paintSet(E3, L[6] + 4, 6)} />
        <Board x={BX} y={BY} red={E3} start={L[6] + 8} gap={9} />
        <T x={880} y={600} start={L[6] + 90} size={54} weight={900} color={OK}>every face: 2 ✓</T>
      </Ph>
      {/* 29-30: counting the second family */}
      <Ph a={L[7]} b={L[9]}>
        <Cube paint={paintSet(E3, 0, 0)} />
        <Chip x={880} y={160} start={L[7] + 10} color={NAVY} size={54}>diagonal direction: 3</Chip>
        <Chip x={880} y={280} start={L[7] + 60} color={NAVY} size={54}>top or bottom: 2</Chip>
        <Chip x={880} y={400} start={L[7] + 110} color={NAVY} size={54}>which diagonal: 2</Chip>
        <T x={880} y={560} start={L[8] + 20} size={80} weight={900}>3 × 2 × 2 = 12</T>
      </Ph>
      {/* 31-32: three side pairs */}
      <Ph a={L[9]} b={L[11]}>
        <Cube paint={paintSet(['Tf', 'Tb', 'Bl', 'Br'], 0, 0, undefined, false)} />
        <Board x={BX} y={BY} red={['Tf', 'Tb', 'Bl', 'Br']} start={0} gap={0} faces={['front', 'back', 'left', 'right']} cols={2} />
        <T x={1560} y={190} start={L[9] + 20} size={50} color={MUT} w={300}>1 red each so far</T>
        <T x={880} y={600} start={L[10] + 10} size={52} weight={900}>uprights must give 1 to each</T>
        <T x={880} y={690} start={L[10] + 50} size={52} weight={900} color={TRAP}>a side pair can't → 0 ✗</T>
      </Ph>
      {/* 33: total */}
      <Ph a={L[11]}>
        <Cube paint={paintSet(E3, 0, 0)} />
        <T x={880} y={170} start={L[11] + 4} size={90} weight={900}>8 + 12 = 20</T>
        <ChoiceRow x={880} y={380} start={L[11] + 20} greenAt={L[11] + 50} />
        <Chime start={at(scene, 11, 1)} />
      </Ph>
    </>
  );
};

// ---------- solution 2: parallel tops ----------
const SolPar: SceneComponent = ({ scene }) => {
  const L = Array.from({ length: 6 }, (_, i) => at(scene, i));
  return (
    <>
      <Ph a={0} b={L[1]}>
        <Cube faces={[['top', 10, undefined, 'rgba(123,97,255,0.16)']]} />
        <Mini x={1100} y={250} s={300} pair={[-1, -1]} mode="sides" start={L[0] + 20} />
        <T x={1000} y={170} start={L[0] + 20} size={60} weight={900}>Top face</T>
        <T x={1050} y={580} start={L[0] + 50} size={52} color={MUT}>2 reds per direction</T>
      </Ph>
      {TOPPAIRS.map((pr, i) => (
        <Mini key={i} x={885 + i * 160} y={160} s={100} pair={pr} mode="sides" start={L[1] + 10 + i * 14}
          label={i < 2 ? '=' : 'L'} labelColor={i < 2 ? DC.lr : DC.fb} labelSize={52} />
      ))}
      <T x={885} y={340} start={L[1] + 100} size={52} weight={900} color={DC.lr}>2 parallel</T>
      <T x={1290} y={340} start={L[1] + 110} size={52} weight={900} color={DC.fb}>4 at a corner</T>
      <Cube
        faces={[['top', L[1] + 4, L[2], 'rgba(123,97,255,0.12)']]}
        paint={[
          ...paintSet(['Tf', 'Tb'], L[2] + 4, 8, undefined, false),
          ...['Bf', 'Bb'].map((e) => ({ e, s: L[2] + 40, c: BLUE })),
          ...paintSet(['Bl', 'Br'], L[3] + 6, 10, undefined, false),
          ...(['UFL', 'UFR', 'UBL', 'UBR'].map((e) => ({ e, s: L[4] + 4, end: undefined as number | undefined, c: GREY }))).slice(0, 0),
          ...paintSet(['UFL', 'UBR'], L[4] + 30, 8, L[4] + 150, false),
          ...paintSet(['UFR', 'UBL'], L[4] + 160, 8, undefined, false),
        ]}
        badges={[['front', '1', L[4] + 6, L[4] + 150], ['right', '1', L[4] + 10, L[4] + 150], ['back', '1', L[4] + 14, L[4] + 150], ['left', '1', L[4] + 18, L[4] + 150]]}
      />
      <Chip x={885} y={420} start={L[2] + 20} color={DC.lr} size={50}>left-right: 2 / 2 used</Chip>
      <Chip x={885} y={520} start={L[3] + 20} color={DC.fb} size={50}>front-back: 2 / 2 used</Chip>
      <T x={885} y={620} start={L[4] + 20} size={54} weight={900} color={DC.up}>uprights: 2 ways</T>
      <T x={885} y={720} start={L[5] + 20} size={72} weight={900}>2 × 2 = 4</T>
    </>
  );
};

// ---------- solution 2: corner tops ----------
const MIXES: { b: string[]; label: string[]; ups: string[]; res: string; col: string }[] = [
  { b: ['Bf', 'Bl'], label: ['bottom:', 'front + left'], ups: [], res: '✗ 0', col: TRAP },
  { b: ['Bb', 'Br'], label: ['bottom:', 'back + right'], ups: ['UFL', 'UBR'], res: '2', col: OK },
  { b: ['Bf', 'Br'], label: ['bottom:', 'front + right'], ups: ['UBL', 'UBR'], res: '1', col: OK },
  { b: ['Bb', 'Bl'], label: ['bottom:', 'back + left'], ups: ['UFR', 'UBR'], res: '1', col: OK },
];
const SolCorner: SceneComponent = ({ scene }) => {
  const L = Array.from({ length: 7 }, (_, i) => at(scene, i));
  const cell = (i: number): [number, number] => [885 + (i % 2) * 520, 160 + Math.floor(i / 2) * 235];
  const resAt = [L[1] + 50, L[2] + 40, L[3] + 30, L[3] + 110];
  // main cube: which mix is on show
  const win: [number, number][] = [[L[1], L[2]], [L[2], L[3]], [L[3], L[3] + 100], [L[3] + 100, L[4]]];
  return (
    <>
      <Cube paint={paintSet(['Tf', 'Tl'], 6, 8, L[1], false).concat([{ e: 'Tb', s: 6, end: L[1], c: BLUE }, { e: 'Tr', s: 6, end: L[1], c: BLUE }])} />
      {MIXES.map((m, i) => (
        <Ph key={i} a={win[i][0]} b={win[i][1]}>
          <Cube
            paint={[
              { e: 'Tb', s: 0, c: BLUE }, { e: 'Tr', s: 0, c: BLUE },
              ...['Tf', 'Tl', ...m.b].map((e, j) => ({ e, s: win[i][0] + j * 6, c: RED })),
              ...(i === 0 ? ['UFL', 'UFR', 'UBL'].map((e) => ({ e, s: win[i][0] + 40, c: BLUE })).concat([{ e: 'Bb', s: win[i][0] + 40, c: BLUE }, { e: 'Br', s: win[i][0] + 40, c: BLUE }]) : []),
              ...(i === 1 ? ['Bf', 'Bl'].map((e) => ({ e, s: win[i][0], c: BLUE })) : []),
              ...(i === 2 ? ['Bb', 'Bl'].map((e) => ({ e, s: win[i][0], c: BLUE })) : []),
              ...(i === 3 ? ['Bf', 'Br'].map((e) => ({ e, s: win[i][0], c: BLUE })) : []),
              ...m.ups.map((e, j) => ({ e, s: win[i][0] + 40 + j * 10, c: RED })),
            ]}
            glow={i === 0 ? [{ e: 'UBR', s: win[i][0] + 50 }] : []}
          />
        </Ph>
      ))}
      <Ph a={L[0] + 30} b={L[6]}>
        {MIXES.map((m, i) => {
          const [cx, cy] = cell(i);
          return (
            <div key={i}>
              <Cube g={{ x: cx, y: cy + 150, k: 0.28 }} sw={0.5} plain show={L[0] + 24 + i * 10}
                paint={[...['Tf', 'Tl', ...m.b].map((e) => ({ e, s: L[0] + 24 + i * 10, c: RED })), ...['Tb', 'Tr'].map((e) => ({ e, s: L[0] + 24 + i * 10, c: BLUE }))]} />
              <T x={cx + 200} y={cy + 6} start={L[0] + 24 + i * 10} size={48} weight={800} color={MUT}>{m.label[0]}</T>
              <T x={cx + 200} y={cy + 62} start={L[0] + 24 + i * 10} size={48} weight={800} color={MUT}>{m.label[1]}</T>
              <Chip x={cx + 200} y={cy + 124} start={resAt[i]} color={m.col} size={46}>{m.res}</Chip>
            </div>
          );
        })}
      </Ph>
      <T x={885} y={650} start={L[4] + 10} end={L[5]} size={64} weight={900}>0 + 2 + 1 + 1 = 4</T>
      <T x={885} y={740} start={at(scene, 4, 0.5)} end={L[5]} size={64} weight={900} color={C.violet}>4 corner tops × 4 = 16</T>
      <Ph a={L[5]}>
        <T x={885} y={680} start={L[5] + 4} end={L[6]} size={90} weight={900} color={OK}>4 + 16 = 20</T>
      </Ph>
      <Ph a={L[6]}>
        <div style={{ position: 'absolute', left: 860, top: 120, width: 1020, height: 640, background: C.bg }} />
        <Chip x={885} y={150} start={L[6] + 6} color={C.violet} size={50}>Solution 1: directions</Chip>
        <T x={885} y={260} start={L[6] + 20} size={50} color={MUT}>spot the directions</T>
        <Chip x={885} y={390} start={L[6] + 60} color={C.primary} size={50}>Solution 2: face by face</Chip>
        <T x={885} y={500} start={L[6] + 74} size={50} color={MUT}>build it from the top</T>
        <T x={885} y={640} start={L[6] + 100} size={80} weight={900} color={OK}>both: 20</T>
      </Ph>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = Array.from({ length: 4 }, (_, i) => at(scene, i));
  const card = (i: number, letter: string, n: string) => (
    <Chip x={880} y={150} start={L[i] + 4} end={i < 3 ? L[i + 1] : undefined} color={TRAP} size={60}>Choice {letter}: {n}</Chip>
  );
  return (
    <>
      <Ph a={0} b={L[1]}><Cube paint={paintSet(E1, 8, 5)} /></Ph>
      <Ph a={L[1]} b={L[2]}><Cube paint={paintSet(E3, L[1] + 8, 5)} /></Ph>
      <Ph a={L[2]} b={L[3]}><Cube paint={paintSet(['Tf', 'Tb'], L[2] + 8, 6, undefined, false)} /></Ph>
      <Ph a={L[3]}><Cube paint={paintSet(['Tf', 'Tl', 'Bb', 'Br'], L[3] + 8, 6, undefined, false)} /></Ph>
      {card(0, 'A', '8')}
      <T x={880} y={270} start={L[0] + 20} end={L[1]} size={54} weight={900}>only all diagonal</T>
      <T x={880} y={360} start={at(scene, 0, 0.6)} end={L[1]} size={54} weight={900} color={TRAP}>missing the 12 ✗</T>
      {card(1, 'B', '12')}
      <T x={880} y={270} start={L[1] + 20} end={L[2]} size={54} weight={900}>only two side pairs</T>
      <T x={880} y={360} start={at(scene, 1, 0.6)} end={L[2]} size={54} weight={900} color={TRAP}>missing the 8 ✗</T>
      {card(2, 'D', '24')}
      <T x={880} y={270} start={L[2] + 20} end={L[3]} size={54} weight={900}>6 tops × 4 = 24</T>
      <T x={880} y={360} start={at(scene, 2, 0.55)} end={L[3]} size={50} color={MUT}>a parallel top: only 2 ways</T>
      <T x={880} y={450} start={at(scene, 2, 0.75)} end={L[3]} size={54} weight={900} color={OK}>2 × 2 + 4 × 4 = 20</T>
      {card(3, 'E', '36')}
      <T x={880} y={270} start={L[3] + 20} size={54} weight={900}>6 tops × 6 bottoms = 36</T>
      <T x={880} y={360} start={at(scene, 3, 0.55)} size={54} weight={900} color={TRAP}>the sides don't always work ✗</T>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; s: number; size?: number }> = ({ x, y, w, s, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.35, opacity: ease(f, s, 10) }}>
      Same cube, but now every face must have exactly <b style={{ color: RED }}>1</b> red edge. How many paintings?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Cube show={0} plain />
    <VCard x={880} y={170} w={1000} s={at(scene, 0, 0.35)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Cube g={{ x: 60, y: 640, k: 0.55 }} sw={0.65} plain />
    <VCard x={460} y={140} w={940} s={0} />
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);
const VarSol: SceneComponent = ({ scene }) => {
  const L = Array.from({ length: 5 }, (_, i) => at(scene, i));
  const row = (label: string, ca: string, cb: string, y: number, st: number) => (
    <>
      <T x={880} y={y} start={st} size={44} weight={900} color={MUT}>{label}</T>
      <Chip x={880} y={y + 54} start={st + 6} color={DC[ca]} size={44}>{DNAME[ca]}</Chip>
      <T x={1170} y={y + 58} start={st + 12} size={44} weight={900} color={MUT}>vs</T>
      <Chip x={1250} y={y + 54} start={st + 18} color={DC[cb]} size={44}>{DNAME[cb]}</Chip>
      <T x={1570} y={y + 58} start={st + 40} size={44} weight={900}>2 ways</T>
    </>
  );
  return (
    <>
      <Ph a={0} b={L[4]}>
        <Cube paint={[]} />
      </Ph>
      <Ph a={L[4]}>
        <Cube paint={paintSet(EV, L[4] + 4, 8)} />
      </Ph>
      <T x={880} y={150} start={L[0] + 10} size={64} weight={900}>6 × 1 = 6, ÷ 2 = 3 red</T>
      <T x={880} y={260} start={L[1] + 6} end={L[2]} size={52} weight={900}>top + bottom: 1 + 1 = 2</T>
      <T x={880} y={340} start={at(scene, 1, 0.4)} end={L[2]} size={52} weight={900} color={DC.up}>uprights: 3 − 2 = 1</T>
      <Chip x={880} y={440} start={at(scene, 1, 0.7)} end={L[2]} color={DC.lr} size={48}>left-right · 1</Chip>
      <Chip x={880} y={530} start={at(scene, 1, 0.78)} end={L[2]} color={DC.fb} size={48}>front-back · 1</Chip>
      <Chip x={880} y={620} start={at(scene, 1, 0.86)} end={L[2]} color={DC.up} size={48}>upright · 1</Chip>
      <Ph a={L[2]}>
        {row('Top / Bottom', 'lr', 'fb', 230, L[2] + 6)}
      </Ph>
      <Ph a={L[3]}>
        {row('Front / Back', 'lr', 'up', 380, L[3] + 6)}
        {row('Left / Right', 'fb', 'up', 530, L[3] + 50)}
        <T x={880} y={680} start={at(scene, 3, 0.7)} size={56} weight={900}>2, 2, 2</T>
      </Ph>
      <T x={880} y={750} start={L[4] + 20} size={80} weight={900} color={OK}>2 × 2 × 2 = 8</T>
      <Chime start={at(scene, 4, 1) - 10} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = Array.from({ length: 3 }, (_, i) => at(scene, i));
  return (
    <>
      <Cube paint={paintSet(E3, 8, 6)} />
      <T x={880} y={170} start={L[0] + 8} size={60} weight={900}>each face has a rule</T>
      <T x={880} y={260} start={at(scene, 0, 0.4)} size={60} weight={900} color={C.violet}>add up the faces</T>
      <T x={880} y={350} start={at(scene, 0, 0.7)} size={60} weight={900} color={RED}>every edge counts twice</T>
      <Chip x={880} y={470} start={L[1] + 8} color={DC.lr} size={50}>left-right</Chip>
      <Chip x={1170} y={470} start={L[1] + 24} color={DC.fb} size={50}>front-back</Chip>
      <Chip x={1520} y={470} start={L[1] + 40} color={DC.up} size={50}>upright</Chip>
      <T x={880} y={600} start={L[1] + 70} size={54} weight={900}>what does each face get from each?</T>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-count': SolCount,
  'sol1-dirs': SolDirs,
  'sol1-types': SolTypes,
  'sol1-cases': SolCases,
  'sol2-par': SolPar,
  'sol2-corner': SolCorner,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the thumb example on a big cube, "2" badges on the visible faces. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="n"><span style={{ color: RED }}>8</span>?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 640 }}>
      <Cube g={{ x: 40, y: 570, k: 0.95 }} sw={1.25} w={680} h={640} plain paint={paintSet(E1, -100, 0)}
        badges={[['top', '2', -100], ['front', '2', -100], ['right', '2', -100]]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
