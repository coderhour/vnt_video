import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ant-floor-then-wall';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const EDGE = '#5b6477';
const WALLC = '#e4e7ee';
const FLOORC = '#d5f2e3';

/** Frame (scene-relative) of a phrase in line i, estimated from its character position in the line. */
const cue = (s: Scene, i: number, ph: string, off = 0) => {
  const t = s.lines[i].text.toLowerCase();
  const k = t.indexOf(ph.toLowerCase());
  if (k < 0) throw new Error(`phrase "${ph}" not in line ${i} of ${s.id}`);
  return at(s, i, Math.min(0.95, 0.03 + 0.9 * (k / t.length))) + off;
};

// ---------- geometry ----------
type V2 = [number, number];
type Geo = { Q: V2; R: V2; C: V2; P: V2; wall: V2[]; floor: V2[] };
const lerp = (a: V2, b: V2, t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const pts = (ps: V2[]) => ps.map((p) => `${p[0]},${p[1]}`).join(' ');
/** The room OFF-scale (checked in verify.py): Q at the origin, y down. */
const oblG = (o: V2, s: number, v = false): Geo => {
  const rx = v ? 480 : 560;
  const X = (x: number, y: number): V2 => [o[0] + s * x, o[1] + s * y];
  return {
    Q: X(0, 0), R: X(rx, 0), C: X(rx, -200), P: X(90, 170),
    wall: [X(-80, -230), X(rx + 100, -230), X(rx + 100, 0), X(-80, 0)],
    floor: [X(-80, 0), X(rx + 100, 0), X(rx + 212, 212), X(32, 212)],
  };
};
/** The flat top view TO SCALE: P below Q, line QR across, C above R. */
const flatG = (x0: number, y0: number, v = false): Geo => {
  const [pq, qr, up, u] = v ? [10, 8, 5, 24] : [6, 12, 3, 40];
  const Q: V2 = [x0, y0], R: V2 = [x0 + qr * u, y0], C: V2 = [R[0], y0 - up * u], P: V2 = [x0, y0 + pq * u];
  return {
    Q, R, C, P,
    wall: [[x0 - 110, C[1] - 50], [R[0] + 110, C[1] - 50], [R[0] + 110, y0], [x0 - 110, y0]],
    floor: [[x0 - 110, y0], [R[0] + 110, y0], [R[0] + 110, P[1] + 100], [x0 - 110, P[1] + 100]],
  };
};
const mixG = (a: Geo, b: Geo, k: number): Geo => ({
  Q: lerp(a.Q, b.Q, k), R: lerp(a.R, b.R, k), C: lerp(a.C, b.C, k), P: lerp(a.P, b.P, k),
  wall: a.wall.map((p, i) => lerp(p, b.wall[i], k)), floor: a.floor.map((p, i) => lerp(p, b.floor[i], k)),
});
const OL = oblG([130, 480], 1); // left room: question, asked, traps, variant
const OLV = oblG([130, 480], 1, true);
const OR = oblG([1040, 500], 0.8); // right room: solution 2 end, recap
const F = flatG(1100, 420);
const FV = flatG(1300, 420, true);
const FULL: React.CSSProperties = { position: 'absolute', left: 0, top: 0 };
const mid = (a: V2, b: V2): V2 => lerp(a, b, 0.5);

// ---------- pieces ----------
const Ant: React.FC<{ x: number; y: number; k?: number; rot?: number }> = ({ x, y, k = 1, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`}>
    {[-1, 1].map((sd) => [-14, 0, 14].map((lx, i) => <line key={`${sd}${i}`} x1={lx} y1={0} x2={lx + (i - 1) * 9} y2={sd * 22} stroke="#333" strokeWidth={4} strokeLinecap="round" />))}
    <path d="M26 -6 Q 36 -26 48 -22 M26 2 Q 40 -4 50 8" stroke="#333" strokeWidth={3} fill="none" strokeLinecap="round" />
    <ellipse cx={-26} cy={0} rx={19} ry={13} fill="#333" stroke="#fff" strokeWidth={2} />
    <ellipse cx={0} cy={0} rx={12} ry={10} fill="#333" stroke="#fff" strokeWidth={2} />
    <circle cx={21} cy={-1} r={10} fill="#333" stroke="#fff" strokeWidth={2} />
    <circle cx={24} cy={-3} r={2.6} fill="#fff" />
  </g>
);
const Crumb: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${k})`}>
    <circle r={22} fill={AMB} stroke="#333" strokeWidth={3} />
    {[[-8, -6], [7, -9], [2, 8], [-9, 8]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={3.2} fill="#8a5a00" />)}
  </g>
);
const sinp = (f: number, s: number, d = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const Q4 = (a: V2, b: V2) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d] as V2; };

