import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-frogs-meet-decagon';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // frog A
const VIO = C.violet; // frog B
const AMB = '#f59e0b'; // the gap
const RED = C.red;
const OK = C.green;
const NEU = '#e8eaf1';

// ---------- small building blocks ----------
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** A chip whose text changes over time: [text, from-frame]. */
const TextChip: React.FC<{ x: number; y: number; texts: [string, number][]; color?: string; size?: number; end?: number }> = ({ x, y, texts, color = AMB, size = 52, end = INF }) => {
  const f = useCurrentFrame();
  const cur = [...texts].reverse().find(([, s]) => f >= s);
  if (!cur || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, texts[0][1])})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${color}`, borderRadius: 999, padding: '2px 28px', fontSize: size, fontWeight: 900, color: C.ink, opacity: 1 - ease(f, end - 7, 7) }}>{cur[0]}</div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

// ---------- the polygon, frogs, arcs ----------
type Geo = { n: number; cx: number; cy: number; s: number };
const G10: Geo = { n: 10, cx: 520, cy: 470, s: 1 };
const G8: Geo = { n: 8, cx: 520, cy: 470, s: 1 };
const loc = (n: number, k: number, R = 300): [number, number] => {
  const a = ((-90 + (360 / n) * k) * Math.PI) / 180;
  return [520 + R * Math.cos(a), 430 + R * Math.sin(a)];
};
/** screen position of vertex k at radius R (R = 300 is the vertex ring) */
const P = (g: Geo, k: number, R = 300): [number, number] => {
  const [x, y] = loc(g.n, k, R);
  return [g.cx + g.s * (x - 520), g.cy + g.s * (y - 430)];
};

type FrogSp = { color: string; path: [number, number][]; op?: number; from?: number; to?: number; k?: number };
type ArcSp = { path: number[]; color: string; w?: number; dash?: boolean; from: number; to?: number; op?: number };
type Arrow = { a: number; b: number; color: string; from: number; to?: number; bend?: number };

const hopAt = (path: [number, number][], f: number, pos: (k: number) => [number, number]): [number, number, number] => {
  let p = pos(path[0][0]);
  let lift = 0;
  for (let i = 1; i < path.length; i++) {
    if (f >= path[i][1]) {
      const a = pos(path[i - 1][0]), b = pos(path[i][0]);
      const q = Math.min(1, (f - path[i][1]) / 14), e = q * q * (3 - 2 * q);
      p = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
      lift = Math.sin(Math.PI * q);
    }
  }
  return [p[0], p[1], lift];
};

const FrogG: React.FC<{ color: string; k?: number }> = ({ color, k = 1 }) => (
  <g transform={`scale(${k})`}>
    <circle r={40} fill={color} stroke="#fff" strokeWidth={6} />
    <circle cx={-17} cy={-36} r={15} fill="#fff" stroke={color} strokeWidth={4} />
    <circle cx={17} cy={-36} r={15} fill="#fff" stroke={color} strokeWidth={4} />
    <circle cx={-17} cy={-36} r={7} fill="#222" />
    <circle cx={17} cy={-36} r={7} fill="#222" />
    <path d="M-18 8 Q0 26 18 8" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

const Poly: React.FC<{
  g: Geo; frogs?: FrogSp[]; arcs?: ArcSp[]; arrows?: Arrow[]; opacity?: number;
}> = ({ g, frogs = [], arcs = [], arrows = [], opacity = 1 }) => {
  const f = useCurrentFrame();
  const pos = (k: number) => P(g, k);
  const verts = Array.from({ length: g.n }, (_, k) => pos(k));
  const cols = [GRN, VIO, AMB, RED];
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity }}>
      <defs>
        {cols.map((c) => (
          <marker key={c} id={`ah${c.slice(1)}`} viewBox="0 0 7 7" markerWidth="26" markerHeight="26" refX="5" refY="3.5" orient="auto" markerUnits="userSpaceOnUse">
            <path d="M0 0 L7 3.5 L0 7 Z" fill={c} />
          </marker>
        ))}
      </defs>
      <polygon points={verts.map((v) => v.join(',')).join(' ')} fill="none" stroke="#cdd3e2" strokeWidth={4} strokeLinejoin="round" />
      {arcs.map((a, i) => {
        const o = ease(f, a.from, 10) * (1 - ease(f, (a.to ?? INF) - 8, 8)) * (a.op ?? 1);
        if (o <= 0.01) return null;
        return <polyline key={i} points={a.path.map((k) => pos(k).join(',')).join(' ')} fill="none" stroke={a.color} strokeWidth={a.w ?? 16} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={a.dash ? '26 20' : undefined} opacity={o} />;
      })}
      {verts.map((v, k) => <circle key={k} cx={v[0]} cy={v[1]} r={12 * g.s} fill="#9aa5c0" />)}
      {arrows.map((a, i) => {
        const o = ease(f, a.from, 8) * (1 - ease(f, (a.to ?? INF) - 7, 7));
        if (o <= 0.01) return null;
        const p = pos(a.a), q = pos(a.b);
        const dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy);
        const ux = dx / len, uy = dy / len;
        const r0 = 50 * g.s, r1 = len - 52 * g.s;
        const s1: [number, number] = [p[0] + ux * r0, p[1] + uy * r0], e1: [number, number] = [p[0] + ux * r1, p[1] + uy * r1];
        // bend away from the polygon centre
        const mx = (s1[0] + e1[0]) / 2 - g.cx, my = (s1[1] + e1[1]) / 2 - g.cy, ml = Math.hypot(mx, my) || 1;
        const b = (a.bend ?? 36) * g.s;
        const c: [number, number] = [(s1[0] + e1[0]) / 2 + (mx / ml) * b, (s1[1] + e1[1]) / 2 + (my / ml) * b];
        return <path key={i} d={`M${s1[0]} ${s1[1]} Q${c[0]} ${c[1]} ${e1[0]} ${e1[1]}`} fill="none" stroke={a.color} strokeWidth={8} strokeLinecap="round" markerEnd={`url(#ah${a.color.slice(1)})`} opacity={o} />;
      })}
      {frogs.map((fr, i) => {
        if (f < (fr.from ?? 0) - 1 || f >= (fr.to ?? INF)) return null;
        const [x, y, lift] = hopAt(fr.path, f, pos);
        const o = (fr.op ?? 1) * ease(f, fr.from ?? 0, 8) * (1 - ease(f, (fr.to ?? INF) - 8, 8));
        return (
          <g key={i} transform={`translate(${x} ${y - lift * 34 * g.s}) scale(${g.s})`} opacity={o}>
            <FrogG color={fr.color} k={fr.k ?? 1} />
          </g>
        );
      })}
    </svg>
  );
};