type RoomP = {
  g: Geo; ls?: number; segs?: [number, number, number] | null; lab?: (string | null)[]; labAt?: number[];
  red?: ([number, number] | [number, number][] | null)[]; pulse?: number[][]; letters?: number[] | null; crumb?: number | null;
  wig?: [number, number]; ak?: number; lo?: number; lk?: number; ck?: number; glowF?: number; glowW?: number; marks?: number | null; svg?: React.ReactNode; html?: React.ReactNode;
};
const Room: React.FC<RoomP> = ({
  g, ls = 56, segs = null, lab = [null, null, null], labAt = [0, 0, 0], red = [], pulse = [[], [], []], letters = null, crumb = -20,
  wig, ak = 0.62, lo = 46, lk = 1, ck = 1, glowF, glowW, marks = null, svg, html,
}) => {
  const f = useCurrentFrame();
  const gl = (s?: number) => (s === undefined || f < s ? 0 : Math.min(1, (f - s) / 14) * (f - s < 40 ? 1 : 0.8));
  const sg: [V2, V2][] = [[g.P, g.Q], [g.Q, g.R], [g.R, g.C]];
  const isRed = (i: number) => { const w = red[i]; if (!w) return false; return ((Array.isArray(w[0]) ? w : [w]) as [number, number][]).some(([a, b]) => f >= a && f < b); };
  const labPos: V2[] = [[mid(g.P, g.Q)[0] - lo, mid(g.P, g.Q)[1]], [mid(g.Q, g.R)[0], mid(g.Q, g.R)[1] - 52], [mid(g.R, g.C)[0] + lo, mid(g.R, g.C)[1]]];
  const wg = wig && f >= wig[0] && f < wig[1] ? Math.sin(f / 2.2) * 8 : 0;
  const mk = (v: V2, a: V2, b: V2) => {
    const u = Q4(v, a), w = Q4(v, b);
    return `M${v[0] + u[0] * 28},${v[1] + u[1] * 28} L${v[0] + (u[0] + w[0]) * 28},${v[1] + (u[1] + w[1]) * 28} L${v[0] + w[0] * 28},${v[1] + w[1] * 28}`;
  };
  const lt: [string, V2, V2][] = [['P', g.P, [-6, 62]], ['Q', g.Q, [-40, -38]], ['R', g.R, [40, 36]], ['C', g.C, [48, -14]]];
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <svg width={1920} height={1080} style={FULL}>
        <polygon points={pts(g.wall)} fill={WALLC} stroke={EDGE} strokeWidth={4} strokeLinejoin="round" />
        <polygon points={pts(g.floor)} fill={FLOORC} stroke={EDGE} strokeWidth={4} strokeLinejoin="round" />
        {gl(glowF) > 0 && <polygon points={pts(g.floor)} fill={GRN} fillOpacity={0.4 * gl(glowF)} stroke={GRN} strokeOpacity={gl(glowF)} strokeWidth={10} strokeLinejoin="round" />}
        {gl(glowW) > 0 && <polygon points={pts(g.wall)} fill={VIO} fillOpacity={0.4 * gl(glowW)} stroke={VIO} strokeOpacity={gl(glowW)} strokeWidth={10} strokeLinejoin="round" />}
        {segs && sg.map(([a, b], i) => (
          <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={isRed(i) ? RED : EDGE} strokeWidth={isRed(i) ? 9 : 5} strokeDasharray="14 12" opacity={ease(f, segs[i], 8)} />
        ))}
        {marks !== null && f >= marks && (
          <g fill="none" stroke={EDGE} strokeWidth={4} opacity={ease(f, marks, 8)}>
            <path d={mk(g.Q, g.R, g.P)} /><path d={mk(g.R, g.Q, g.C)} />
          </g>
        )}
        {svg}
        <Ant x={g.P[0] + wg} y={g.P[1]} k={ak} />
        {crumb !== null && f >= crumb && <Crumb x={g.C[0]} y={g.C[1]} k={0.9 * ck * pop(f, crumb)} />}
      </svg>
      {lab.map((t, i) => {
        if (t === null || f < labAt[i]) return null;
        const p = Math.max(0, ...(pulse[i] ?? []).map((q) => sinp(f, q)));
        const r = isRed(i);
        return (
          <div key={i} style={{ position: 'absolute', left: labPos[i][0], top: labPos[i][1], transform: `translate(-50%, -50%) scale(${1 + 0.28 * p + (r ? 0.2 : 0)})`, fontSize: ls, fontWeight: 900, lineHeight: 1.2, color: r ? RED : p > 0.1 ? VIO : C.ink, opacity: ease(f, labAt[i], 8), whiteSpace: 'nowrap' }}>{t}</div>
        );
      })}
      {letters && lt.map(([t, p, o], i) => (f < letters[i] ? null : (
        <div key={t} style={{ position: 'absolute', left: p[0] + o[0] * lk, top: p[1] + o[1] * lk, transform: 'translate(-50%, -50%)', fontSize: 56 * Math.max(0.8, lk), fontWeight: 900, fontStyle: 'italic', color: VIO, opacity: ease(f, letters[i], 8) }}>{t}</div>
      )))}
      {html}
    </div>
  );
};

/** A drawn polyline. */
const Trail: React.FC<{ ps: V2[]; start: number; dur?: number; color?: string; w?: number; end?: number; dash?: string }> = ({ ps, start, dur = 30, color = AMB, w = 10, end = INF, dash }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return (
    <path d={`M${ps.map((q) => q.join(',')).join(' L')}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1}
      strokeDasharray={dash ?? '1'} strokeDashoffset={dash ? 0 : 1 - p} opacity={dash ? p : 1} />
  );
};
const Poly: React.FC<{ ps: V2[]; start: number; end?: number; color: string; op?: number }> = ({ ps, start, end = INF, color, op = 0.25 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pts(ps)} fill={color} fillOpacity={op * ease(f, start, 12)} />;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
type Part = [string, number];
/** Parts on one baseline, each fading in at its own frame. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; lastColor?: string; end?: number }> = ({ x, y, parts, size = 56, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : C.ink} />
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, -50%) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Lbl: React.FC<{ p: V2; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ p, start, end = INF, size = 52, color = C.ink, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%, -50%)', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 190 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.56, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
const Fade: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <i style={{ fontWeight: 800 }}>{children}</i>;
const PCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 140, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      An ant at <I>P</I> on the floor wants to reach a crumb at <I>C</I> on a wall. {mk(m1, <><I>PQ</I> = 6</>)} is the distance from the ant to the wall, {mk(m2, <><I>QR</I> = 12</>)} runs along the bottom of the wall, and {mk(m3, <><I>C</I> is 3 above <I>R</I></>)}. The ant walks on the floor and then up the wall. How long is its {mk(m4, 'shortest path')}?
    </div>
  );
};
const CHOICES = ['9', '12', '15', '18', '21'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : sinp(f, pulses[i]);
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; l2: number }> = ({ x, y, w, sz, l2 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Your turn! Now <I>PQ</I> = <b>10</b>, <I>QR</I> = <b>8</b>, and <I>C</I> is <b>5</b> above <I>R</I>.
      <span style={{ opacity: ease(f, l2, 10) }}> The ant walks on the floor and then up the wall. How long is its <b>shortest path</b>?</span>
    </div>
  );
};

// ---------- the flat right triangle (to scale) ----------
const Tri: React.FC<{ g: Geo; s: number[]; bk?: boolean }> = ({ g, s }) => {
  // s = [fill, horizontal leg, vertical leg]
  const D: V2 = [g.R[0], g.P[1]];
  return (
    <>
      <Poly ps={[g.P, D, g.C]} start={s[0]} color={AMB} op={0.22} />
      <Trail ps={[g.P, D]} start={s[1]} dur={22} color={VIO} w={9} />
      <Trail ps={[D, g.C]} start={s[2]} dur={22} color={VIO} w={9} />
    </>
  );
};

// ---------- scenes ----------
const IG = oblG([470, 540], 1.25);
const Intro: SceneComponent = ({ scene }) => (
  <Room g={IG} ak={0.8} crumb={at(scene, 0, 0.15)} wig={[at(scene, 0, 0.55), at(scene, 0, 0.85)]} />
);

const Question: SceneComponent = ({ scene }) => {
  const [c1, c2, c3, c4, c5] = [at(scene, 1, 0.25), at(scene, 1, 0.8), at(scene, 2, 0.1), at(scene, 2, 0.55), at(scene, 2, 0.88)];
  const pl = ['nine', 'twelve', 'fifteen', 'eighteen', 'twenty-one'].map((w) => cue(scene, 4, w));
  return (
    <>
      <Room g={OL} crumb={-20} segs={[c1 - 8, c2 - 8, c4 - 8]} lab={['6', '12', '3']} labAt={[cue(scene, 1, 'six'), cue(scene, 2, 'twelve'), c5]}
        letters={[c1, c2, c3, c4]} marks={at(scene, 2, 0.3)} wig={[at(scene, 1, 0.1), at(scene, 1, 0.3)]}
        glowF={at(scene, 3, 0.3)} glowW={at(scene, 3, 0.65)} />
      <PCard x={1000} y={130} w={880} sz={42} m1={cue(scene, 1, 'six')} m2={cue(scene, 2, 'twelve')} m3={c5} m4={cue(scene, 3, 'shortest')} />
      <ChoiceRow x={1000} y={650} size={44} start={at(scene, 4)} pulses={pl} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = at(scene, 1);
  const t = 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, (f - s) / 150)) * 2);
  const q = lerp(OL.Q, OL.R, t);
  return (
    <>
      <Room g={OL} segs={[0, 0, 0]} lab={['6', '12', '3']} letters={[0, 0, 0, 0]} marks={0}
        glowF={at(scene, 0, 0.25)} glowW={at(scene, 0, 0.62)}
        html={f >= s && f < s + 150 ? <div style={{ position: 'absolute', left: q[0], top: q[1] - 8, transform: 'translate(-50%, -50%)', width: 84, height: 84, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 8) * (1 - ease(f, s + 140, 10)), boxShadow: '0 4px 14px rgba(30,40,80,0.2)' }}>?</div> : null} />
      <Chip x={1300} y={300} center start={cue(scene, 0, 'across the floor')} color={GRN} size={56}>1 · across the floor</Chip>
      <Chip x={1300} y={420} center start={cue(scene, 0, 'up the wall')} color={VIO} size={56}>2 · up the wall</Chip>
      <Chip x={1300} y={600} center start={at(scene, 1, 0.45)} color={AMB} soft size={52}>total as short as possible</Chip>
    </>
  );
};

const PauseLayout: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant = false }) => (
  <>
    {variant ? <VCard x={60} y={140} w={1180} sz={44} l2={0} /> : <PCard w={1180} sz={44} y={140} />}
    {!variant && <ChoiceRow x={60} y={486} size={46} />}
    <Room g={variant ? oblG([200, 580], 0.8, true) : oblG([200, 705], 0.55)} ls={46} segs={[0, 0, 0]} lab={variant ? ['10', '8', '5'] : ['6', '12', '3']} crumb={-20} letters={[0, 0, 0, 0]} lo={variant ? 125 : 90} lk={variant ? 0.9 : 0.7} ck={variant ? 0.7 : 0.5} ak={variant ? 0.62 : 0.5} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
const Pause: SceneComponent = ({ scene }) => <PauseLayout scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseLayout scene={scene} variant />;

// ---------- solution 1 ----------
const Unfold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, at(scene, 1, 0.3), 70);
  const g = mixG(OL, F, k);
  const L3 = at(scene, 2);
  return (
    <>
      <Room g={g} segs={[0, 0, 0]} lab={['6', '12', '3']} letters={[0, 0, 0, 0]} marks={0} pulse={[[L3], [L3 + 12], [L3 + 24]]}
        svg={<Trail ps={[g.P, g.C]} start={at(scene, 3, 0.25)} dur={26} color={OK} w={12} />} />
      <Chip x={1400} y={330} center start={at(scene, 0, 0.35)} end={at(scene, 1, 0.15)} color={RED} soft size={50}>a bend: hard to measure</Chip>
      <Chip x={440} y={470} center start={at(scene, 1, 0.5)} color={VIO} soft size={50}>wall tips back, hinged</Chip>
      <Chip x={440} y={610} center start={at(scene, 2, 0.55)} color={GRN} size={50}>one flat surface</Chip>
      <Chip x={440} y={750} center start={at(scene, 3, 0.3)} color={OK} size={50}>shortest = straight line</Chip>
    </>
  );
};

const Triangle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const D: V2 = [F.R[0], F.P[1]];
  const b1 = cue(scene, 1, 'six'), b2 = cue(scene, 1, 'three more'), b9 = cue(scene, 1, 'nine');
  const sw = cue(scene, 2, 'sideways'), rt = cue(scene, 2, 'right triangle');
  const bx = F.Q[0] - 160;
  return (
    <>
      <Room g={F} segs={[0, 0, 0]} lab={['6', null, '3']} letters={[0, 0, 0, 0]} marks={0}
        svg={<>
          <Trail ps={[F.P, F.C]} start={-100} color={OK} w={12} />
          <Tri g={F} s={[rt, sw, sw + 14]} />
          <Trail ps={[[bx, F.P[1]], [bx, F.Q[1]]]} start={b1} dur={18} color={GRN} w={10} />
          <Trail ps={[[bx, F.Q[1]], [bx, F.C[1]]]} start={b2} dur={18} color={VIO} w={10} />
          {f >= rt && <path d={`M${D[0] - 28},${D[1]} L${D[0] - 28},${D[1] - 28} L${D[0]},${D[1] - 28}`} fill="none" stroke={EDGE} strokeWidth={4} />}
        </>}
        html={<>
          <Lbl p={[mid(F.P, D)[0], F.P[1] + 55]} start={sw} size={56} color={VIO}>12</Lbl>
          <Lbl p={[D[0] + 50, mid(D, F.C)[1] + 70]} start={b9} size={56} color={VIO}>9</Lbl>
        </>} />
      <Chip x={470} y={250} center start={at(scene, 0, 0.45)} color={VIO} soft size={50}>straight toward the wall</Chip>
      <EqSplit x={240} y={400} parts={[[T`6 + 3`, b1], [T`= 9`, b9]]} size={72} />
      <Eq x={240} y={540} start={sw} tex={T`\text{sideways: } 12`} size={60} />
    </>
  );
};

const Pyth: SceneComponent = ({ scene }) => {
  const D: V2 = [F.R[0], F.P[1]];
  const a = cue(scene, 0, 'nine squared'), b = cue(scene, 0, 'eighty');
  return (
    <>
      <Chime start={at(scene, 2, 0.55)} />
      <Room g={F} segs={[0, 0, 0]} lab={['6', null, '3']} letters={[0, 0, 0, 0]} marks={0}
        svg={<>
          <Trail ps={[F.P, F.C]} start={-100} color={OK} w={12} />
          <Tri g={F} s={[-100, -100, -100]} />
        </>}
        html={<>
          <Lbl p={[mid(F.P, D)[0], F.P[1] + 55]} start={-100} size={56} color={VIO}>12</Lbl>
          <Lbl p={[D[0] + 50, mid(D, F.C)[1] + 70]} start={-100} size={56} color={VIO}>9</Lbl>
        </>} />
      <EqSplit x={100} y={200} parts={[[T`9^2 + 12^2`, a], [T`= 81 + 144`, b]]} />
      <Eq x={100} y={310} start={at(scene, 1)} tex={T`= 225`} />
      <Eq x={100} y={420} start={cue(scene, 1, 'which number')} tex={T`? \times ? = 225`} />
      <Badge x={330} y={640} value="15" start={at(scene, 2, 0.05)} />
      <ChoiceRow x={100} y={760} size={46} greenAt={at(scene, 3)} start={at(scene, 2, 0.5)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = (g: Geo): V2 => lerp(g.Q, g.R, 2 / 3);
  const fold = ease(f, L(6, 0.05), 55);
  const g = mixG(F, OR, fold);
  const x = X(g);
  const u = 40;
  const steps = [0, 1, 2].map((i): V2[] => [[F.P[0] + i * 4 * u, F.P[1] - i * 3 * u], [F.P[0] + (i + 1) * 4 * u, F.P[1] - i * 3 * u], [F.P[0] + (i + 1) * 4 * u, F.P[1] - (i + 1) * 3 * u]]);
  const sCue = [cue(scene, 2, 'three to four'), cue(scene, 2, 'for every'), cue(scene, 2, 'sideways')];
  const flat = f < L(6, 0.05);
  const Xf = X(F);
  return (
    <>
      <Room g={g} segs={[0, 0, 0]} lab={['6', null, '3']} letters={[0, 0, 0, 0]} marks={0}
        svg={<>
          {flat && <Trail ps={[g.P, g.C]} start={-100} color={OK} w={12} />}
          {!flat && <Trail ps={[g.P, x, g.C]} start={-100} color={OK} w={12} />}
          <Poly ps={[F.P, F.Q, Xf]} start={L(3)} color={GRN} op={0.35} end={L(6)} />
          <Poly ps={[Xf, F.R, F.C]} start={L(4)} color={VIO} op={0.35} end={L(6)} />
          {flat && <Trail ps={[F.P, [F.R[0], F.P[1]]]} start={cue(scene, 1, 'twelve')} dur={18} color={VIO} w={9} end={L(2)} />}
          {flat && <Trail ps={[[F.R[0], F.P[1]], F.C]} start={cue(scene, 1, 'nine')} dur={18} color={VIO} w={9} end={L(2)} />}
          {steps.map((ps, i) => <Trail key={i} ps={ps} start={sCue[i]} dur={18} color={VIO} w={9} end={L(3)} />)}
          {f >= L(0, 0.55) && <circle cx={x[0]} cy={x[1]} r={14 + 8 * sinp(f, L(0, 0.55), 30)} fill={AMB} stroke="#333" strokeWidth={3} />}
        </>}
        html={<>
          <Lbl p={[F.P[0] + 80, F.P[1] + 40]} start={sCue[0]} end={L(3)} size={52} color={VIO}>4</Lbl>
          <Lbl p={[F.P[0] + 205, F.P[1] - 60]} start={sCue[0]} end={L(3)} size={52} color={VIO}>3</Lbl>
          {flat && <>
            <Lbl p={[mid(F.P, [F.R[0], F.P[1]])[0], F.P[1] + 55]} start={cue(scene, 1, 'twelve')} end={L(2)} size={56} color={VIO}>12</Lbl>
            <Lbl p={[F.R[0] + 50, mid([F.R[0], F.P[1]], F.C)[1] + 70]} start={cue(scene, 1, 'nine')} end={L(2)} size={56} color={VIO}>9</Lbl>
            <Lbl p={[mid(F.Q, Xf)[0], F.Q[1] + 40]} start={L(3, 0.55)} size={52} color={GRN}>8</Lbl>
            <Lbl p={[mid(F.P, Xf)[0] + 50, mid(F.P, Xf)[1] + 28]} start={L(3, 0.8)} size={56} color={GRN}>10</Lbl>
            <Lbl p={[mid(Xf, F.R)[0], F.R[1] + 40]} start={L(4, 0.5)} size={52} color={VIO}>4</Lbl>
            <Lbl p={[mid(Xf, F.C)[0] - 44, mid(Xf, F.C)[1] - 36]} start={L(4, 0.8)} size={56} color={VIO}>5</Lbl>
          </>}
        </>} />
      <Eq x={80} y={190} start={sCue[0]} tex={T`9 : 12 = 3 : 4`} size={60} />
      <EqSplit x={80} y={300} parts={[[T`6^2 + 8^2 = 36 + 64`, cue(scene, 3, 'six squared')], [T`= 100`, cue(scene, 3, 'one hundred')], [T`\to 10`, cue(scene, 3, 'ten')]]} size={52} lastColor={GRN} />
      <EqSplit x={80} y={410} parts={[[T`3^2 + 4^2 = 9 + 16`, cue(scene, 4, 'nine plus')], [T`= 25`, cue(scene, 4, 'twenty-five')], [T`\to 5`, cue(scene, 4, 'five', 0)]]} size={52} lastColor={VIO} />
      <Eq x={80} y={540} start={cue(scene, 5, 'eight and four')} tex={T`8 + 4 = 12`} size={60} />
      <Eq x={80} y={640} start={cue(scene, 5, 'ten plus five')} tex={T`10 + 5 = 15`} size={60} color={OK} />
      <Chip x={OR.Q[0] + (OR.R[0] - OR.Q[0]) * 2 / 3} y={190} center start={L(6, 0.45)} color={AMB} soft size={50}>it steps onto the wall here</Chip>
      <Fade from={L(6, 0.45)}><svg width={1920} height={1080} style={FULL}><path d={`M${OR.Q[0] + (OR.R[0] - OR.Q[0]) * 2 / 3},230 L${OR.Q[0] + (OR.R[0] - OR.Q[0]) * 2 / 3},${OR.Q[1] - 24}`} stroke={AMB} strokeWidth={6} strokeLinecap="round" /></svg></Fade>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; value: string; tex: string; from: number; to: number; at2: number; note: string }> = ({ letter, value, tex, from, to, at2, note }) => {
  const f = useCurrentFrame();
  return (
    <Fade from={from} to={to}>
      <div style={{ position: 'absolute', left: 1000, top: 190, width: 860, height: 330, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: 1050, top: 215, width: 120, height: 120, borderRadius: '50%', background: RED, color: '#fff', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ position: 'absolute', left: 1210, top: 205, fontSize: 130, fontWeight: 900, color: C.ink, lineHeight: 1.2 }}>{value}</div>
      <div style={{ position: 'absolute', left: 1050, top: 380, opacity: ease(f, at2, 10), whiteSpace: 'nowrap' }}><Tex tex={tex} size={64} /></div>
      <Chip x={1430} y={600} center start={at2 + 6} color={RED} soft size={48}>{note}</Chip>
    </Fade>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const n = scene.frames;
  return (
    <>
      <Room g={OL} segs={[0, 0, 0]} lab={['6', '12', '3']} letters={[0, 0, 0, 0]} marks={0}
        red={[[L(3, 0.35), n], [L(2, 0.4), L(3)], [[L(1, 0.45), L(2)], [L(3, 0.35), n]]]}
        svg={<>
          <Trail ps={[OL.P, OL.Q, OL.R, OL.C]} start={L(0, 0.1)} dur={120} color={AMB} w={10} end={L(1)} />
          <Trail ps={[OL.P, OL.Q, OL.R]} start={L(1, 0.05)} dur={50} color={AMB} w={10} end={L(2)} />
          <Trail ps={[OL.P, OL.Q]} start={L(2, 0.05)} dur={25} color={AMB} w={10} end={L(3)} />
          <Trail ps={[OL.R, OL.C]} start={L(2, 0.15)} dur={25} color={AMB} w={10} end={L(3)} />
          <Trail ps={[OL.Q, OL.R]} start={L(3, 0.05)} dur={40} color={AMB} w={10} />
        </>} />
      <TrapCard letter="E" value="21" tex={T`6 + 12 + 3 = 21`} from={L(0)} to={L(1)} at2={L(0, 0.5)} note="a real path, but not the shortest" />
      <TrapCard letter="D" value="18" tex={T`6 + 12 = 18`} from={L(1)} to={L(2)} at2={L(1, 0.35)} note="3 left out: no climb" />
      <TrapCard letter="A" value="9" tex={T`6 + 3 = 9`} from={L(2)} to={L(3)} at2={L(2, 0.35)} note="12 left out: no sideways" />
      <TrapCard letter="B" value="12" tex={T`12`} from={L(3)} to={INF} at2={L(3, 0.25)} note="6 and 3 left out" />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Room g={OLV} segs={[0, 0, 0]} lab={['10', '8', '5']} labAt={[cue(scene, 0, 'ten'), cue(scene, 0, 'eight'), cue(scene, 0, 'five')]} letters={[0, 0, 0, 0]} marks={0} />
    <VCard x={1000} y={190} w={880} sz={44} l2={at(scene, 1)} />
    <Chip x={1440} y={640} center start={at(scene, 1, 0.5)} color={AMB} soft size={52}>shortest path = ?</Chip>
  </>
);

const VAns: SceneComponent = ({ scene }) => {
  const D: V2 = [FV.R[0], FV.P[1]];
  const L = (i: number, t = 0) => at(scene, i, t);
  const bx = FV.Q[0] - 180;
  return (
    <>
      <Chime start={L(3, 0.6)} />
      <Room g={FV} segs={[0, 0, 0]} lab={['10', null, '5']} letters={[0, 0, 0, 0]} marks={0}
        svg={<>
          <Trail ps={[FV.P, FV.C]} start={L(0, 0.7)} dur={24} color={OK} w={12} />
          <Tri g={FV} s={[L(0, 0.7), L(0, 0.55), L(0, 0.62)]} />
          <Trail ps={[[bx, FV.P[1]], [bx, FV.C[1]]]} start={cue(scene, 0, 'ten plus')} dur={18} color={VIO} w={10} />
        </>}
        html={<>
          <Lbl p={[mid(FV.P, D)[0], FV.P[1] + 55]} start={cue(scene, 0, 'eight')} size={56} color={VIO}>8</Lbl>
          <Lbl p={[bx - 50, mid(FV.P, FV.C)[1]]} start={cue(scene, 0, 'fifteen')} size={56} color={VIO}>15</Lbl>
        </>} />
      <Eq x={100} y={190} start={cue(scene, 0, 'ten plus')} tex={T`10 + 5 = 15`} />
      <EqSplit x={100} y={300} parts={[[T`15^2 + 8^2`, L(1)], [T`= 225 + 64`, cue(scene, 1, 'two hundred twenty-five')], [T`= 289`, cue(scene, 1, "that's")]]} lastColor={VIO} />
      <Eq x={100} y={420} start={L(2)} end={L(3)} tex={T`\sqrt{289} = ?`} />
      <Eq x={100} y={420} start={L(3)} tex={T`\sqrt{289} = 17`} color={OK} />
      <Eq x={100} y={530} start={L(4)} tex={T`17 \times 17 = 289`} />
      <Badge x={330} y={730} value="17" start={L(3, 0.05)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const k = ease(f, L(0, 0.35), 60);
  const g = mixG(OR, F, k);
  const card = (txt: React.ReactNode, from: number, to: number, y: number) => (
    <Fade from={from} to={to}>
      <div style={{ position: 'absolute', left: 80, top: y, width: 840, background: '#fff', borderRadius: 28, padding: '20px 36px', boxSizing: 'border-box', fontSize: 54, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{txt}</div>
    </Fade>
  );
  return (
    <>
      <Room g={g} segs={[0, 0, 0]} lab={['6', null, '3']} svg={<Trail ps={[g.P, g.C]} start={L(1, 0.3)} dur={26} color={OK} w={12} />} />
      {card(<>A path bends over an edge? <span style={{ color: VIO }}>Fold</span> the surfaces flat.</>, 0, L(2), 250)}
      {card(<>Draw one <span style={{ color: OK }}>straight line</span>, then use the Pythagorean theorem.</>, L(1), L(2), 520)}
      <SignOff start={at(scene, 2, 0.75)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-unfold': Unfold,
  'sol1-triangle': Triangle,
  'sol1-pyth': Pyth,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale room with the ant, the crumb and the 6, 12, 3. No path, no answer.
const TG = oblG([300, 560], 1);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where to', <span key="u" style={{ color: RED }}>Climb?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'translate(-150px, -150px) scale(0.72)', transformOrigin: '0 0' }}>
        <Room g={TG} ls={110} ak={1.05} lo={120} segs={[-20, -20, -20]} lab={['6', '12', '3']} labAt={[-20, -20, -20]} marks={-20} crumb={-20} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