/** A radial label position outside vertex k. */
const out = (g: Geo, k: number, R: number): [number, number] => P(g, k, R);

// ---------- question card and choices ----------
const CHOICES: [string, string][] = [['A', '4'], ['B', '6'], ['C', '8'], ['D', '12'], ['E', '16']];
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 16);
  return <span style={{ backgroundImage: 'linear-gradient(rgba(245,158,11,0.38), rgba(245,158,11,0.38))', backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0.3 ? 900 : 700 }}>{children}</span>;
};
const QCard: React.FC<{ start: number; x?: number; y?: number; w?: number; size?: number; ind?: number; exp?: number; jump?: number }> = ({ start, x = 1000, y = 90, w = 860, size = 38, ind = INF, exp = INF, jump = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 600, lineHeight: 1.3, opacity: ease(f, start, 12), transform: `translateY(${(1 - ease(f, start, 14)) * 20}px)` }}>
      Two frogs sit on vertices of a regular 10-gon, two vertices apart. Each second, <Hl on={jump}>each frog jumps</Hl> to one of its two neighboring vertices, chosen at random, and the two frogs choose <Hl on={ind}>independently</Hl>. What is the <Hl on={exp}>expected number</Hl> of seconds until the two frogs are on the same vertex?
    </div>
  );
};
/** Choice chips A–E; `hl` = frame each chip is highlighted (read aloud); `ok` = frame the C check appears. */
const ChoiceRow: React.FC<{ x: number; y: number; start: number; hl?: number[]; ok?: number; w?: number; size?: number }> = ({ x, y, start, hl = [], ok = INF, w = 150, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: ease(f, start, 12) }}>
      {CHOICES.map(([l, v], i) => {
        const on = hl[i] !== undefined && f >= hl[i] && f < hl[i] + 40;
        const good = i === 2 && f >= ok;
        return (
          <div key={l} style={{ width: w, boxSizing: 'border-box', textAlign: 'center', background: good ? 'rgba(33,196,93,0.2)' : '#fff', border: `5px solid ${good ? OK : on ? AMB : '#d9deea'}`, borderRadius: 20, padding: '6px 0', fontSize: size, fontWeight: 900, transform: `scale(${on || good ? 1.08 : 1})`, boxShadow: on ? `0 0 16px ${AMB}` : '0 3px 10px rgba(30,40,80,0.06)' }}>
            <span style={{ color: good ? OK : C.muted, fontSize: size * 0.7, marginRight: 8 }}>{l}</span>{v}{good ? <span style={{ color: OK }}> ✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// frog presets
const A0: FrogSp = { color: GRN, path: [[0, 0]] };
const B2: FrogSp = { color: VIO, path: [[2, 0]] };
const GAP2: ArcSp = { path: [0, 1, 2], color: AMB, from: 0 };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h1 = at(scene, 0, 0.3), h2 = at(scene, 0, 0.66), L2 = at(scene, 1), qc = L2 + 40;
  return (
    <>
      <Poly g={G10}
        frogs={[{ color: GRN, path: [[0, 0], [1, h1], [0, h2]] }, { color: VIO, path: [[2, 0], [3, h1], [2, h2]] }]}
        arcs={[
          { path: [0, 1, 2], color: AMB, from: 0, to: h1 + 4 },
          { path: [1, 2, 3], color: AMB, from: h1 + 8, to: h2 + 4 },
          { path: [0, 1, 2], color: AMB, from: h2 + 8, to: INF },
        ]}
        arrows={[
          { a: 0, b: 1, color: GRN, from: h1 - 6, to: h1 + 40 }, { a: 2, b: 3, color: VIO, from: h1 - 6, to: h1 + 40 },
          { a: 1, b: 0, color: GRN, from: h2 - 6, to: h2 + 40, bend: -36 }, { a: 3, b: 2, color: VIO, from: h2 - 6, to: h2 + 40, bend: -36 },
        ]} />
      <TextChip x={640} y={40} texts={[['gap 2', 0], ['gap 2 — same!', h1 + 14], ['gap 2', h1 + 50]]} />
      <Label x={1000} y={380} start={h1 + 10} end={L2} size={60} weight={900} color={C.ink}>Same direction → same gap</Label>
      <Label x={1000} y={330} start={L2 + 6} end={qc} size={96} weight={900} color={AMB}>?</Label>
      <Label x={1000} y={450} start={L2 + 6} end={qc} size={60} weight={900}>Same corner… when?</Label>
      <div style={{ opacity: ease(f, qc - 4, 6) > 0 ? 1 : 0 }}>
        <QCard start={qc} />
        <ChoiceRow x={1000} y={545} start={qc + 8} />
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L6 = at(scene, 5), L6n = scene.lines[5].frames;
  const hl = [0.1, 0.3, 0.48, 0.66, 0.84].map((t) => L6 + Math.round(L6n * t));
  return (
    <>
      <Poly g={G10} frogs={[A0, B2]} arcs={[GAP2]}
        arrows={[{ a: 0, b: 9, color: GRN, from: L3 }, { a: 0, b: 1, color: GRN, from: L3 }, { a: 2, b: 1, color: VIO, from: L3 }, { a: 2, b: 3, color: VIO, from: L3 }]} />
      <TextChip x={640} y={40} texts={[['gap 2', 0]]} />
      <QCard start={0} ind={L4 + 10} />
      <ChoiceRow x={1000} y={545} start={0} hl={hl} />
      <Label x={1000} y={650} start={L3 + 20} size={52} weight={900} color={C.ink}>2 choices each, every second</Label>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Poly g={G10} frogs={[A0, B2]} arcs={[GAP2]} />
      <TextChip x={640} y={40} texts={[['gap 2', 0]]} />
      <QCard start={0} exp={at(scene, 0, 0.1)} jump={L2 + 10} />
      <ChoiceRow x={1000} y={545} start={0} />
      <Label x={1000} y={650} start={at(scene, 0, 0.35)} size={46} weight={900} color={C.ink} w={860}>expected number = average wait over many runs</Label>
      <Label x={1000} y={790} start={L2 + 10} size={46} weight={900} color={C.ink} w={860}>No sitting still!</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const g: Geo = { n: 10, cx: 330, cy: 665, s: 0.55 };
  return (
    <>
      <QCard start={0} x={60} y={100} w={1800} size={40} />
      <ChoiceRow x={60} y={345} start={0} />
      <Poly g={g} frogs={[A0, B2]} arcs={[{ ...GAP2, w: 12 }]} />
      <Countdown scene={scene} seconds={5} x={1350} y={625} tick={TICK} />
    </>
  );
};

// ---------- solution 1: follow the gap ----------
const SolGap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hop = (i: number): [number, number] => [L(i, 0.28), L(i, 0.78)];
  const [a4, b4] = hop(3), [a5, b5] = hop(4), [a6, b6] = hop(5);
  // cell geometry
  const TX = 1260, TY = 400, CW = 270, CH = 118;
  const cells: { i: number; j: number; txt: string; from: number; fill: string; border: string }[] = [
    { i: 0, j: 0, txt: '+0', from: L(3, 0.1), fill: 'rgba(245,158,11,0.25)', border: AMB },
    { i: 1, j: 1, txt: '+0', from: L(3, 0.1), fill: 'rgba(245,158,11,0.25)', border: AMB },
    { i: 0, j: 1, txt: '-2', from: L(4, 0.1), fill: 'rgba(33,196,93,0.28)', border: OK },
    { i: 1, j: 0, txt: '+2', from: L(5, 0.1), fill: 'rgba(239,67,67,0.2)', border: RED },
  ];
  const f = useCurrentFrame();
  const arrowSets = [GRN, VIO];
  void arrowSets;
  return (
    <>
      <Poly g={G10}
        frogs={[
          { ...A0, op: 0.35 }, { ...B2, op: 0.35 },
          // pair demo 1: both clockwise
          { color: GRN, path: [[0, 0], [1, a4], [0, b4], [1, a5], [0, b5], [9, a6], [0, b6]] },
          { color: VIO, path: [[2, 0], [3, a4], [2, b4], [1, a5], [2, b5], [3, a6], [2, b6]] },
        ]}
        arcs={[{ ...GAP2, op: 0.5 }]} />
      <TextChip x={640} y={40} texts={[['gap 2', 0], ['gap 2 → 2', a4 + 12], ['gap 2', b4 + 12], ['gap 2 → 0', a5 + 12], ['gap 2', b5 + 12], ['gap 2 → 4', a6 + 12], ['gap 2', b6 + 12]]} />
      <Label x={1000} y={90} start={L(0, 0.55)} size={64} weight={900} color={AMB}>Follow the gap</Label>
      <Label x={1000} y={185} start={L(1, 0.2)} size={46} weight={800}>gap = steps apart, the short way</Label>
      {/* 2x2 table */}
      <Win from={L(2, 0.05)}>
        <Label x={1000} y={270} start={L(2, 0.05)} size={46} weight={900}>4 pairs, all equally likely</Label>
        <Label x={TX + CW / 2} y={330} start={L(2, 0.1)} size={50} weight={900} color={VIO} center>B ↻</Label>
        <Label x={TX + CW * 1.5} y={330} start={L(2, 0.1)} size={50} weight={900} color={VIO} center>B ↺</Label>
        <Label x={1060} y={TY + CH / 2 - 34} start={L(2, 0.1)} size={50} weight={900} color={GRN}>A ↻</Label>
        <Label x={1060} y={TY + CH * 1.5 - 34} start={L(2, 0.1)} size={50} weight={900} color={GRN}>A ↺</Label>
        {[0, 1].flatMap((i) => [0, 1].map((j) => {
          const c = cells.filter((x) => x.i === i && x.j === j)[0];
          const on = c && f >= c.from;
          return (
            <div key={`${i}${j}`} style={{ position: 'absolute', left: TX + j * CW + 4, top: TY + i * CH + 4, width: CW - 8, height: CH - 8, boxSizing: 'border-box', borderRadius: 18, background: on ? c.fill : NEU, border: `5px solid ${on ? c.border : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>
              {on ? <Tex tex={c.txt.replace('-', '-')} size={56} color={c.border === RED ? RED : c.border === OK ? '#1b9c49' : C.ink} /> : null}
            </div>
          );
        }))}
      </Win>
      {/* result fractions */}
      <Tx x={1060} y={690} start={L(3, 0.55)} tex={T`+0:\ \dfrac24`} size={56} />
      <Tx x={1340} y={690} start={L(4, 0.55)} tex={T`-2:\ \dfrac14`} size={56} color="#1b9c49" />
      <Tx x={1600} y={690} start={L(5, 0.55)} tex={T`+2:\ \dfrac14`} size={56} color={RED} />
    </>
  );
};

// ---------- state bubbles / arrows ----------
const BX = [1150, 1400, 1650], BY = 400;
const Bub: React.FC<{ x: number; y: number; r?: number; label: string; sub?: string; color: string; start: number; hot?: number }> = ({ x, y, r = 60, label, sub, color, start, hot }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const h = hot !== undefined && f >= hot;
  return (
    <>
      <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: '#fff', border: `7px solid ${h ? AMB : color}`, boxShadow: h ? `0 0 18px ${AMB}` : '0 4px 14px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r > 50 ? 62 : 44, fontWeight: 900, transform: `scale(${pop(f, start)})` }}>{label}</div>
      {sub && <div style={{ position: 'absolute', left: x - 100, top: y + r + 6, width: 200, textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.muted, opacity: ease(f, start + 6, 8) }}>{sub}</div>}
    </>
  );
};
const StateArrows: React.FC<{ t20: number; t22: number; t24: number; t42: number; t44: number; l42?: string; l44?: string }> = ({ t20, t22, t24, t42, t44, l42 = T`\dfrac14`, l44 = T`\dfrac34` }) => {
  const f = useCurrentFrame();
  const col = C.ink;
  const y = BY;
  const Ar = ({ d, s, tx, lx, ly, id }: { d: string; s: number; tx: string; lx: number; ly: number; id: string }) => (
    <>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, s, 10) }}>
        <defs>
          <marker id={`sa${id}`} viewBox="0 0 6 6" markerWidth="24" markerHeight="24" refX="4.5" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L6 3 L0 6 Z" fill={col} /></marker>
        </defs>
        <path d={d} fill="none" stroke={col} strokeWidth={6} strokeLinecap="round" markerEnd={`url(#sa${id})`} />
      </svg>
      <Tx x={lx} y={ly} start={s} tex={tx} size={56} center />
    </>
  );
  return (
    <>
      <Ar id="a" d={`M${BX[1] - 66} ${y} L${BX[0] + 72} ${y}`} s={t20} tx={T`\dfrac14`} lx={1275} ly={y - 150} />
      <Ar id="b" d={`M${BX[1] + 66} ${y - 28} L${BX[2] - 72} ${y - 28}`} s={t24} tx={T`\dfrac14`} lx={1525} ly={y - 175} />
      <Ar id="c" d={`M${BX[2] - 66} ${y + 28} L${BX[1] + 72} ${y + 28}`} s={t42} tx={l42} lx={1525} ly={y + 50} />
      <Ar id="d" d={`M${BX[1] - 40} ${y + 58} C${BX[1] - 90} ${y + 130} ${BX[1] + 90} ${y + 130} ${BX[1] + 40} ${y + 58}`} s={t22} tx={T`\dfrac12`} lx={BX[1]} ly={y + 140} />
      <Ar id="e" d={`M${BX[2] - 40} ${y + 58} C${BX[2] - 90} ${y + 130} ${BX[2] + 90} ${y + 130} ${BX[2] + 40} ${y + 58}`} s={t44} tx={l44} lx={BX[2]} ly={y + 140} />
    </>
  );
};

const SolWrap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L3 = L(2), L4 = L(3), hop = L(2, 0.5);
  return (
    <>
      <Win from={0} to={L3}>
        <Poly g={G10} frogs={[A0, B2]} arcs={[GAP2]} />
        <TextChip x={640} y={40} texts={[['gap 2', 0]]} />
      </Win>
      <Win from={L3}>
        <Poly g={G10}
          frogs={[{ color: GRN, path: [[0, 0], [9, hop]] }, { color: VIO, path: [[4, 0], [5, hop]] }]}
          arcs={[
            { path: [0, 1, 2, 3, 4], color: AMB, from: L3, to: hop },
            { path: [9, 0, 1, 2, 3, 4, 5], color: RED, dash: true, w: 14, from: hop + 16, to: L4 + 40 },
            { path: [5, 6, 7, 8, 9], color: AMB, from: L4 + 10 },
          ]}
          arrows={[{ a: 0, b: 9, color: GRN, from: hop - 8, to: hop + 30, bend: -30 }, { a: 4, b: 5, color: VIO, from: hop - 8, to: hop + 30, bend: -30 }]} />
        <TextChip x={640} y={40} texts={[['gap 4', L3], ['gap 4 → 4!', L4 + 24]]} />
        <Label x={out(G10, 2, 395)[0]} y={out(G10, 2, 395)[1] + 20} start={hop + 22} end={L4 + 50} size={64} weight={900} color={RED} center>6</Label>
        <Label x={out(G10, 8, 395)[0]} y={out(G10, 8, 395)[1] - 30} start={L4 + 10} size={64} weight={900} color={AMB} center>4</Label>
        <Label x={1000} y={560} start={L4 + 30} end={L(4)} size={52} weight={900} w={860}>6 one way = 4 the other way</Label>
      </Win>
      <Label x={1000} y={95} start={L(0, 0.35)} size={44} weight={900}>gap: 2 → changes by 2 → always even</Label>
      <Label x={1000} y={165} start={L(1, 0.15)} end={L(4)} size={46} weight={800}>short way ≤ 5 steps</Label>
      <Bub x={BX[0]} y={BY} label="0" sub="meet" color={OK} start={L(1, 0.35)} />
      <Bub x={BX[1]} y={BY} label="2" color={GRN} start={L(1, 0.55)} />
      <Bub x={BX[2]} y={BY} label="4" color={VIO} start={L(1, 0.75)} />
      <Win from={L(4)}>
        <StateArrows t20={L(4, 0.1)} t22={L(4, 0.3)} t24={L(4, 0.5)} t42={L(4, 0.7)} t44={L(5, 0.2)} />
      </Win>
    </>
  );
};

// ---------- solve ----------
const Solve: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const XL = 90, XR = 1010;
  const clear = L(8, 0);
  const end = lineEnd(scene, 8);
  const Y = [262, 412, 562, 712];
  return (
    <>
      <Win from={0} to={clear}>
        <Bub x={1130} y={175} r={40} label="0" color={OK} start={L(0, 0.4)} />
        <Bub x={1260} y={175} r={40} label="2" color={GRN} start={L(0, 0.4)} />
        <Bub x={1390} y={175} r={40} label="4" color={VIO} start={L(0, 0.4)} />
      </Win>
      <Tx x={XL} y={115} start={L(0, 0.12)} end={clear} tex={T`E_2=\text{average wait from gap }2`} size={50} color={GRN} />
      <Tx x={XL} y={190} start={L(0, 0.55)} end={clear} tex={T`E_4=\text{average wait from gap }4`} size={50} color={VIO} />
      <Label x={XL} y={Y[0] - 5} start={L(1, 0.4)} end={L(2, 0.2)} size={50} weight={900}>1 = this second</Label>
      <Label x={XL} y={Y[0] - 5} start={L(2, 0.3)} end={L(3, 0.2)} size={46} weight={900}>chance × wait from where you land; meet → 0</Label>
      {/* left: set up the equations */}
      <Tx x={XL} y={Y[0]} start={L(3, 0.3)} end={clear} tex={T`E_2 = 1 + \dfrac12 E_2 + \dfrac14 E_4 + \dfrac14\cdot 0`} size={52} />
      <Tx x={XL} y={Y[1]} start={L(4, 0.3)} end={clear} tex={T`E_4 = 1 + \dfrac34 E_4 + \dfrac14 E_2`} size={52} />
      <Tx x={XL} y={Y[2]} start={L(5, 0.15)} end={clear} tex={T`\dfrac14 E_4 = 1 + \dfrac14 E_2`} size={52} />
      <Tx x={XL} y={Y[3]} start={L(5, 0.7)} end={clear} tex={T`\boxed{E_4 = E_2 + 4}`} size={60} color={VIO} />
      {/* right: swap it in */}
      <Tx x={XR} y={Y[0]} start={L(6, 0.1)} end={clear} tex={T`E_2 = 1 + \dfrac12 E_2 + \dfrac14 (E_2 + 4)`} size={52} />
      <Tx x={XR} y={Y[1]} start={L(6, 0.35)} end={clear} tex={T`E_2 = 1 + \dfrac12 E_2 + \dfrac14 E_2 + 1`} size={52} />
      <Tx x={XR} y={Y[2]} start={L(6, 0.65)} end={clear} tex={T`E_2 = 2 + \dfrac34 E_2`} size={52} />
      <Tx x={XR} y={Y[3]} start={L(7, 0.5)} end={clear} tex={T`\dfrac14 E_2 = 2`} size={52} />
      {/* answer */}
      <Win from={L(8, 0)}>
        <div style={{ position: 'absolute', left: 960, top: 200, transform: `translateX(-50%) scale(${pop(f, L(8, 0.05))})` }}>
          <Tex tex={T`E_2 = 8`} size={150} color={OK} />
        </div>
        <ChoiceRow x={360} y={470} start={L(8, 0)} ok={L(8, 0.08)} w={230} size={64} />
        <Label x={960} y={640} start={L(8, 0.1)} size={56} weight={900} color={OK} center>the expected wait is 8 seconds</Label>
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 980;
  return (
    <>
      <Bub x={200} y={250} label="0" sub="meet" color={OK} start={0} />
      <Bub x={470} y={250} label="2" color={GRN} start={0} hot={L(0, 0.2)} />
      <Bub x={740} y={250} label="4" color={VIO} start={0} hot={L(5, 0.2)} />
      <Tx x={X} y={110} start={L(0, 0.5)} tex={T`\text{changes: }\dfrac14+\dfrac14=\dfrac12`} size={52} />
      <Tx x={X} y={240} start={L(1, 0.5)} tex={T`1 \div \dfrac12 = 2\text{ s per try}`} size={52} />
      <Label x={470} y={440} start={L(2, 0.2)} size={52} weight={900} center>coin flip</Label>
      <Chip x={240} y={520} start={L(2, 0.45)} color={OK} soft size={52}>meet</Chip>
      <Chip x={470} y={520} start={L(2, 0.65)} color={AMB} soft size={52}>→ 4</Chip>
      <Tx x={X} y={375} start={L(3, 0.35)} tex={T`1\text{ in }2\text{ works} \to 2\text{ tries}`} size={52} />
      <Tx x={X} y={450} start={L(3, 0.7)} tex={T`\text{each failed try}=1\text{ detour}`} size={52} />
      <Tx x={X} y={530} start={L(4, 0.4)} tex={T`2 \times 2\text{ s} = 4\text{ s}`} size={52} />
      <Tx x={X} y={615} start={L(5, 0.5)} tex={T`\text{detour: }1\div\dfrac14 = 4\text{ s}`} size={52} />
      <Tx x={X} y={745} start={L(6, 0.35)} tex={T`4 + 4 = 8`} size={80} color={OK} />
      <Label x={80} y={650} start={L(7, 0.15)} size={46} weight={800} w={800} color={C.ink}>Use it when the chase keeps returning to the same spot</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; letter: string; val: string; children: React.ReactNode }> = ({ x, y, w, h, start, letter, val, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10);
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }} />
      <div style={{ position: 'absolute', left: x + 30, top: y + 18, background: RED, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 52, fontWeight: 900, opacity: o }}>{letter} · {val}</div>
      <div style={{ position: 'absolute', left: x + w - 90, top: y + 14, fontSize: 70, fontWeight: 900, color: RED, opacity: o }}>✗</div>
      {children}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const CX = [50, 970], CY = [90, 480], CWD = 900, CHT = 370;
  return (
    <>
      <TrapCard x={CX[0]} y={CY[0]} w={CWD} h={CHT} start={L(0, 0)} letter="A" val="4">
        <Tx x={CX[0] + 40} y={CY[0] + 120} start={L(0, 0.35)} tex={T`1 \div \dfrac14 = 4\text{ s}`} size={56} />
        <Label x={CX[0] + 40} y={CY[0] + 260} start={L(0, 0.6)} size={40} w={820} weight={800}>assumes a fresh 1-in-4 shot each second</Label>
        <Label x={CX[0] + 40} y={CY[0] + 312} start={L(1, 0.4)} size={42} w={820} weight={900} color={RED}>a miss can push the gap to 4: extra time</Label>
      </TrapCard>
      <TrapCard x={CX[1]} y={CY[0]} w={CWD} h={CHT} start={L(2, 0)} letter="B" val="6">
        <Tx x={CX[1] + 40} y={CY[0] + 105} start={L(2, 0.4)} tex={T`2\times 2\text{ s}+1\times \textcolor{#ef4343}{2\text{ s}}=6`} size={56} color={RED} />
        <Tx x={CX[1] + 40} y={CY[0] + 195} start={L(3, 0.15)} tex={T`2\times 2\text{ s}+1\times \textcolor{#21c45d}{4\text{ s}}=8`} size={56} color={OK} />
        <Label x={CX[1] + 40} y={CY[0] + 275} start={L(3, 0.5)} size={40} w={820} weight={900}>at gap 4: only 1 of 4 pairs gets closer</Label>
      </TrapCard>
      <TrapCard x={CX[0]} y={CY[1]} w={CWD} h={CHT - 60} start={L(4, 0)} letter="D" val="12">
        <Tx x={CX[0] + 40} y={CY[1] + 110} start={L(4, 0.25)} tex={T`E_4 = E_2 + 4 = 12`} size={64} />
        <Label x={CX[0] + 40} y={CY[1] + 220} start={L(4, 0.5)} size={42} w={820} weight={900} color={RED}>the wait from 4 apart, not 2</Label>
      </TrapCard>
      <TrapCard x={CX[1]} y={CY[1]} w={CWD} h={CHT - 60} start={L(5, 0)} letter="E" val="16">
        <Tx x={CX[1] + 40} y={CY[1] + 110} start={L(5, 0.35)} tex={T`8 \times 2 = 16`} size={64} />
        <Label x={CX[1] + 40} y={CY[1] + 220} start={L(5, 0.55)} size={42} w={820} weight={900} color={RED}>counts each second as two jumps</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ start: number; x?: number; y?: number; w?: number; size?: number }> = ({ start, x = 1000, y = 130, w = 860, size = 46 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 600, lineHeight: 1.3, opacity: ease(f, start, 12), transform: `translateY(${(1 - ease(f, start, 14)) * 20}px)` }}>
      Same frogs, now on a regular 8-gon, still two vertices apart. What is the expected number of seconds until the two frogs are on the same vertex?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Poly g={G8} frogs={[A0, B2]} arcs={[GAP2]} />
    <TextChip x={760} y={40} texts={[['gap 2', 0]]} />
    <VQ start={at(scene, 0, 0.2)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => {
  const g: Geo = { n: 8, cx: 400, cy: 560, s: 0.7 };
  return (
    <>
      <VQ start={0} x={60} y={110} w={1800} size={46} />
      <Poly g={g} frogs={[A0, B2]} arcs={[{ ...GAP2, w: 12 }]} />
      <Countdown scene={scene} seconds={5} x={1350} y={580} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L2 = L(1), L3 = L(2), L4 = L(3);
  const end = lineEnd(scene, 4);
  const h1 = L(1, 0.3), h2 = L(1, 0.62), hb = L(1, 0.9);
  return (
    <>
      <Win from={0} to={L2}>
        <Poly g={G8} frogs={[A0, B2]} arcs={[GAP2]} />
        <Bub x={BX[0]} y={BY} label="0" sub="meet" color={OK} start={L(0, 0.1)} />
        <Bub x={BX[1]} y={BY} label="2" color={GRN} start={L(0, 0.2)} />
        <Bub x={BX[2]} y={BY} label="4" color={VIO} start={L(0, 0.3)} />
        <StateArrows t20={L(0, 0.45)} t22={L(0, 0.6)} t24={L(0, 0.75)} t42={INF} t44={INF} />
      </Win>
      <Win from={L2} to={L3}>
        <Poly g={G8}
          frogs={[
            { color: GRN, path: [[0, 0]], op: 0.4 }, { color: VIO, path: [[4, 0]], op: 0.4 },
            { color: GRN, path: [[0, 0], [1, h1], [0, h1 + 30], [7, h2], [0, hb]] },
            { color: VIO, path: [[4, 0], [3, h1], [4, h1 + 30], [5, h2], [4, hb]] },
          ]}
          arcs={[{ path: [0, 1, 2, 3, 4], color: AMB, from: L2, to: h1 - 4, op: 0.8 }, { path: [0, 1, 2, 3, 4], color: AMB, from: hb + 14, op: 0.5 }]} />
        <TextChip x={760} y={40} texts={[['gap 4: straight across', L2], ['gap 2', h1 + 12], ['gap 4', h1 + 40], ['gap 2', h2 + 12], ['gap 4', hb + 12]]} />
        <Label x={1000} y={330} start={h1 + 14} size={64} weight={900} w={860}>toward OR away → gap 2</Label>
      </Win>
      <Win from={L3} to={L4}>
        <Poly g={G8} frogs={[{ color: GRN, path: [[0, 0]] }, { color: VIO, path: [[4, 0]] }]} arcs={[{ path: [0, 1, 2, 3, 4], color: AMB, from: 0, op: 0.6 }]} />
        <Bub x={BX[0]} y={BY} label="0" sub="meet" color={OK} start={0} />
        <Bub x={BX[1]} y={BY} label="2" color={GRN} start={0} />
        <Bub x={BX[2]} y={BY} label="4" color={VIO} start={0} hot={L3 + 10} />
        <StateArrows t20={0} t22={0} t24={0} t42={L(2, 0.25)} t44={L(2, 0.45)} l42={T`\dfrac12`} l44={T`\dfrac12`} />
        <Tx x={1000} y={700} start={L(2, 0.7)} tex={T`\text{detour: }1\div\dfrac12 = 2\text{ s}`} size={56} />
      </Win>
      <Win from={L4}>
        <Poly g={G8} frogs={[{ color: GRN, path: [[0, 0]] }, { color: VIO, path: [[2, 0]] }]} arcs={[GAP2]} />
        <Tx x={1000} y={300} start={L(3, 0.35)} tex={T`2\times 2\text{ s} + 1\times 2\text{ s}`} size={64} />
        <Tx x={1000} y={450} start={L(4, 0.05)} tex={T`=\ 6\text{ s}`} size={110} color={OK} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g: Geo = { n: 10, cx: 480, cy: 500, s: 0.8 };
  const hop = L(1, 0.2);
  return (
    <>
      <Win from={0} to={L(2)}>
        <Poly g={g}
          frogs={[{ color: GRN, path: [[0, 0], [9, hop]] }, { color: VIO, path: [[4, 0], [5, hop]] }]}
          arcs={[{ path: [0, 1, 2, 3, 4], color: AMB, from: 0, to: hop }, { path: [5, 6, 7, 8, 9], color: AMB, from: hop + 12 }]} />
        <Label x={1000} y={200} start={L(0, 0.05)} size={64} weight={900} w={860} color={C.ink}>Follow the gap:</Label>
        <Label x={1000} y={290} start={L(0, 0.25)} size={64} weight={900} w={860} color={AMB}>it's a walk of its own</Label>
        <Label x={1000} y={470} start={L(1, 0.05)} size={52} weight={800} w={860}>Which gaps can happen?</Label>
        <Label x={1000} y={560} start={L(1, 0.5)} size={52} weight={800} w={860}>Where does it wrap?</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-gap': SolGap,
  'sol1-wrap': SolWrap,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a big decagon, two frogs two corners apart, the amber gap and hop arrows. No numbers, no answer.
export const Thumb: React.FC = () => {
  const g: Geo = { n: 10, cx: 330, cy: 335, s: 0.87 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">How Many</span>, <span key="b" style={{ color: AMB }}>Seconds?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 640 }}>
        <div style={{ position: 'absolute', left: 0, top: -40, width: 1920, height: 1080, transformOrigin: '0 0', transform: 'scale(1)' }}>
          <Poly g={{ ...g, cy: 360 }} frogs={[A0, B2].map((x) => ({ ...x, k: 1.35, from: -30 }))} arcs={[{ ...GAP2, w: 26, from: -30 }]}
            arrows={[{ a: 0, b: 9, color: GRN, from: -30, bend: 40 }, { a: 0, b: 1, color: GRN, from: -30, bend: 40 }, { a: 2, b: 3, color: VIO, from: -30, bend: 40 }, { a: 2, b: 1, color: VIO, from: -30, bend: 40 }]} />
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
